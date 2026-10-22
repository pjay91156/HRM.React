import React, { useRef, useState, useEffect } from "react";
import { CalendarDays, PlusCircle } from "lucide-react";
import { getSessionsByDate } from "../services/regularizeAttendanceService";
import { type AttendanceSessionsResponse } from "../models/RegularizeAttendance";
import AttendanceRegularizationModal from "../components/modals/RegulizationRequestModal";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
    PageHeader,
    Button,
    TableContainer,
    Table,
    THead,
    TH,
    TBody,
    TR,
    TD,
    TableLoadingOverlay,
} from "../components/ui";

const RegularizeAttendance: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    const [attendanceData, setAttendanceData] = useState<AttendanceSessionsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const dateInputRef = useRef<HTMLInputElement>(null);
    const [isRegularizationModalOpen, setIsRegularizationModalOpen] = useState(false);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);

    const canAddRegularization = selected < today;

    const openDatePicker = () => {
        if (dateInputRef.current) {
            dateInputRef.current.showPicker?.();
            dateInputRef.current.focus();
        }
    };

    useEffect(() => {
        loadData();
    }, [selectedDate]);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const data = await getSessionsByDate(selectedDate);
            setAttendanceData(data);
        } catch (error) {
            console.error("Error loading sessions:", error);
            setAttendanceData(null);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (value?: string | null) => {
        if (!value) return "--";
        return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
    };

    const formatWorkingHours = (hours?: number) => {
        if (!hours) return "00h 00m";
        const totalMinutes = Math.round(hours * 60);
        return `${Math.floor(totalMinutes / 60).toString().padStart(2, "0")}h ${(totalMinutes % 60).toString().padStart(2, "0")}m`;
    };

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <PageHeader
                title="Attendance"
                description="Manage and regularize your daily sessions"
                actions={
                    <>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={openDatePicker}
                                className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium px-4 py-2.5 rounded-xl hover:border-primary-300 dark:hover:border-primary-700 transition-all shadow-sm"
                            >
                                <CalendarDays size={16} className="text-primary-600 dark:text-primary-400" />
                                {new Date(selectedDate).toLocaleDateString("en-US", {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </button>

                            <input
                                ref={dateInputRef}
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="absolute opacity-0 pointer-events-none"
                            />
                        </div>
                        <Tooltip.Provider>
                            <Tooltip.Root>
                                <Tooltip.Trigger asChild>
                                    <span className="inline-block">
                                        <Button
                                            variant="primary"
                                            leftIcon={<PlusCircle size={16} />}
                                            onClick={() => setIsRegularizationModalOpen(true)}
                                            disabled={!canAddRegularization}
                                        >
                                            Add Regularization Request
                                        </Button>
                                    </span>
                                </Tooltip.Trigger>

                                {!canAddRegularization && (
                                    <Tooltip.Portal>
                                        <Tooltip.Content
                                            side="bottom"
                                            sideOffset={8}
                                            className="z-50 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white shadow-lg"
                                        >
                                            Regularization can only be requested for past dates.
                                            <Tooltip.Arrow className="fill-slate-900" />
                                        </Tooltip.Content>
                                    </Tooltip.Portal>
                                )}
                            </Tooltip.Root>
                        </Tooltip.Provider>
                    </>
                }
            />

            {/* TABLE CONTAINER */}
            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Session</TH>
                            <TH>Check In</TH>
                            <TH>Check Out</TH>
                            <TH className="text-right">Duration</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {attendanceData?.sessions.map((session, i) => (
                            <TR key={i}>
                                <TD className="font-medium text-slate-900 dark:text-slate-100">Session #{i + 1}</TD>
                                <TD>{formatTime(session.checkIn)}</TD>
                                <TD>{formatTime(session.checkOut)}</TD>
                                <TD className="font-bold text-primary-600 dark:text-primary-400 text-right">
                                    {formatWorkingHours(session.workingHours)}
                                </TD>
                            </TR>
                        ))}
                        {!isLoading && (!attendanceData?.sessions || attendanceData.sessions.length === 0) && (
                            <TR>
                                <TD colSpan={4} className="p-16 text-center text-slate-400 dark:text-slate-500">
                                    No attendance sessions found for this date.
                                </TD>
                            </TR>
                        )}
                    </TBody>
                    <tfoot className="bg-slate-50/50 dark:bg-slate-950/50">
                        <tr>
                            <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100 border-t border-slate-200 dark:border-slate-800">
                                Total Working Hours
                            </td>
                            <td className="px-4 py-3 text-sm font-bold text-primary-700 dark:text-primary-400 text-right border-t border-slate-200 dark:border-slate-800">
                                {formatWorkingHours(attendanceData?.totalWorkingHours)}
                            </td>
                        </tr>
                    </tfoot>
                </Table>
                <TableLoadingOverlay show={isLoading} />
            </TableContainer>

            <AttendanceRegularizationModal
                isOpen={isRegularizationModalOpen}
                attendanceDate={new Date(selectedDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                })}
                attendanceData={attendanceData}
                onClose={() => setIsRegularizationModalOpen(false)}
            />
        </div>
    );
};

export default RegularizeAttendance;
