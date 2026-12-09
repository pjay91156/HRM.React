import React, { useEffect, useMemo, useState } from "react";
import leaveRequestService from "../services/leaveRequestService";
import holidayService from "../services/holidayService";
import { type HolidayResponse } from "../models/Holiday";
import { Button, Card, PageHeader, Select } from "../components/ui";

// Local yyyy-mm-dd key, so API date strings and calendar cells compare without timezone shifts
const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

interface TeamLeaveCalendarResponse {
  leaveRequestId: string;
  employeeName: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  leaveDuration: number; // 1 = Full day, 2 = Half day
  halfDayPeriod: number | null; // 1 = First Half, 2 = second Half
}

const TeamLeaveCalendar: React.FC = () => {
  const [leaves, setLeaves] = useState<TeamLeaveCalendarResponse[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [leaveTypeFilter] = useState("All");
  const [holidays, setHolidays] = useState<HolidayResponse[]>([]);

  useEffect(() => { loadCalendar(); }, []);

  const loadCalendar = async () => {
    const response = await leaveRequestService.getTeamLeaveCalendar();
    if (response.success) setLeaves(response.data || []);
  };

  const { year, month, days, firstDay } = useMemo(() => {
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    return {
        year: y,
        month: m,
        days: new Date(y, m + 1, 0).getDate(),
        firstDay: new Date(y, m, 1).getDay()
    };
  }, [currentDate]);

  useEffect(() => {
    const loadHolidays = async () => {
      try {
        const response = await holidayService.getHolidays({ year });
        if (response.success) setHolidays(response.data ?? []);
      } catch (error) {
        console.error(error);
      }
    };
    loadHolidays();
  }, [year]);

  const holidayMap = useMemo(() => {
    const map = new Map<string, HolidayResponse>();
    holidays
      .filter(h => h.isActive)
      .forEach(h => map.set(h.holidayDate.slice(0, 10), h));
    return map;
  }, [holidays]);

  const calendarCells = useMemo(() => {
    const arr: (Date | null)[] = Array(firstDay).fill(null);
    for (let i = 1; i <= days; i++) arr.push(new Date(year, month, i));
    return arr;
  }, [year, month, days, firstDay]);

  const getLeaveTheme = (type: string) => {
    switch (type) {
      case "Sick Leave": return "bg-rose-100 text-rose-800 border-rose-200";
      case "Casual Leave": return "bg-amber-100 text-amber-800 border-amber-200";
      case "Earned Leave": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default: return "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Calendar"
        actions={
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="md" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
            <div className="w-36">
              <Select
                value={month}
                onChange={(e) => setCurrentDate(new Date(year, parseInt(e.target.value), 1))}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </Select>
            </div>
            <div className="w-24">
              <Select
                value={year}
                onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value), month, 1))}
              >
                {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
              </Select>
            </div>
          </div>
        }
      />

      {/* Calendar Grid */}
      <Card padding="none" className="overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(d => (
            <div key={d} className="py-3 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {calendarCells.map((date, i) => {
            const isToday = date?.toDateString() === new Date().toDateString();
            const dateKey = date ? toDateKey(date) : "";
            const holiday = date ? holidayMap.get(dateKey) : undefined;
            const isWeekend = date ? date.getDay() === 0 || date.getDay() === 6 : false;
            const isWorkingDay = !!date && !isWeekend && !holiday;
            return (
              <div key={i} className={`h-[80px] border-r border-b border-slate-100 dark:border-slate-800 p-1.5 transition-colors ${isToday ? 'bg-primary-50/50 dark:bg-primary-500/10' : 'bg-white dark:bg-slate-900'}`}>
                {date && (
                  <>
                    <div className={`text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                      {date.getDate()}
                    </div>
                    {holiday && (
                      <div title={holiday.name} className="px-1.5 py-0.5 text-[9px] font-medium rounded truncate text-slate-500 dark:text-slate-400">
                        {holiday.name}
                      </div>
                    )}
                    <div className="space-y-0.5 overflow-y-auto max-h-[50px] [&::-webkit-scrollbar]:hidden">
                      {isWorkingDay && leaves
                        .filter(l => (leaveTypeFilter === "All" || l.leaveType === leaveTypeFilter) && dateKey >= l.fromDate.slice(0, 10) && dateKey <= l.toDate.slice(0, 10))
                        .map(l => {
                          const isHalfDay = l.leaveDuration === 2;
                          return (
                            <div
                              key={l.leaveRequestId}
                              title={isHalfDay ? (l.halfDayPeriod === 1 ? "First Half" : "second Half") : "Full day"}
                              className={`px-1.5 py-0.5 text-[9px] font-medium rounded truncate flex items-center gap-1 ${getLeaveTheme(l.leaveType)} ${isHalfDay ? "border border-dashed opacity-80" : "border"}`}
                            >
                              {isHalfDay && (
                                <span className="font-bold">
                                  {l.halfDayPeriod === 1 ? "½AM" : "½PM"}
                                </span>
                              )}
                              <span className="truncate">{l.employeeName}</span>
                            </div>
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

      {/* Legend Footer */}
      <Card padding="sm">
        <div className="flex gap-6 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span> Sick Leave</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Casual Leave</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Earned Leave</div>
        </div>
      </Card>
    </div>
  );
};

export default TeamLeaveCalendar;
