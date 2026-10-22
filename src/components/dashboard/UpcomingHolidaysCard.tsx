import React from "react";
import { Link } from "react-router-dom";
import { PartyPopper } from "lucide-react";
import { type HolidayResponse } from "../../models/Holiday";
import { Card } from "../ui";

interface UpcomingHolidaysCardProps {
    holidays: HolidayResponse[];
}

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric"
    });

const UpcomingHolidaysCard: React.FC<UpcomingHolidaysCardProps> = ({ holidays }) => {
    const upcoming = holidays.slice(0, 5);

    return (
        <Card
            title="Upcoming Holidays"
            description="Next on the calendar"
            actions={
                <Link
                    to="/holiday-management/calendar"
                    className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
                >
                    View all
                </Link>
            }
        >
            <div className="flex flex-col gap-2">
                {upcoming.map((holiday) => (
                    <div
                        key={holiday.id}
                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 shrink-0">
                                <PartyPopper size={16} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                                    {holiday.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {formatDate(holiday.holidayDate)}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}

                {upcoming.length === 0 && (
                    <p className="text-sm text-slate-400 dark:text-slate-500 px-3 py-2">
                        No upcoming holidays scheduled.
                    </p>
                )}
            </div>
        </Card>
    );
};

export default UpcomingHolidaysCard;
