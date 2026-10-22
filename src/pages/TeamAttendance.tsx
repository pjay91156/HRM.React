import React, { useEffect, useRef, useState } from 'react';
import { Users, CheckCircle, XCircle, CalendarDays, Search } from 'lucide-react';
import { getAttendanceSummaryByDate, getTeamAttendance } from '../services/attendanceService';
import { type TeamAttendanceSummaryResponse, type TeamAttendanceFilter, type TeamAttendanceItem } from '../models/Attendance';
import {
  PageHeader,
  Input,
  Card,
  StatusBadge,
  TableContainer,
  Table,
  THead,
  TH,
  TBody,
  TR,
  TD,
  TableLoadingOverlay,
  EmptyState,
  Pagination,
} from "../components/ui";

export const TeamAttendance = () => {
  const [summary, setSummary] = useState<TeamAttendanceSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<TeamAttendanceItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const [filter, setFilter] = useState<TeamAttendanceFilter>({
    managerId: null,
    searchText: "",
    attendanceDate: new Date().toISOString().split("T")[0],
    pageNumber: 1,
    pageLength: 10
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryData, tableData] = await Promise.all([
        getAttendanceSummaryByDate(filter.attendanceDate),
        getTeamAttendance(filter)
      ]);
      setSummary(summaryData);
      setEmployees(tableData.records);
      setTotalRecords(tableData.totalRecords);
    } catch (error) {
      console.error("Failed to load attendance data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(prev => ({ ...prev, searchText: e.target.value, pageNumber: 1 }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(prev => ({ ...prev, attendanceDate: e.target.value, pageNumber: 1 }));
  };

  const openDatePicker = () => {
    if (dateInputRef.current) {
      dateInputRef.current.showPicker?.();
      dateInputRef.current.focus();
    }
  };

  const changePage = (page: number) => {
    setFilter(prev => ({ ...prev, pageNumber: page }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Team Attendance"
        description="View and manage attendance records for your team."
        actions={
          <>
            <div className="relative">
              <button
                type="button"
                onClick={openDatePicker}
                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <CalendarDays size={16} className="text-primary-600 dark:text-primary-400" />
                {new Date(filter.attendanceDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </button>

              <input
                ref={dateInputRef}
                type="date"
                value={filter.attendanceDate}
                onChange={handleDateChange}
                className="absolute opacity-0 pointer-events-none"
              />
            </div>
          </>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Employees', count: summary?.totalEmployees ?? 0, icon: <Users size={20} />, color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10' },
          { title: 'Present', count: summary?.presentEmployees ?? 0, icon: <CheckCircle size={20} />, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
          { title: 'Absent', count: summary?.absentEmployees ?? 0, icon: <XCircle size={20} />, color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' },
          { title: 'On Leave', count: summary?.onLeaveEmployees ?? 0, icon: <CalendarDays size={20} />, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
        ].map((card, idx) => (
          <Card key={idx} padding="sm" bodyClassName="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold mb-1">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{card.count}</h3>
            </div>
            <div className={`p-3 rounded-xl ${card.color}`}>
              {card.icon}
            </div>
          </Card>
        ))}
      </div>

      {/* Search Bar */}
      <div className="sm:max-w-sm">
        <Input
          leftIcon={<Search size={16} />}
          placeholder="Search by name or code..."
          value={filter.searchText}
          onChange={handleSearch}
        />
      </div>

      {/* Table */}
      <TableContainer>
        <Table>
          <THead>
            <tr>
              <TH>Employee</TH>
              <TH>Reporting To</TH>
              <TH>Check In</TH>
              <TH>Check Out</TH>
              <TH>Working Hours</TH>
              <TH>Status</TH>
            </tr>
          </THead>
          <TBody>
            {employees.map(employee => (
              <TR key={employee.employeeId}>
                <TD>
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-900 dark:text-slate-100">{employee.employeeName}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">{employee.employeeCode}</span>
                  </div>
                </TD>
                <TD>{employee.reportingManager || "—"}</TD>
                <TD className="font-mono">
                  {employee.firstCheckIn ? new Date(employee.firstCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—"}
                </TD>
                <TD className="font-mono">
                  {employee.lastCheckOut ? new Date(employee.lastCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—"}
                </TD>
                <TD className="font-semibold text-primary-600 dark:text-primary-400">
                  {employee.totalWorkingHours.toFixed(2)}h
                </TD>
                <TD>
                  <StatusBadge status={employee.status} />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <TableLoadingOverlay show={loading} />
      </TableContainer>

      {!loading && employees.length === 0 && (
        <EmptyState
          icon={Users}
          title="No employees found"
          description="Try adjusting your filters to find what you are looking for."
        />
      )}

      {employees.length > 0 && (
        <Pagination
          page={filter.pageNumber}
          pageSize={filter.pageLength}
          totalItems={totalRecords}
          onPageChange={changePage}
        />
      )}
    </div>
  );
};

export default TeamAttendance;
