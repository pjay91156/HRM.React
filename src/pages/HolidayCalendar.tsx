import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import holidayService from "../services/holidayService";
import { type HolidayResponse } from "../models/Holiday";
import { getMediaUrl } from "../utils/media";
import { PageHeader, Card, Button, IconButton, Select } from "../components/ui";

// Local yyyy-mm-dd key, so API date strings and calendar cells compare without timezone shifts
const toDateKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const HolidayCalendar: React.FC = () => {
    const navigate = useNavigate();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [holidays, setHolidays] = useState<HolidayResponse[]>([]);
    const [selectedHoliday, setSelectedHoliday] = useState<HolidayResponse | null>(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    useEffect(() => {
        holidayService
            .getHolidays({ year })
            .then((response) => {
                const data: HolidayResponse[] = response.data ?? [];
                setHolidays(data);
                setSelectedHoliday(data.find((h) => h.holidayDate.slice(0, 10) === toDateKey(new Date())) ?? null);
            })
            .catch((error) => console.error("Error loading holiday calendar:", error));
    }, [year]);

    const holidaysByDate = useMemo(() => {
        const map = new Map<string, HolidayResponse[]>();
        holidays.forEach((h) => {
            const key = h.holidayDate.slice(0, 10);
            map.set(key, [...(map.get(key) ?? []), h]);
        });
        return map;
    }, [holidays]);

    const calendarCells = useMemo(() => {
        const firstDay = new Date(year, month, 1).getDay();
        const days = new Date(year, month + 1, 0).getDate();
        const arr: (Date | null)[] = Array(firstDay).fill(null);
        for (let i = 1; i <= days; i++) arr.push(new Date(year, month, i));
        return arr;
    }, [year, month]);

    const yearOptions = useMemo(() => {
        const current = new Date().getFullYear();
        const set = new Set([current - 1, current, current + 1, current + 2, year]);
        return Array.from(set).sort((a, b) => a - b);
    }, [year]);

    const upcomingHolidays = useMemo(() => {
        const todayKey = toDateKey(new Date());
        return holidays
            .filter((h) => h.holidayDate.slice(0, 10) >= todayKey)
            .sort((a, b) => a.holidayDate.localeCompare(b.holidayDate))
            .slice(0, 5);
    }, [holidays]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Holiday Calendar"
                description="View all holidays for the year at a glance"
                actions={
                    <div className="flex items-center gap-3">
                        <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>
                            Today
                        </Button>
                        <IconButton
                            label="Previous month"
                            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                        >
                            <ChevronLeft size={18} />
                        </IconButton>
                        <div className="w-36">
                            <Select
                                value={month}
                                onChange={(e) => setCurrentDate(new Date(year, parseInt(e.target.value), 1))}
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i} value={i}>{new Date(0, i).toLocaleString("default", { month: "long" })}</option>
                                ))}
                            </Select>
                        </div>
                        <div className="w-24">
                            <Select
                                value={year}
                                onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value), month, 1))}
                            >
                                {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
                            </Select>
                        </div>
                        <IconButton
                            label="Next month"
                            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                        >
                            <ChevronRight size={18} />
                        </IconButton>
                    </div>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar Grid */}
                <Card padding="none" className="lg:col-span-2 overflow-hidden h-fit">
                    <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                            <div key={d} className="py-3 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest">{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7">
                        {calendarCells.map((date, i) => {
                            const isToday = date?.toDateString() === new Date().toDateString();
                            const dayHolidays = date ? holidaysByDate.get(toDateKey(date)) ?? [] : [];
                            return (
                                <div key={i} className={`h-[80px] border-r border-b border-slate-100 dark:border-slate-800 p-1.5 transition-colors ${isToday ? "bg-primary-50/50 dark:bg-primary-500/10" : "bg-white dark:bg-slate-900"}`}>
                                    {date && (
                                        <>
                                            <div className={`text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full mb-1 ${isToday ? "bg-primary-600 text-white" : "text-slate-600 dark:text-slate-400"}`}>
                                                {date.getDate()}
                                            </div>
                                            <div className="space-y-0.5 overflow-y-auto max-h-[50px] [&::-webkit-scrollbar]:hidden">
                                                {dayHolidays.map((h) => {
                                                    const isSelected = selectedHoliday?.id === h.id;
                                                    return (
                                                        <button
                                                            key={h.id}
                                                            type="button"
                                                            title={h.name}
                                                            onClick={() => setSelectedHoliday(h)}
                                                            className={`w-full text-left px-1.5 py-0.5 text-[9px] font-medium rounded truncate border transition-colors ${isSelected
                                                                ? "bg-primary-600 text-white border-primary-600"
                                                                : "bg-primary-100 text-primary-800 border-primary-200 hover:bg-primary-200 dark:bg-primary-500/15 dark:text-primary-300 dark:border-primary-500/30"
                                                                }`}
                                                        >
                                                            {h.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card
                        title={
                            selectedHoliday
                                ? `Holiday on ${new Date(selectedHoliday.holidayDate).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}`
                                : undefined
                        }
                    >
                        {selectedHoliday ? (
                            <>
                                <div className="w-full h-32 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden mb-3 flex items-center justify-center">
                                    {getMediaUrl(selectedHoliday.imageUrl) ? (
                                        <img src={getMediaUrl(selectedHoliday.imageUrl)!} alt={selectedHoliday.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon size={28} className="text-slate-400" />
                                    )}
                                </div>
                                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{selectedHoliday.name}</p>
                                {selectedHoliday.description && (
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{selectedHoliday.description}</p>
                                )}
                                <Button
                                    variant="primary"
                                    fullWidth
                                    className="mt-4"
                                    onClick={() => navigate(`/holiday-management/holidays/${selectedHoliday.id}`)}
                                >
                                    View Details
                                </Button>
                            </>
                        ) : (
                            <p className="text-sm text-slate-400 dark:text-slate-500">Select a holiday on the calendar to see details.</p>
                        )}
                    </Card>

                    <Card title="Upcoming Holidays">
                        <div className="space-y-3">
                            {upcomingHolidays.length === 0 && (
                                <p className="text-sm text-slate-400 dark:text-slate-500">No upcoming holidays.</p>
                            )}
                            {upcomingHolidays.map((holiday) => (
                                <button
                                    key={holiday.id}
                                    onClick={() => setSelectedHoliday(holiday)}
                                    className="w-full flex items-center justify-between text-left p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{holiday.name}</p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500">
                                            {new Date(holiday.holidayDate).toLocaleDateString("en-US", { day: "2-digit", month: "short", weekday: "long" })}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default HolidayCalendar;
