import React from "react";
import { UserCheck, UserX, CalendarOff } from "lucide-react";
import { type TodayAttendance } from "../../models/Dashboard";
import { Card, StatusBadge } from "../ui";

interface TodayAttendanceCardProps {
    data: TodayAttendance | null;
}

const TodayAttendanceCard: React.FC<TodayAttendanceCardProps> = ({ data }) => {
    const present = data?.presentCount ?? 0;
    const absent = data?.absentCount ?? 0;
    const onLeave = data?.onLeaveCount ?? 0;
    const total = data?.totalEmployees ?? 0;
    const rate = data?.attendanceRate ?? 0;

    const pct = (value: number) => (total > 0 ? (value / total) * 100 : 0);

    return (
        <Card
            title="Today's Attendance"
            description={`${total} active employees`}
            actions={<StatusBadge status={`${rate}% present`} tone="primary" />}
        >
            <div className="flex flex-col gap-5">
                <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                    <div className="h-full bg-emerald-500" style={{ width: `${pct(present)}%` }} />
                    <div className="h-full bg-amber-400" style={{ width: `${pct(onLeave)}%` }} />
                    <div className="h-full bg-rose-400" style={{ width: `${pct(absent)}%` }} />
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <UserCheck size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{present}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">Present</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <CalendarOff size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{onLeave}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">On Leave</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                            <UserX size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{absent}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">Absent</p>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default TodayAttendanceCard;
