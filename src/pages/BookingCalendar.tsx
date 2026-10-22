import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

import floorService from '../services/floorService';
import meetingRoomBookingService from '../services/meetingRoomBookingService';
import { type Floor } from "../models/Floor";
import { type MeetingRoomBooking } from "../models/MeetingRoomBooking";
import { todayIso } from "../utils/datetime";
import { Button, DatePicker, IconButton, PageHeader } from "../components/ui";
import { Calendar, Views, dateFnsLocalizer } from "react-big-calendar";
import type { View } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "../css/BookingCalendar.css"
import * as Tooltip from "@radix-ui/react-tooltip";

import {
    format,
    parse,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    getDay,
} from "date-fns";

import { enUS } from "date-fns/locale";

const locales = {
    "en-US": enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

// Smallest height the calendar is allowed to shrink to on short screens
const MIN_CALENDAR_HEIGHT = 480;
// Space kept free below the calendar (matches the layout's bottom padding)
const CALENDAR_BOTTOM_GAP = 32;

const shiftDate = (date: string, days: number) => {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    return format(d, "yyyy-MM-dd");
};

const BookingCalendar: React.FC = () => {
    const [floors, setFloors] = useState<Floor[]>([]);
    const [selectedFloorId, setSelectedFloorId] = useState('');
    const [selectedDate, setSelectedDate] = useState(todayIso());
    const [bookings, setBookings] = useState<MeetingRoomBooking[]>([]);
    const calendarViews = [
        { label: "Day", value: Views.DAY },
        { label: "Week", value: Views.WEEK },
        { label: "Month", value: Views.MONTH },
    ];
    const [view, setView] = useState<View>(Views.DAY);

    // Size the calendar to fill the rest of the screen so the whole day is visible without scrolling the page
    const calendarRef = useRef<HTMLDivElement>(null);
    const [calendarHeight, setCalendarHeight] = useState(MIN_CALENDAR_HEIGHT);

    useLayoutEffect(() => {
        const updateHeight = () => {
            const top = calendarRef.current?.getBoundingClientRect().top ?? 0;
            setCalendarHeight(Math.max(MIN_CALENDAR_HEIGHT, window.innerHeight - top - CALENDAR_BOTTOM_GAP));
        };

        updateHeight();
        // Re-measure after the layout resets its scroll position on navigation
        const frame = requestAnimationFrame(updateHeight);
        window.addEventListener("resize", updateHeight);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", updateHeight);
        };
    }, []);

    useEffect(() => {
        floorService.getFloors().then((res) => setFloors(res.data || [])).catch(console.error);
    }, []);

    useEffect(() => {
        loadBookings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDate, selectedFloorId,view]);

    const loadBookings = async () => {
        try {
            const current = new Date(`${selectedDate}T00:00:00`);
        let fromDate = selectedDate;
        let toDate = selectedDate;

        if (view === Views.WEEK) {
            fromDate = format(startOfWeek(current), "yyyy-MM-dd");
            toDate = format(endOfWeek(current), "yyyy-MM-dd");
        }

        if (view === Views.MONTH) {
            fromDate = format(startOfMonth(current), "yyyy-MM-dd");
            toDate = format(endOfMonth(current), "yyyy-MM-dd");
        }
            const response = await meetingRoomBookingService.getBookings({
                floorId: selectedFloorId || undefined,
                fromDate: fromDate,
                toDate: toDate,
                status: "Confirmed"
            });
            setBookings(response.data || []);
        } catch (error) {
            console.error("Error loading calendar bookings:", error);
        }
    };

    const roomPalette = [
        "#6366F1",
        "#10B981",
        "#F59E0B",
        "#EC4899",
        "#06B6D4",
        "#8B5CF6",
        "#EF4444",
        "#14B8A6",
    ];
    const getRoomColor = (roomId: string) => {
        let hash = 0;

        for (let i = 0; i < roomId.length; i++) {
            hash = roomId.charCodeAt(i) + ((hash << 5) - hash);
        }

        return roomPalette[Math.abs(hash) % roomPalette.length];
    };
    const events = useMemo<CalendarEvent[]>(() => {

        return bookings.map((booking) => {

            const start = new Date(
                `${booking.bookingDate}T${booking.startTime}`
            );

            const end = new Date(
                `${booking.bookingDate}T${booking.endTime}`
            );

            return {
                id: booking.id,

                // Display the reason. If empty, show room name.
                title: booking.reason?.trim() || booking.meetingRoomName,

                start,
                end,
                meetingRoomId: booking.meetingRoomId,
                employee: booking.employeeName,
                room: booking.meetingRoomName,
                attendees: booking.numberOfAttendees,
                status: booking.status,
                canCancel: booking.canCancel
            };

        });

    }, [bookings]);
    const currentDate = new Date(`${selectedDate}T00:00:00`);
    type CalendarEvent = {
        id: string;
        title: string;
        start: Date;
        end: Date;
        employee: string;
        room: string;
        attendees: number | null;
        status: string;
        canCancel: boolean;
        meetingRoomId: string;
    };

    const EventCard = ({ event }: { event: CalendarEvent }) => {
        const color = getRoomColor(event.meetingRoomId);
        return (
            <Tooltip.Root>
                <Tooltip.Trigger asChild>
                    <div className="h-full flex flex-col justify-center px-2 py-1 text-white cursor-pointer">

                        {/* Only display these in the calendar */}
                        <span className="text-xs font-semibold truncate">
                            {event.title}
                        </span>

                    </div>
                </Tooltip.Trigger>

                <Tooltip.Portal>
                    <Tooltip.Content
                        side="top"
                        align="center"
                        sideOffset={10}
                        className="z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                        style={{
                            border: `2px solid ${color}`
                        }}
                    >
                        {/* Full details only in the tooltip */}
                        <div className="space-y-4 text-slate-800">
                            <h3 className="text-base font-semibold border-b border-slate-200 pb-2">
                                {event.title}
                            </h3>

                            <div className="grid grid-cols-[110px_1fr] gap-y-3 gap-x-4 text-sm">

                                <span className="font-semibold text-slate-700">
                                    Booked By
                                </span>
                                <span className="text-slate-600">
                                    {event.employee}
                                </span>

                                <span className="font-semibold text-slate-700">
                                    Meeting Room
                                </span>
                                <span className="text-slate-600">
                                    {event.room}
                                </span>

                                <span className="font-semibold text-slate-700">
                                    Time
                                </span>
                                <span className="text-slate-600">
                                    {format(event.start, "hh:mm a")} - {format(event.end, "hh:mm a")}
                                </span>

                            </div>
                        </div>
                        {/* <Tooltip.Arrow
                            width={18}
                            height={10}
                            style={{
                                fill: "white",
                            }}
                        /> */}
                    </Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        );
    };
    return (
        <div className="space-y-6">
            <PageHeader title="Booking Calendar" description="See what's booked, room by room, for any day" />

            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="flex items-center gap-2">
                    <IconButton label="Previous day" onClick={() => setSelectedDate((d) => shiftDate(d, -1))}>
                        <ChevronLeft size={18} />
                    </IconButton>
                    <div className="w-full md:w-72">
                        <DatePicker
                            value={selectedDate}
                            onChange={(value) => value && setSelectedDate(value)}
                        />
                    </div>
                    <IconButton label="Next day" onClick={() => setSelectedDate((d) => shiftDate(d, 1))}>
                        <ChevronRight size={18} />
                    </IconButton>
                    <Button variant="secondary" size="sm" onClick={() => setSelectedDate(todayIso())}>
                        Today
                    </Button>
                </div>

                <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-[220px]">
                    {/* <div className="pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                        <Filter size={15} />
                    </div> */}
                    <select
                        value={selectedFloorId}
                        onChange={(e) => setSelectedFloorId(e.target.value)}
                        className="w-full bg-transparent outline-none text-slate-700 dark:text-slate-300 text-sm font-medium py-2.5 pl-2.5 pr-10 cursor-pointer appearance-none z-10"
                    >
                        <option value="">All</option>
                        {floors.map((floor) => (
                            <option key={floor.id} value={floor.id}>{floor.name}</option>
                        ))}
                    </select>
                    <div className="absolute right-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 z-0">
                        <ChevronDown size={16} />
                    </div>
                </div>


            </div>
            <div ref={calendarRef} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="flex gap-2 p-3">
                    {calendarViews.map((item) => (
                        <Button
                            key={item.value}
                            size="sm"
                            variant={view === item.value ? "primary" : "secondary"}
                            onClick={() => setView(item.value)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </div>

                <Tooltip.Provider delayDuration={200}>
                    <Calendar
                        localizer={localizer}
                        events={events}
                        date={currentDate}
                        view={view}
                        views={[Views.DAY, Views.WEEK, Views.MONTH]}
                        onView={(newView) => setView(newView)}
                        toolbar={false}
                        selectable
                        step={30}
                        timeslots={2}
                        eventPropGetter={(event) => ({
                            style: {
                                backgroundColor: getRoomColor(event.meetingRoomId),


                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                            },
                        })}
                        formats={{
                            eventTimeRangeFormat: () => "",
                        }}
                        components={{
                            event: EventCard
                        }}
                        min={
                            new Date(
                                currentDate.getFullYear(),
                                currentDate.getMonth(),
                                currentDate.getDate(),
                                8,
                                0
                            )
                        }
                        max={
                            new Date(
                                currentDate.getFullYear(),
                                currentDate.getMonth(),
                                currentDate.getDate(),
                                19,
                                0
                            )
                        }
                        onNavigate={(date) =>
                            setSelectedDate(format(date, "yyyy-MM-dd"))
                        }
                        style={{
                            // The view buttons row (≈56px) sits above the calendar inside the same card
                            height: calendarHeight - 56
                        }}
                    />
                </Tooltip.Provider>
            </div>

        </div>
    );
};

export default BookingCalendar;
