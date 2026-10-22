import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { CalendarDays, PartyPopper } from "lucide-react";
import leaveTypeService from "../services/leaveTypeService";
import { type LeaveRequestFormData } from "../models/LeaveRequest";
import leaveRequestService from "../services/leaveRequestService";
import holidayService from "../services/holidayService";
import { type HolidayResponse } from "../models/Holiday";
import { Button, Card, FormField, Input, PageHeader, Select, Textarea } from "../components/ui";

interface LeaveType {
    id: string;
    leaveName: string;
}

interface LeaveBalance {
    leaveTypeId: string;
    leaveName: string;
    defaultDays: number;
    usedDays: number;
    remainingDays: number;
}

const leaveIcons = ["📅", "💊", "⭐", "🌴", "🩺", "🏖️"];
const leaveThemes = [
    { bg: "bg-violet-50 dark:bg-violet-500/10", iconBg: "bg-violet-100 dark:bg-violet-500/20", iconText: "text-violet-600 dark:text-violet-400" },
    { bg: "bg-sky-50 dark:bg-sky-500/10", iconBg: "bg-sky-100 dark:bg-sky-500/20", iconText: "text-sky-600 dark:text-sky-400" },
    { bg: "bg-emerald-50 dark:bg-emerald-500/10", iconBg: "bg-emerald-100 dark:bg-emerald-500/20", iconText: "text-emerald-600 dark:text-emerald-400" },
];

// Single "Leave Duration" dropdown maps directly to backend LeaveDuration + HalfDayPeriod
const DURATION_FULL_DAY = 1;
const DURATION_FIRST_HALF = 2;
const DURATION_SECOND_HALF = 3;

const dateButtonClasses = (hasError?: boolean) =>
    `w-full flex items-center gap-2 h-10 rounded-lg border bg-white px-3.5 text-sm text-left transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900 ${
        hasError
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
            : "border-slate-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-700"
    }`;

