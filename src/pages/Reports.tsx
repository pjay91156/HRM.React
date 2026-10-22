import React, { useEffect, useState } from "react";
import {
    Users,
    Clock,
    CalendarRange,
    TrendingUp,
    Download,
    FileSpreadsheet
} from "lucide-react";
import reportService from "../services/reportService";
import performanceCycleService from "../services/performanceCycleService";
import { toast } from "react-toastify";
import { Card, Button, Input, Select, FormField, PageHeader } from "../components/ui";

interface PerformanceCycleOption {
    id: string;
    cycleName: string;
}

const todayIso = () => new Date().toISOString().slice(0, 10);
const monthStartIso = () => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
};

const ReportCard: React.FC<{
    icon: React.ReactNode;
    iconBg: string;
    title: string;
    description: string;
    children?: React.ReactNode;
    onDownload: () => Promise<void>;
}> = ({ icon, iconBg, title, description, children, onDownload }) => {
    const [downloading, setDownloading] = useState(false);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            await onDownload();
        } catch (error) {
            console.error(error);
            toast.error("Failed to download report.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <Card className="flex flex-col">
            <div className="flex items-start gap-3">
                <div className={`p-3 rounded-xl ${iconBg} shrink-0`}>{icon}</div>
                <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
                </div>
            </div>

            {children && <div className="mt-5 space-y-3">{children}</div>}

            <Button
                variant="primary"
                onClick={handleDownload}
                isLoading={downloading}
                leftIcon={<Download size={16} />}
                className="mt-5"
            >
                {downloading ? "Preparing CSV..." : "Download CSV"}
            </Button>
        </Card>
    );
};

const Reports: React.FC = () => {
    const [attendanceFrom, setAttendanceFrom] = useState(monthStartIso());
    const [attendanceTo, setAttendanceTo] = useState(todayIso());

    const [leaveFrom, setLeaveFrom] = useState("");
    const [leaveTo, setLeaveTo] = useState("");
    const [leaveStatus, setLeaveStatus] = useState("");

    const [cycles, setCycles] = useState<PerformanceCycleOption[]>([]);
    const [selectedCycleId, setSelectedCycleId] = useState("");

    useEffect(() => {
        loadCycles();
    }, []);

    const loadCycles = async () => {
        try {
            const response = await performanceCycleService.getPerformanceCycles();
            if (response.success) {
                setCycles(response.data ?? []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Reports"
                description="Generate and download CSV reports for your organization and team."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <ReportCard
                    icon={<Users size={22} className="text-indigo-600" />}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    title="Employee Directory"
                    description="All employees in your company with department, designation, contact and manager details."
                    onDownload={() => reportService.downloadEmployeeDirectoryReport()}
                />

                <ReportCard
                    icon={<Clock size={22} className="text-emerald-600" />}
                    iconBg="bg-emerald-50 dark:bg-emerald-500/10"
                    title="Attendance Report"
                    description="Daily attendance status for you and your reporting hierarchy over a date range."
                    onDownload={() => reportService.downloadAttendanceReport(attendanceFrom, attendanceTo)}
                >
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="From">
                            <Input type="date" value={attendanceFrom} onChange={(e) => setAttendanceFrom(e.target.value)} />
                        </FormField>
                        <FormField label="To">
                            <Input type="date" value={attendanceTo} onChange={(e) => setAttendanceTo(e.target.value)} />
                        </FormField>
                    </div>
                </ReportCard>

                <ReportCard
                    icon={<CalendarRange size={22} className="text-orange-600" />}
                    iconBg="bg-orange-50 dark:bg-orange-500/10"
                    title="Leave Report"
                    description="Leave requests for you and your direct reports, optionally filtered by date range and status."
                    onDownload={() => reportService.downloadLeaveReport(leaveFrom || undefined, leaveTo || undefined, leaveStatus || undefined)}
                >
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="From (optional)">
                            <Input type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} />
                        </FormField>
                        <FormField label="To (optional)">
                            <Input type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} />
                        </FormField>
                    </div>
                    <FormField label="Status (optional)">
                        <Select value={leaveStatus} onChange={(e) => setLeaveStatus(e.target.value)}>
                            <option value="">All</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Cancelled">Cancelled</option>
                        </Select>
                    </FormField>
                </ReportCard>

                <ReportCard
                    icon={<TrendingUp size={22} className="text-purple-600" />}
                    iconBg="bg-purple-50 dark:bg-purple-500/10"
                    title="Performance Review Report"
                    description="Self and manager scores for you and your direct reports, optionally filtered by cycle."
                    onDownload={() => reportService.downloadPerformanceReviewReport(selectedCycleId || undefined)}
                >
                    <FormField label="Cycle (optional)">
                        <Select value={selectedCycleId} onChange={(e) => setSelectedCycleId(e.target.value)}>
                            <option value="">All Cycles</option>
                            {cycles.map((cycle) => (
                                <option key={cycle.id} value={cycle.id}>{cycle.cycleName}</option>
                            ))}
                        </Select>
                    </FormField>
                </ReportCard>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                <FileSpreadsheet size={14} />
                Reports are scoped to your own record and the employees reporting to you.
            </div>
        </div>
    );
};

export default Reports;
