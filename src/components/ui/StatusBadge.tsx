import React from "react";
import { cn } from "../../utils/cn";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral" | "primary";

const TONE_CLASSES: Record<BadgeTone, string> = {
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    danger: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    info: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
    neutral: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    primary: "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-400",
};

// Case-insensitive lookup so callers can pass raw API status strings directly.
const STATUS_TONE_MAP: Record<string, BadgeTone> = {
    active: "success",
    approved: "success",
    completed: "success",
    present: "success",
    paid: "success",
    resolved: "success",
    accepted: "success",
    published: "success",

    pending: "warning",
    draft: "warning",
    "in progress": "warning",
    onleave: "warning",
    "on leave": "warning",
    upcoming: "warning",
    late: "warning",
    "half day": "warning",

    inactive: "danger",
    rejected: "danger",
    cancelled: "danger",
    canceled: "danger",
    absent: "danger",
    failed: "danger",
    closed: "danger",
    expired: "danger",

    review: "info",
    scheduled: "info",
    info: "info",
};

export interface StatusBadgeProps {
    status: string;
    tone?: BadgeTone;
    className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, tone, className }) => {
    const resolvedTone = tone ?? STATUS_TONE_MAP[status?.toLowerCase()?.trim()] ?? "neutral";

    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                TONE_CLASSES[resolvedTone],
                className
            )}
        >
            {status}
        </span>
    );
};

export default StatusBadge;
