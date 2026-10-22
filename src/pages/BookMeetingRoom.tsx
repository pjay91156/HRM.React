import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from "react-hook-form";
import { Calendar, Clock, Users, CheckCircle2 } from "lucide-react";

import floorService from '../services/floorService';
import meetingRoomService from '../services/meetingRoomService';
import meetingRoomBookingService from '../services/meetingRoomBookingService';
import { type Floor } from "../models/Floor";
import { type MeetingRoom } from "../models/MeetingRoom";
import { type MeetingRoomBooking, type MeetingRoomBookingFormData } from "../models/MeetingRoomBooking";
import { formatTime, todayIso } from "../utils/datetime";
import Loader from "../components/common/Loader";
import { Button, Card, FormField, Input, PageHeader, Select, Textarea } from "../components/ui";

const BookMeetingRoom: React.FC = () => {
    const [floors, setFloors] = useState<Floor[]>([]);
    const [rooms, setRooms] = useState<MeetingRoom[]>([]);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [existingBookings, setExistingBookings] = useState<MeetingRoomBooking[]>([]);
    const [loadingExisting, setLoadingExisting] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors }
    } = useForm<MeetingRoomBookingFormData & { floorId: string }>({
        defaultValues: {
            floorId: "",
            meetingRoomId: "",
            bookingDate: todayIso(),
            startTime: "",
            endTime: "",
            reason: "",
            numberOfAttendees: undefined
        }
    });

    const floorId = watch("floorId");
    const meetingRoomId = watch("meetingRoomId");
    const bookingDate = watch("bookingDate");

    useEffect(() => {
        floorService.getFloors().then((res) => setFloors(res.data || [])).catch(console.error);
    }, []);

    useEffect(() => {
        setValue("meetingRoomId", "");
        setRooms([]);

        if (!floorId) return;

        setLoadingRooms(true);
        meetingRoomService.getMeetingRooms(floorId)
            .then((res) => setRooms(res.data || []))
            .catch(console.error)
            .finally(() => setLoadingRooms(false));
    }, [floorId, setValue]);

    useEffect(() => {
        if (!meetingRoomId || !bookingDate) {
            setExistingBookings([]);
            return;
        }

        setLoadingExisting(true);
        meetingRoomBookingService.getBookings({
            meetingRoomId,
            fromDate: bookingDate,
            toDate: bookingDate,
            status: "Confirmed"
        })
            .then((res) => setExistingBookings(res.data || []))
            .catch(console.error)
            .finally(() => setLoadingExisting(false));
    }, [meetingRoomId, bookingDate]);

    const selectedRoom = useMemo(
        () => rooms.find((room) => room.id === meetingRoomId) ?? null,
        [rooms, meetingRoomId]
    );

    const onSubmit = async (data: MeetingRoomBookingFormData & { floorId: string }) => {
        try {
            setSubmitting(true);
            const { floorId: _floorId, ...payload } = data;
            await meetingRoomBookingService.createBooking({
                ...payload,
                numberOfAttendees: payload.numberOfAttendees || undefined
            });

            reset({
                floorId: data.floorId,
                meetingRoomId: data.meetingRoomId,
                bookingDate: data.bookingDate,
                startTime: "",
                endTime: "",
                reason: "",
                numberOfAttendees: undefined
            });
        } catch (error) {
            console.error("Error creating booking:", error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <PageHeader title="Book a Meeting Room" description="Reserve a room for a specific date and time slot" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="Floor" required error={errors.floorId?.message}>
                                <Select {...register("floorId", { required: "Floor is required." })} error={!!errors.floorId}>
                                    <option value="">Select Floor</option>
                                    {floors.map((floor) => (
                                        <option key={floor.id} value={floor.id}>{floor.name}</option>
                                    ))}
                                </Select>
                            </FormField>

                            <FormField label="Meeting Room" required error={errors.meetingRoomId?.message}>
                                <Select
                                    {...register("meetingRoomId", { required: "Meeting room is required." })}
                                    disabled={!floorId || loadingRooms}
                                    error={!!errors.meetingRoomId}
                                >
                                    <option value="">
                                        {!floorId ? "Select a floor first" : loadingRooms ? "Loading rooms..." : "Select Room"}
                                    </option>
                                    {rooms.map((room) => (
                                        <option key={room.id} value={room.id}>{room.name} (seats {room.capacity})</option>
                                    ))}
                                </Select>
                            </FormField>
                        </div>

                        <FormField label="Date" required error={errors.bookingDate?.message}>
                            <Input
                                type="date"
                                min={todayIso()}
                                leftIcon={<Calendar size={16} />}
                                {...register("bookingDate", { required: "Date is required." })}
                                error={!!errors.bookingDate}
                            />
                        </FormField>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="Start Time" required error={errors.startTime?.message}>
                                <Input
                                    type="time"
                                    leftIcon={<Clock size={16} />}
                                    {...register("startTime", { required: "Start time is required." })}
                                    error={!!errors.startTime}
                                />
                            </FormField>

                            <FormField label="End Time" required error={errors.endTime?.message}>
                                <Input
                                    type="time"
                                    leftIcon={<Clock size={16} />}
                                    {...register("endTime", {
                                        required: "End time is required.",
                                        validate: (value, formValues) =>
                                            !formValues.startTime || value > formValues.startTime || "End time must be after start time."
                                    })}
                                    error={!!errors.endTime}
                                />
                            </FormField>
                        </div>

                        <FormField label="Number of Attendees" error={errors.numberOfAttendees?.message}>
                            <Input
                                type="number"
                                min={1}
                                leftIcon={<Users size={16} />}
                                {...register("numberOfAttendees", {
                                    valueAsNumber: true,
                                    validate: (value) => {
                                        if (value === undefined || Number.isNaN(value)) return true;
                                        if (value <= 0) return "Number of attendees must be greater than 0.";
                                        if (selectedRoom && value > selectedRoom.capacity) {
                                            return `Exceeds room capacity of ${selectedRoom.capacity}.`;
                                        }
                                        return true;
                                    }
                                })}
                                placeholder={selectedRoom ? `Up to ${selectedRoom.capacity}` : "Optional"}
                                error={!!errors.numberOfAttendees}
                            />
                        </FormField>

                        <FormField label="Reason" required error={errors.reason?.message}>
                            <Textarea
                                rows={3}
                                {...register("reason", {
                                    validate: (value) => {
                                        const trimmed = value.trim();
                                        if (!trimmed) return "Reason is required and cannot contain only spaces.";
                                        if (trimmed.length > 500) return "Reason cannot exceed 500 characters.";
                                        return true;
                                    }
                                })}
                                placeholder="e.g. Sprint planning meeting"
                                error={!!errors.reason}
                            />
                        </FormField>

                        <Button type="submit" variant="primary" fullWidth isLoading={submitting} leftIcon={<CheckCircle2 size={16} />}>
                            Confirm Booking
                        </Button>
                    </form>
                </Card>

                {/* EXISTING BOOKINGS PREVIEW */}
                <Card
                    className="h-fit"
                    title="Already Booked"
                    description={meetingRoomId ? "Confirmed slots for this room on the selected date." : "Select a room and date to see existing bookings."}
                >
                    {loadingExisting && (
                        <div className="flex justify-center py-4">
                            <Loader size="md" />
                        </div>
                    )}

                    {!loadingExisting && meetingRoomId && existingBookings.length === 0 && (
                        <p className="text-sm text-emerald-600 dark:text-emerald-400">No bookings yet — this room is free all day.</p>
                    )}

                    {!loadingExisting && existingBookings.length > 0 && (
                        <ul className="space-y-2">
                            {existingBookings.map((booking) => (
                                <li key={booking.id} className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2">
                                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                        {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                                    </div>
                                    <div className="text-xs text-slate-400 dark:text-slate-500">{booking.employeeName}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default BookMeetingRoom;