const LeaveRequest: React.FC = () => {
    const navigate = useNavigate();
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
    const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
    const [totalDays, setTotalDays] = useState<number>(0);
    const [submitError, setSubmitError] = useState("");
    const [holidays, setHolidays] = useState<HolidayResponse[]>([]);
    const [holidayInRange, setHolidayInRange] = useState<HolidayResponse | null>(null);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm<LeaveRequestFormData>({
        mode: "onSubmit",
        defaultValues: {
            leaveTypeId: "",
            fromDate: "",
            toDate: "",
            leaveDuration: undefined,
            halfDayPeriod: null,
            reason: ""
        }
    });

    const fromDate = watch("fromDate");
    const toDate = watch("toDate");
    const leaveDuration = watch("leaveDuration");
    const leaveTypeId = watch("leaveTypeId");

    const fromDateInputRef = useRef<HTMLInputElement | null>(null);
    const toDateInputRef = useRef<HTMLInputElement | null>(null);

    const openFromDatePicker = () => {
        fromDateInputRef.current?.showPicker?.();
        fromDateInputRef.current?.focus();
    };

    const openToDatePicker = () => {
        toDateInputRef.current?.showPicker?.();
        toDateInputRef.current?.focus();
    };

    const formatDate = (value?: string) => {
        if (!value) return "Select date";
        return new Date(value).toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const { ref: fromDateRef, ...fromDateRegister } = register("fromDate", {
        required: "From Date is required"
    });

    const { ref: toDateRef, ...toDateRegister } = register("toDate", {
        required: "To Date is required",
        validate: (value) => {
            if (!fromDate) return true;

            const start = new Date(fromDate);
            const end = new Date(value);

            if (leaveDuration === DURATION_FIRST_HALF || leaveDuration === DURATION_SECOND_HALF) {
                if (start.getTime() !== end.getTime()) {
                    return "Select proper date: For First Half / second Half, From Date and To Date must be same";
                }
            }

            if (end < start) {
                return "To Date must be greater than or equal to From Date";
            }

            return true;
        }
    });

    useEffect(() => {
        loadLeaveTypes();
        loadLeaveBalance();
        loadHolidays();
    }, []);

    const loadLeaveTypes = async () => {
        try {
            const response = await leaveTypeService.getLeaveTypes();
            if (response.success) {
                setLeaveTypes(response.data ?? []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const loadLeaveBalance = async () => {
        try {
            const response = await leaveRequestService.getLeaveBalance();
            if (response.success) {
                setLeaveBalances(response.data ?? []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const loadHolidays = async () => {
        try {
            const response = await holidayService.getHolidays({ year: new Date().getFullYear() });
            if (response.success) {
                setHolidays(response.data ?? []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const holidayDateMap = React.useMemo(() => {
        const map = new Map<string, HolidayResponse>();
        holidays.forEach((h) => map.set(new Date(h.holidayDate).toDateString(), h));
        return map;
    }, [holidays]);

    const upcomingHolidays = React.useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return holidays
            .filter((h) => new Date(h.holidayDate) >= today)
            .sort((a, b) => new Date(a.holidayDate).getTime() - new Date(b.holidayDate).getTime())
            .slice(0, 5);
    }, [holidays]);

    useEffect(() => {
        if (!fromDate) {
            setTotalDays(0);
            setHolidayInRange(null);
            return;
        }

        if (leaveDuration === DURATION_FIRST_HALF || leaveDuration === DURATION_SECOND_HALF) {
            const holiday = holidayDateMap.get(new Date(fromDate).toDateString()) ?? null;
            setHolidayInRange(holiday);
            setTotalDays(holiday ? 0 : 0.5);
            return;
        }

        if (!toDate) {
            setTotalDays(0);
            setHolidayInRange(null);
            return;
        }

        const start = new Date(fromDate);
        const end = new Date(toDate);

        let days = 0;
        let firstHoliday: HolidayResponse | null = null;
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dayOfWeek = d.getDay();
            const holiday = holidayDateMap.get(d.toDateString());
            if (holiday && !firstHoliday) {
                firstHoliday = holiday;
            }
            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holiday) {
                days++;
            }
        }

        setHolidayInRange(firstHoliday);
        setTotalDays(days);
    }, [fromDate, toDate, leaveDuration, holidayDateMap]);

    const onSubmit = async (data: LeaveRequestFormData) => {
        setSubmitError("");

        if (totalDays === 0) {
            setSubmitError(
                holidayInRange
                    ? `Selected date falls on a holiday: ${holidayInRange.name}. Please choose a working day.`
                    : "Selected date(s) fall on a weekend or holiday. Please choose a working day."
            );
            return;
        }

        const balance = leaveBalances.find((b) => b.leaveTypeId === data.leaveTypeId);

        if (balance && totalDays > balance.remainingDays) {
            setSubmitError(
                `Insufficient leave balance. You have ${balance.remainingDays} day(s) remaining for this leave type.`
            );
            return;
        }

        try {
            // Map the single "Leave Duration" dropdown selection to the backend's
            // LeaveDuration + HalfDayPeriod fields.
            const payload: LeaveRequestFormData =
                data.leaveDuration === DURATION_FIRST_HALF
                    ? { ...data, leaveDuration: 2, halfDayPeriod: 1 }
                    : data.leaveDuration === DURATION_SECOND_HALF
                        ? { ...data, leaveDuration: 2, halfDayPeriod: 2 }
                        : { ...data, leaveDuration: 1, halfDayPeriod: null };

            const response = await leaveRequestService.applyLeave(payload);

            if (response?.success === false) {
                setSubmitError(response.message || "Unable to apply leave.");
                return;
            }

            navigate("/my-leaves");
        }
        catch (error: any) {
            console.error(error);
            setSubmitError(error?.response?.data?.message || "Unable to apply leave.");
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Apply Leave" description="Fill the details to apply for leave" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* FORM */}
                <Card className="lg:col-span-2">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <FormField label="Leave Type" required error={errors.leaveTypeId?.message}>
                                <Select
                                    {...register("leaveTypeId", {
                                        required: "Leave Type is required"
                                    })}
                                    error={!!errors.leaveTypeId}
                                >
                                    <option value="">Select Leave Type</option>
                                    {leaveTypes.map((lt) => (
                                        <option key={lt.id} value={lt.id}>
                                            {lt.leaveName}
                                        </option>
                                    ))}
                                </Select>
                            </FormField>

                            <FormField label="Leave Duration" error={errors.leaveDuration?.message}>
                                <Select
                                    {...register("leaveDuration", {
                                        valueAsNumber: true,
                                        required: "Leave Duration is required"
                                    })}
                                    error={!!errors.leaveDuration}
                                >
                                    <option value="">Select Leave Duration</option>
                                    <option value={DURATION_FULL_DAY}>Full day</option>
                                    <option value={DURATION_FIRST_HALF}>First Half</option>
                                    <option value={DURATION_SECOND_HALF}>second Half</option>
                                </Select>
                            </FormField>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <FormField label="From Date" required error={errors.fromDate?.message}>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={openFromDatePicker}
                                        className={dateButtonClasses(!!errors.fromDate)}
                                    >
                                        <CalendarDays size={16} className="text-primary-600 shrink-0" />
                                        <span className={fromDate ? "text-slate-800 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}>
                                            {formatDate(fromDate)}
                                        </span>
                                    </button>

                                    <input
                                        type="date"
                                        {...fromDateRegister}
                                        ref={(el) => {
                                            fromDateRef(el);
                                            fromDateInputRef.current = el;
                                        }}
                                        className="absolute inset-0 opacity-0 pointer-events-none"
                                    />
                                </div>
                            </FormField>

                            <FormField label="To Date" required error={errors.toDate?.message}>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={openToDatePicker}
                                        className={dateButtonClasses(!!errors.toDate)}
                                    >
                                        <CalendarDays size={16} className="text-primary-600 shrink-0" />
                                        <span className={toDate ? "text-slate-800 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}>
                                            {formatDate(toDate)}
                                        </span>
                                    </button>

                                    <input
                                        type="date"
                                        {...toDateRegister}
                                        ref={(el) => {
                                            toDateRef(el);
                                            toDateInputRef.current = el;
                                        }}
                                        className="absolute inset-0 opacity-0 pointer-events-none"
                                    />
                                </div>
                            </FormField>
                        </div>

                        <FormField
                            label="Total Days"
                            hint="Weekends and holidays are excluded from the day count."
                        >
                            <Input value={totalDays} readOnly className="!bg-slate-50 dark:!bg-slate-950" />
                        </FormField>
                        {holidayInRange && (
                            <p className="-mt-3 text-amber-600 dark:text-amber-400 text-sm flex items-center gap-1.5">
                                <PartyPopper size={14} />
                                {holidayInRange.name} ({new Date(holidayInRange.holidayDate).toLocaleDateString("en-US", { day: "2-digit", month: "short" })}) falls within this range.
                            </p>
                        )}
                        {(() => {
                            const balance = leaveBalances.find((b) => b.leaveTypeId === leaveTypeId);
                            if (balance && totalDays > balance.remainingDays) {
                                return (
                                    <p className="-mt-3 text-rose-500 text-sm">
                                        Exceeds your remaining balance of {balance.remainingDays} day(s) for this leave type.
                                    </p>
                                );
                            }
                            return null;
                        })()}

                        <FormField label="Reason" required error={errors.reason?.message}>
                            <Textarea
                                rows={4}
                                {...register("reason", {
                                    required: "Reason is required"
                                })}
                                error={!!errors.reason}
                            />
                        </FormField>

                        {submitError && (
                            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-400">
                                {submitError}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <Button type="submit" variant="primary">
                                Apply Leave
                            </Button>
                        </div>

                    </form>
                </Card>

                {/* BALANCE */}
                <Card title="Leave Balance">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                        {leaveBalances.length === 0 ? (
                            <p className="text-sm text-slate-400 dark:text-slate-500">No leave balance data found</p>
                        ) : (
                            leaveBalances.map((balance, index) => {
                                const theme = leaveThemes[index % leaveThemes.length];
                                const icon = leaveIcons[index % leaveIcons.length];
                                return (
                                    <Card key={balance.leaveTypeId} padding="sm" bodyClassName={`${theme.bg} rounded-xl`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`p-2 ${theme.iconBg} rounded-lg ${theme.iconText}`}>
                                                <span>{icon}</span>
                                            </div>
                                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{balance.leaveName}</span>
                                        </div>
                                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                            {balance.remainingDays} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">of {balance.defaultDays} days</span>
                                        </p>
                                    </Card>
                                );
                            })
                        )}
                    </div>
                </Card>

                {/* UPCOMING HOLIDAYS */}
                <Card
                    className="lg:col-span-3"
                    title={
                        <span className="flex items-center gap-2">
                            <PartyPopper size={18} className="text-primary-600" />
                            Upcoming Holidays
                        </span>
                    }
                >
                    {upcomingHolidays.length === 0 ? (
                        <p className="text-sm text-slate-400 dark:text-slate-500">No upcoming holidays.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            {upcomingHolidays.map((holiday) => (
                                <Card key={holiday.id} padding="sm" bodyClassName="bg-violet-50 dark:bg-violet-500/10 rounded-xl">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{holiday.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        {new Date(holiday.holidayDate).toLocaleDateString("en-US", { weekday: "short", day: "2-digit", month: "short" })}
                                    </p>
                                </Card>
                            ))}
                        </div>
                    )}
                </Card>

            </div>
        </div>
    );
};

export default LeaveRequest;
