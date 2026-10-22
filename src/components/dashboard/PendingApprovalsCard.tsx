import React from "react";
import { Link } from "react-router-dom";
import { ClipboardList, CalendarClock, ChevronRight } from "lucide-react";
import { type PendingApprovals } from "../../models/Dashboard";
import { Card, StatusBadge } from "../ui";

interface PendingApprovalsCardProps {
    data: PendingApprovals | null;
}

const PendingApprovalsCard: React.FC<PendingApprovalsCardProps> = ({ data }) => {
    const leaveCount = data?.pendingLeaveRequests ?? 0;
    const regularizationCount = data?.pendingRegularizations ?? 0;
    const totalPending = leaveCount + regularizationCount;

    const rows = [
        {
            label: "Leave Requests",
            count: leaveCount,
            to: "/team-leaves",
            icon: ClipboardList,
            bg: "bg-violet-50 dark:bg-violet-500/10",
            text: "text-violet-600 dark:text-violet-400"
        },
        {
            label: "Regularization Requests",
            count: regularizationCount,
            to: "/team-regularize-attendance-requests",
            icon: CalendarClock,
            bg: "bg-cyan-50 dark:bg-cyan-500/10",
            text: "text-cyan-600 dark:text-cyan-400"
        }
    ];

    return (
        <Card
            title="Pending Approvals"
            description="Awaiting your review"
            actions={totalPending > 0 ? <StatusBadge status={`${totalPending} pending`} tone="danger" /> : undefined}
        >
            <div className="flex flex-col gap-2">
                {rows.map((row) => (
                    <Link
                        key={row.label}
                        to={row.to}
                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${row.bg} ${row.text}`}>
                                <row.icon size={16} />
                            </div>
                            <span className="text-sm text-slate-700 dark:text-slate-300">{row.label}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {row.count}
                            </span>
                            <ChevronRight size={16} className="text-slate-400" />
                        </div>
                    </Link>
                ))}

                {totalPending === 0 && (
                    <p className="text-sm text-slate-400 dark:text-slate-500 px-3 py-2">
                        No pending approvals right now.
                    </p>
                )}
            </div>
        </Card>
    );
};

export default PendingApprovalsCard;
