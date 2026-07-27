import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import leaveTypeService from "../services/leaveTypeService";
import { type LeaveRequestFormData } from "../models/LeaveRequest";
import leaveRequestService from "../services/leaveRequestService";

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
    { bg: "bg-violet-50", iconBg: "bg-violet-100", iconText: "text-violet-600" },
    { bg: "bg-blue-50", iconBg: "bg-blue-100", iconText: "text-blue-600" },
    { bg: "bg-emerald-50", iconBg: "bg-emerald-100", iconText: "text-emerald-600" },
];

// Single "Leave Duration" dropdown maps directly to backend LeaveDuration + HalfDayPeriod
const DURATION_FULL_DAY = 1;
const DURATION_FIRST_HALF = 2;
const DURATION_SECOND_HALF = 3;

const LeaveRequest: React.FC = () => {
    const navigate = useNavigate();
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
    const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
    const [totalDays, setTotalDays] = useState<number>(0);
    const [submitError, setSubmitError] = useState("");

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

    useEffect(() => {
        if (!fromDate) {
            setTotalDays(0);
            return;
        }

        if (leaveDuration === DURATION_FIRST_HALF || leaveDuration === DURATION_SECOND_HALF) {
            setTotalDays(0.5);
            return;
        }

        if (!toDate) {
            setTotalDays(0);
            return;
        }

        const start = new Date(fromDate);
        const end = new Date(toDate);

        let days = 0;
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dayOfWeek = d.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                days++;
            }
        }

        setTotalDays(days);
    }, [fromDate, toDate, leaveDuration]);

    const onSubmit = async (data: LeaveRequestFormData) => {
        setSubmitError("");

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
        <div className="space-y-6 max-w-[1600px] mx-auto">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        Apply Leave
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Fill the details to apply for leave
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* FORM */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                        {/* ✅ ROW 1 (FIXED BUT SAME DESIGN STYLE) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Leave Type */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                    Leave Type <span className="text-red-500">*</span>
                                </label>

                                <select
                                    {...register("leaveTypeId", {
                                        required: "Leave Type is required"
                                    })}
                                    className={`w-full rounded-lg border bg-white dark:bg-slate-900 px-4 py-2.5 text-sm shadow-sm ${errors.leaveTypeId
                                        ? "border-red-500"
                                        : "border-slate-200 dark:border-slate-700"
                                        }`}
                                >
                                    <option value="">Select Leave Type</option>
                                    {leaveTypes.map((lt) => (
                                        <option key={lt.id} value={lt.id}>
                                            {lt.leaveName}
                                        </option>
                                    ))}
                                </select>

                                {errors.leaveTypeId && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.leaveTypeId.message}
                                    </p>
                                )}
                            </div>

                            {/* Leave Duration */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                    Leave Duration
                                </label>

                                <select
                                    {...register("leaveDuration", {
                                        valueAsNumber: true,
                                        required: "Leave Duration is required"
                                    })}
                                    className={`w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm shadow-sm ${errors.leaveDuration ? "border-red-500" : ""
                                        }`}
                                >
                                    <option value="">Select Leave Duration</option>
                                    <option value={DURATION_FULL_DAY}>Full day</option>
                                    <option value={DURATION_FIRST_HALF}>First Half</option>
                                    <option value={DURATION_SECOND_HALF}>second Half</option>
                                </select>

                                {errors.leaveDuration && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.leaveDuration.message}
                                    </p>
                                )}
                            </div>

                        </div>

                        {/* ✅ ROW 2 (FIXED SAME WAY) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* From Date */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                    From Date <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={openFromDatePicker}
                                        className={`w-full flex items-center gap-2 rounded-lg border bg-white dark:bg-slate-900 px-4 py-2.5 text-sm shadow-sm text-left ${errors.fromDate
                                            ? "border-red-500"
                                            : "border-slate-200 dark:border-slate-700"
                                            }`}
                                    >
                                        <CalendarDays size={16} className="text-indigo-600 shrink-0" />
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

                                {errors.fromDate && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.fromDate.message}
                                    </p>
                                )}
                            </div>

                            {/* To Date */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                    To Date <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={openToDatePicker}
                                        className={`w-full flex items-center gap-2 rounded-lg border bg-white dark:bg-slate-900 px-4 py-2.5 text-sm shadow-sm text-left ${errors.toDate
                                            ? "border-red-500"
                                            : "border-slate-200 dark:border-slate-700"
                                            }`}
                                    >
                                        <CalendarDays size={16} className="text-indigo-600 shrink-0" />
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

                                {errors.toDate && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.toDate.message}
                                    </p>
                                )}
                            </div>

                        </div>

                        {/* Total Days */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                Total Days
                            </label>

                            <input
                                value={totalDays}
                                readOnly
                                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm"
                            />
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                Weekends are excluded from the day count.
                            </p>
                            {(() => {
                                const balance = leaveBalances.find((b) => b.leaveTypeId === leaveTypeId);
                                if (balance && totalDays > balance.remainingDays) {
                                    return (
                                        <p className="text-red-500 text-sm mt-1">
                                            Exceeds your remaining balance of {balance.remainingDays} day(s) for this leave type.
                                        </p>
                                    );
                                }
                                return null;
                            })()}
                        </div>

                        {/* Reason */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">
                                Reason <span className="text-red-500">*</span>
                            </label>

                            <textarea
                                rows={4}
                                {...register("reason", {
                                    required: "Reason is required"
                                })}
                                className={`w-full rounded-lg border px-4 py-3 text-sm shadow-sm resize-none ${errors.reason
                                    ? "border-red-500"
                                    : "border-slate-200 dark:border-slate-700"
                                    }`}
                            />

                            {errors.reason && (
                                <p className="text-red-500 text-sm mt-1">
                                    {errors.reason.message}
                                </p>
                            )}
                        </div>

                        {submitError && (
                            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600">
                                {submitError}
                            </div>
                        )}

                        {/* Submit */}
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="rounded-xl bg-[#6C63FF] hover:bg-[#5B52F5] px-5 py-2.5 text-sm font-medium text-white"
                            >
                                Apply Leave
                            </button>
                        </div>

                    </form>
                </div>

                {/* BALANCE (UNCHANGED) */}
                {/* BALANCE */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-6">
                        Leave Balance
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                        {leaveBalances.length === 0 ? (
                            <p className="text-sm text-slate-400 dark:text-slate-500">No leave balance data found</p>
                        ) : (
                            leaveBalances.map((balance, index) => {
                                const theme = leaveThemes[index % leaveThemes.length];
                                const icon = leaveIcons[index % leaveIcons.length];
                                return (
                                    <div key={balance.leaveTypeId} className={`p-4 rounded-xl ${theme.bg} border border-slate-100`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`p-2 ${theme.iconBg} rounded-lg ${theme.iconText}`}>
                                                <span>{icon}</span>
                                            </div>
                                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{balance.leaveName}</span>
                                        </div>
                                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                            {balance.remainingDays} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">of {balance.defaultDays} days</span>
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LeaveRequest;