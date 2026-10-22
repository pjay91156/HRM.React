import React, { useRef, useState, useEffect } from "react";
import { CalendarDays } from "lucide-react";
import {
    LogIn,
    LogOut,
    Clock3,
    Info

} from "lucide-react";
import { checkIn, checkOut } from "../services/attendanceService";
import { type AttendanceSummaryResponse, type TodayAttendanceResponse, type WeeklyAttendanceSummaryResponse } from "../models/Attendance";
import { getAttendanceSummary, getTodayAttendance, getWeeklySummary } from "../services/attendanceService";
import holidayService from "../services/holidayService";
import { type HolidayResponse } from "../models/Holiday";
import Loader from "../components/common/Loader";
import {
    PageHeader,
    Card,
    Button,
    StatusBadge,
    Table,
    THead,
    TH,
    TBody,
    TR,
    TD,
} from "../components/ui";


const MyAttendance: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [canCheckIn, setCanCheckIn] = useState(true);
    const [canCheckOut, setCanCheckOut] = useState(false);
    const dateInputRef = useRef<HTMLInputElement>(null);
    const [attendanceHistory, setAttendanceHistory] =
        useState<TodayAttendanceResponse | null>(null);
    const [weeklySummary, setWeeklySummary] =
        useState<WeeklyAttendanceSummaryResponse | null>(null);

    const openDatePicker = () => {
        if (dateInputRef.current) {
            dateInputRef.current.showPicker?.();
            dateInputRef.current.focus();
        }
    };

    const isToday = selectedDate === new Date().toISOString().split("T")[0];

    const dateLabel = isToday
        ? "Today"
        : new Date(selectedDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

    const loadWeeklySummary = async () => {

        try {

            const response = await getWeeklySummary(selectedDate);

            setWeeklySummary(response);

        }
        catch (error) {

            console.error(error);

        }

    };
    const loadAttendanceHistory = async () => {
        try {

            const data = await getTodayAttendance(selectedDate);

            setAttendanceHistory(data);

            if (isToday && data.canCheckOut) {
                setCanCheckIn(false);
                setCanCheckOut(true);
            } else {
                setCanCheckIn(isToday);
                setCanCheckOut(false);
            }

        }
        catch (error) {
            console.error(error);
        }
        finally {

        }
    };
    const [attendance, setAttendance] =
        useState<AttendanceSummaryResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAll = async () => {
            setLoading(true);
            await Promise.allSettled([
                loadAttendance(),
                loadAttendanceHistory(),
                loadWeeklySummary(),
            ]);
            setLoading(false);
        };

        loadAll();
    }, [selectedDate]);

    const loadAttendance = async () => {
        const data = await getAttendanceSummary(selectedDate);
        setAttendance(data);
    };

    // Holidays for the year(s) covered by the weekly summary (a week can span two years)
    const [holidays, setHolidays] = useState<HolidayResponse[]>([]);
    const weekYears = Array.from(new Set(weeklySummary?.days.map((d) => d.date.slice(0, 4)) ?? [])).join(",");

    useEffect(() => {
        if (!weekYears) return;
        Promise.all(weekYears.split(",").map((y) => holidayService.getHolidays({ year: Number(y) })))
            .then((responses) => setHolidays(responses.flatMap((r) => r.data ?? [])))
            .catch((error) => console.error(error));
    }, [weekYears]);

    const holidayByDate = new Map(
        holidays.filter((h) => h.isActive).map((h) => [h.holidayDate.slice(0, 10), h] as const)
    );

    const firstCheckIn = attendance?.firstCheckIn ?? null;



    const lastCheckOut = attendance?.lastCheckOut ?? null;

    const formatTime = (value?: string | null) => {
        if (!value) return "--";

        return new Date(value).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    const formatWorkingHours = (hours?: number) => {

        if (!hours)
            return "00h 00m";

        const totalMinutes = Math.round(hours * 60);

        const h = Math.floor(totalMinutes / 60);

        const m = totalMinutes % 60;

        return `${h.toString().padStart(2, "0")}h ${m
            .toString()
            .padStart(2, "0")}m`;
    };

    const handleCheckOut = async () => {
        try {
            const response = await checkOut();

            console.log(response);

            setCanCheckIn(true);
            setCanCheckOut(false);

            loadAttendance();
            loadAttendanceHistory();
            loadWeeklySummary();
        } catch (error: any) {
            console.error(error);

            // Optional
            // toast.error(error.response?.data?.message || "Failed to check out");
        }
    };
    const handleCheckIn = async () => {
        try {
            const response = await checkIn();

            console.log(response);

            setCanCheckIn(false);
            setCanCheckOut(true);
            loadAttendance();
            loadAttendanceHistory();
            loadWeeklySummary();

            // Optional: Refresh dashboard data
            // await loadDashboard();
        } catch (error: any) {
            console.error(error);

            // Optional
            // toast.error(error.response?.data?.message || "Failed to check in");
        }
    };


    return (
        <div className="relative space-y-6">

            {loading && (
                <div className="fixed inset-0 z-50 bg-white/50 dark:bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center">
                    <Loader />
                </div>
            )}

            <PageHeader
                title="My Attendance"
                description="Track your daily attendance sessions"
                actions={
                    <div className="relative">
                        <button
                            type="button"
                            onClick={openDatePicker}
                            className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-3 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all w-full lg:w-auto"
                        >
                            <CalendarDays size={20} className="text-primary-600 dark:text-primary-400" />

                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {new Date(selectedDate).toLocaleDateString(
                                    "en-US",
                                    {
                                        weekday: "long",
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric"
                                    }
                                )}
                            </span>
                        </button>

                        <input
                            ref={dateInputRef}
                            type="date"
                            value={selectedDate}
                            onChange={(e) =>
                                setSelectedDate(e.target.value)
                            }
                            className="absolute opacity-0 pointer-events-none"
                        />
                    </div>
                }
            />

            <Card>
                <div className="grid grid-cols-1 md:grid-cols-3">

                    {/* First Check In */}

                    <div className="flex items-center gap-5 md:border-r border-slate-200 dark:border-slate-700">

                        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">

                            <LogIn className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />

                        </div>

                        <div>

                            <p className="text-slate-700 dark:text-slate-300 font-semibold">

                                First Check In

                            </p>

                            <h2 className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">

                                {formatTime(firstCheckIn)}

                            </h2>

                            <p className="text-slate-500 dark:text-slate-400 mt-1">

                                {dateLabel}

                            </p>

                        </div>

                    </div>

                    {/* Last Check Out */}

                    <div className="flex items-center gap-5 md:px-8 md:border-r border-slate-200 dark:border-slate-700">

                        <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center">

                            <LogOut className="w-8 h-8 text-amber-600 dark:text-amber-400" />

                        </div>

                        <div>

                            <p className="text-slate-700 dark:text-slate-300 font-semibold">

                                Last Check Out

                            </p>

                            <h2 className="text-4xl font-bold text-amber-600 dark:text-amber-400 mt-1">

                                {formatTime(lastCheckOut)}

                            </h2>

                            <p className="text-slate-500 dark:text-slate-400 mt-1">

                                {dateLabel}

                            </p>

                        </div>

                    </div>

                    {/* Total Hours */}

                    <div className="flex items-center gap-5 md:px-8">

                        <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-500/10 flex items-center justify-center">

                            <Clock3 className="w-8 h-8 text-primary-600 dark:text-primary-400" />

                        </div>

                        <div>

                            <p className="text-slate-700 dark:text-slate-300 font-semibold">

                                Total Working Hours

                            </p>

                            <h2 className="text-4xl font-bold text-primary-600 dark:text-primary-400 mt-1">

                                {formatWorkingHours(attendance?.totalWorkingHours)}

                            </h2>

                            <p className="text-slate-500 dark:text-slate-400 mt-1">

                                {dateLabel}

                            </p>

                        </div>

                    </div>

                </div>

            </Card>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Check In Section */}

                <Card title="Check In" description="Start your work by checking in">
                    <Button
                        variant="primary"
                        fullWidth
                        className="h-12"
                        leftIcon={<LogIn size={18} />}
                        disabled={!canCheckIn}
                        onClick={handleCheckIn}
                    >
                        Check In Now
                    </Button>

                    <div className="flex items-start gap-2 mt-5 text-sm text-slate-500 dark:text-slate-400">
                        <Info
                            size={16}
                            className="mt-0.5 flex-shrink-0"
                        />
                        <span>
                            {isToday && attendanceHistory?.isOnLeave
                                ? "You're on approved leave today. Check-in is not allowed."
                                : isToday
                                    ? "You can check in multiple times in a day"
                                    : "Check-in is only available for today's date"}
                        </span>
                    </div>
                </Card>

                {/* Check Out Section */}

                <Card title="Check Out" description="End your work session by checking out">
                    <Button
                        variant="outline"
                        fullWidth
                        className="h-12"
                        leftIcon={<LogOut size={18} />}
                        disabled={!canCheckOut}
                        onClick={handleCheckOut}
                    >
                        Check Out Now
                    </Button>

                    <div className="flex items-start gap-2 mt-5 text-sm text-slate-500 dark:text-slate-400">
                        <Info
                            size={16}
                            className="mt-0.5 flex-shrink-0"
                        />
                        <span>
                            {isToday && attendanceHistory?.isOnLeave
                                ? "You're on approved leave today. Check-out is not allowed."
                                : isToday
                                    ? "You can check out multiple times in a day"
                                    : "Check-out is only available for today's date"}
                        </span>
                    </div>
                </Card>
            </div>
            {/* Today's Check In/Out Activity */}

            <Card
                title={`${isToday ? "Today's" : dateLabel} Check In/Out Activity`}
                padding="none"
            >
                <div className="relative overflow-x-auto">
                    <Table>
                        <THead>
                            <tr>
                                <TH>Session</TH>
                                <TH>Check In</TH>
                                <TH>Check Out</TH>
                                <TH>Working Hours</TH>
                                <TH>Status</TH>
                            </tr>
                        </THead>
                        <TBody>
                            {attendanceHistory?.sessions.length ? (
                                attendanceHistory.sessions.map((session) => (
                                    <TR key={session.id}>
                                        <TD className="font-semibold text-slate-900 dark:text-slate-100">
                                            #{session.sessionNumber}
                                        </TD>
                                        <TD>{formatTime(session.checkInTime)}</TD>
                                        <TD>{formatTime(session.checkOutTime)}</TD>
                                        <TD className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatWorkingHours(session.workingHours)}
                                        </TD>
                                        <TD>
                                            <StatusBadge
                                                status={session.status ?? "Unknown"}
                                                tone={session.status === "Completed" ? "success" : "warning"}
                                            />
                                        </TD>
                                    </TR>
                                ))
                            ) : (
                                <TR>
                                    <TD colSpan={5} className="text-center py-10 text-slate-400 dark:text-slate-500">
                                        No attendance sessions found.
                                    </TD>
                                </TR>
                            )}
                        </TBody>
                    </Table>
                </div>

                <div className="bg-primary-50 dark:bg-primary-500/10 border-t border-primary-100 dark:border-primary-500/20">

                    <div className="flex justify-between items-center px-6 py-4">

                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Total Working Hours
                        </span>

                        <span className="text-xl font-bold text-primary-700 dark:text-primary-400">
                            {formatWorkingHours(attendance?.totalWorkingHours ?? 0)}
                        </span>

                    </div>

                </div>

            </Card>
            {/* Weekly Summary */}

            <Card title="This Week Summary">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {weeklySummary?.days.map((day) => {
                        const date = new Date(day.date);
                        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                        const isWeeklyOff = isWeekend && !day.isPresent;
                        const holiday = day.isPresent ? undefined : holidayByDate.get(day.date.slice(0, 10));
                        const dayStatus = holiday
                            ? { label: "Holiday", dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" }
                            : day.isOnLeave
                                ? { label: "On Leave", dot: "bg-primary-500", text: "text-primary-700 dark:text-primary-400" }
                                : day.isPresent
                                    ? { label: "Present", dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400" }
                                    : isWeeklyOff
                                        ? { label: "Weekly Off", dot: "bg-slate-400", text: "text-slate-500 dark:text-slate-400" }
                                        : { label: "Absent", dot: "bg-rose-400", text: "text-rose-600 dark:text-rose-400" };
                        return (
                            <div
                                key={day.date}
                                className="group flex flex-col items-center justify-between p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-900 hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300"
                            >
                                <div className="text-center">
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                        {date.toLocaleDateString("en-US", { weekday: "short" })}
                                    </p>
                                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                                        {date.getDate()}
                                    </p>
                                </div>

                                <div className="my-6 text-center">
                                    <p className="text-2xl font-black text-primary-600 dark:text-primary-400">
                                        {day.workingHours > 0 ? formatWorkingHours(day.workingHours) : "--"}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2" title={holiday?.name}>
                                    <span className={`w-2 h-2 rounded-full ${dayStatus.dot}`} />
                                    <span className={`text-xs font-semibold ${dayStatus.text}`}>
                                        {dayStatus.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
};

export default MyAttendance;
