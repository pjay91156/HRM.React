import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Activity,
    Search,
    Filter,
    Eye,
    X,
    Users,
    CalendarRange,
    Clock,
    TrendingUp,
    DoorOpen,
    Building2,
    Briefcase,
    UserCog,
    ShieldCheck,
    Settings,
} from "lucide-react";

import { getAuditLogs, getAuditLogById } from "../services/auditLogService";
import employeeService from "../services/employeeService";
import type { AuditLogDetail, AuditLogListItem } from "../models/AuditLog";
import { AUDIT_MODULES, AUDIT_ACTIONS } from "../models/AuditLog";
import type { EmployeeResponse } from "../models/Employee";
import { formatTimeAgo } from "../utils/datetime";
import Loader from "../components/common/Loader";
import {
    PageHeader,
    Card,
    Input,
    Select,
    Button,
    IconButton,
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
import type { BadgeTone } from "../components/ui";

const MODULE_ICONS: Record<string, React.ElementType> = {
    Employee: Users,
    Leave: CalendarRange,
    Attendance: Clock,
    Performance: TrendingUp,
    MeetingRoom: DoorOpen,
    Department: Building2,
    Designation: Briefcase,
    UserManagement: UserCog,
    RolePermission: ShieldCheck,
    System: Settings,
};

// Action values aren't literal statuses (active/pending/etc.), so StatusBadge's
// built-in status->tone map won't recognize them — provide explicit tone overrides.
const ACTION_TONES: Record<string, BadgeTone> = {
    Created: "primary",
    Submitted: "primary",
    Assigned: "primary",
    Updated: "warning",
    Approved: "success",
    Activated: "success",
    Rejected: "danger",
    Deleted: "danger",
    Deactivated: "danger",
    Cancelled: "neutral",
};

const FIELD_LABELS: Record<string, string> = {
    department: "Department",
    designation: "Designation",
    manager: "Manager",
    role: "Role",
    email: "Email",
    phone: "Phone",
};

const MODULE_LABELS: Record<string, string> = {
    MeetingRoom: "Meeting Room",
    UserManagement: "User Management",
    RolePermission: "Role & Permission",
};

const formatModuleLabel = (module: string) => MODULE_LABELS[module] ?? module;
const formatFieldLabel = (field: string) => FIELD_LABELS[field] ?? field;

const PAGE_LENGTH = 10;

interface EmployeeComboboxProps {
    employees: EmployeeResponse[];
    value: string;
    onChange: (id: string) => void;
    placeholder: string;
}

const EmployeeCombobox: React.FC<EmployeeComboboxProps> = ({ employees, value, onChange, placeholder }) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const selected = employees.find((e) => e.id === value);
    const selectedLabel = selected ? `${selected.firstName} ${selected.lastName}`.trim() : "";

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setQuery("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return employees;
        return employees.filter((e) => `${e.firstName} ${e.lastName}`.toLowerCase().includes(q));
    }, [employees, query]);

    return (
        <div ref={containerRef} className="relative w-full sm:w-48">
            <input
                type="text"
                value={open ? query : selectedLabel}
                onChange={(e) => {
                    setQuery(e.target.value);
                    if (!open) setOpen(true);
                }}
                onFocus={() => {
                    setOpen(true);
                    setQuery("");
                }}
                placeholder={placeholder}
                className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:text-slate-100"
            />
            {open && (
                <div className="absolute z-20 mt-1 max-h-56 w-56 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1">
                    <button
                        type="button"
                        onClick={() => {
                            onChange("");
                            setOpen(false);
                            setQuery("");
                        }}
                        className="block w-full px-3 py-2 text-left text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        Anyone
                    </button>
                    {filtered.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-slate-400 dark:text-slate-500">No matches</div>
                    ) : (
                        filtered.map((emp) => (
                            <button
                                key={emp.id}
                                type="button"
                                onClick={() => {
                                    onChange(emp.id);
                                    setOpen(false);
                                    setQuery("");
                                }}
                                className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                    emp.id === value
                                        ? "bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400"
                                        : "text-slate-700 dark:text-slate-300"
                                }`}
                            >
                                {emp.firstName} {emp.lastName}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

const ActivityLogs: React.FC = () => {
    const [logs, setLogs] = useState<AuditLogListItem[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [employees, setEmployees] = useState<EmployeeResponse[]>([]);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [module, setModule] = useState("");
    const [action, setAction] = useState("");
    const [performedByEmployeeId, setPerformedByEmployeeId] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [pageNumber, setPageNumber] = useState(1);

    const [detailsOpen, setDetailsOpen] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsData, setDetailsData] = useState<AuditLogDetail | null>(null);

    useEffect(() => {
        const handle = setTimeout(() => setDebouncedSearch(search), 350);
        return () => clearTimeout(handle);
    }, [search]);

    useEffect(() => {
        setPageNumber(1);
    }, [debouncedSearch, module, action, performedByEmployeeId, fromDate, toDate]);

    useEffect(() => {
        employeeService.getEmployees().then((res) => setEmployees(res?.data ?? []));
    }, []);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        getAuditLogs({
            search: debouncedSearch || undefined,
            module: module || undefined,
            action: action || undefined,
            performedByEmployeeId: performedByEmployeeId || undefined,
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
            pageNumber,
            pageLength: PAGE_LENGTH,
        })
            .then((res) => {
                if (cancelled) return;
                setLogs(res.records);
                setTotalRecords(res.totalRecords);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [debouncedSearch, module, action, performedByEmployeeId, fromDate, toDate, pageNumber]);

    const employeeName = (emp: EmployeeResponse) => `${emp.firstName} ${emp.lastName}`.trim();

    const sortedEmployees = useMemo(
        () => [...employees].sort((a, b) => employeeName(a).localeCompare(employeeName(b))),
        [employees]
    );

    const hasActiveFilters =
        !!search || !!module || !!action || !!performedByEmployeeId || !!fromDate || !!toDate;

    const clearFilters = () => {
        setSearch("");
        setModule("");
        setAction("");
        setPerformedByEmployeeId("");
        setFromDate("");
        setToDate("");
    };

    const openDetails = async (id: string) => {
        setDetailsOpen(true);
        setDetailsLoading(true);
        setDetailsData(null);

        try {
            const data = await getAuditLogById(id);
            setDetailsData(data);
        } finally {
            setDetailsLoading(false);
        }
    };

    const closeDetails = () => {
        setDetailsOpen(false);
        setDetailsData(null);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Activity Logs"
                description="A complete, company-scoped audit trail of every important action performed in your organization."
            />

            <Card>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="w-full lg:w-96">
                            <Input
                                leftIcon={<Search size={16} />}
                                placeholder="Search by employee, action, description..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {hasActiveFilters && (
                            <Button variant="outline" size="sm" onClick={clearFilters} className="whitespace-nowrap self-start lg:self-auto">
                                Clear all filters
                            </Button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                            <Filter size={14} /> Filters
                        </div>

                        <div className="w-full sm:w-48">
                            <Select value={module} onChange={(e) => setModule(e.target.value)}>
                                <option value="">All Modules</option>
                                {AUDIT_MODULES.map((m) => (
                                    <option key={m} value={m}>{formatModuleLabel(m)}</option>
                                ))}
                            </Select>
                        </div>

                        <div className="w-full sm:w-44">
                            <Select value={action} onChange={(e) => setAction(e.target.value)}>
                                <option value="">All Actions</option>
                                {AUDIT_ACTIONS.map((a) => (
                                    <option key={a} value={a}>{a}</option>
                                ))}
                            </Select>
                        </div>

                        <EmployeeCombobox
                            employees={sortedEmployees}
                            value={performedByEmployeeId}
                            onChange={setPerformedByEmployeeId}
                            placeholder="Performed By: Anyone"
                        />

                        <div className="w-full sm:w-auto">
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                            />
                        </div>
                        <span className="text-xs text-slate-400">to</span>
                        <div className="w-full sm:w-auto">
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </Card>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Date &amp; Time</TH>
                            <TH>Performed By</TH>
                            <TH>Action</TH>
                            <TH>Module</TH>
                            <TH>Target</TH>
                            <TH>Description</TH>
                            <TH>Status</TH>
                            <TH className="text-right">Details</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {logs.map((log) => {
                            const ModuleIcon = MODULE_ICONS[log.module] ?? Settings;
                            return (
                                <TR key={log.id}>
                                    <TD className="whitespace-nowrap" title={new Date(log.createdAt).toLocaleString()}>
                                        {formatTimeAgo(log.createdAt)}
                                    </TD>
                                    <TD className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{log.userName}</TD>
                                    <TD>
                                        <StatusBadge status={log.action} tone={ACTION_TONES[log.action] ?? "neutral"} />
                                    </TD>
                                    <TD>
                                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                                            <ModuleIcon size={14} className="text-slate-400 dark:text-slate-500" />
                                            {formatModuleLabel(log.module)}
                                        </div>
                                    </TD>
                                    <TD className="whitespace-nowrap">{log.targetUserName ?? "—"}</TD>
                                    <TD className="max-w-sm">
                                        <div className="line-clamp-2">{log.description}</div>
                                    </TD>
                                    <TD>
                                        {log.status && <StatusBadge status={log.status} />}
                                    </TD>
                                    <TD className="text-right">
                                        <IconButton label="View activity details" onClick={() => openDetails(log.id)}>
                                            <Eye size={16} />
                                        </IconButton>
                                    </TD>
                                </TR>
                            );
                        })}
                    </TBody>
                </Table>
                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && logs.length === 0 && (
                <EmptyState icon={Activity} title="No activity logs found" description="Try adjusting your filters." />
            )}

            {logs.length > 0 && (
                <Pagination page={pageNumber} pageSize={PAGE_LENGTH} totalItems={totalRecords} onPageChange={setPageNumber} />
            )}

            {detailsOpen && (
                <div className="fixed inset-0 z-[60] flex justify-end bg-black/40">
                    <div className="flex h-full w-full max-w-xl flex-col bg-white dark:bg-slate-900 shadow-2xl">
                        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-700 px-6 py-5">
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Activity Details</h3>
                                {detailsData && (
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5" title={new Date(detailsData.createdAt).toLocaleString()}>
                                        {formatTimeAgo(detailsData.createdAt)} &middot; {new Date(detailsData.createdAt).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <IconButton label="Close details" onClick={closeDetails}>
                                <X size={16} />
                            </IconButton>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-5">
                            {detailsLoading ? (
                                <div className="flex justify-center py-8"><Loader size="md" /></div>
                            ) : detailsData ? (
                                <div className="space-y-5">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                                            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Performed By</div>
                                            <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{detailsData.userName}</div>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                                            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Action</div>
                                            <div className="mt-1">
                                                <StatusBadge status={detailsData.action} tone={ACTION_TONES[detailsData.action] ?? "neutral"} />
                                            </div>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                                            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Module</div>
                                            <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{formatModuleLabel(detailsData.module)}</div>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                                            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Target</div>
                                            <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{detailsData.targetUserName ?? "—"}</div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-primary-100 dark:border-primary-500/20 bg-primary-50 dark:bg-primary-500/10 p-4">
                                        <div className="text-xs font-semibold uppercase tracking-wide text-primary-500">Description</div>
                                        <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">{detailsData.description}</p>
                                    </div>

                                    {detailsData.newValues && Object.keys(detailsData.newValues).length > 0 && (
                                        <div>
                                            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Change History</div>
                                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
                                                    <thead className="bg-slate-50 dark:bg-slate-950">
                                                        <tr>
                                                            <th className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Field</th>
                                                            <th className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Previous Value</th>
                                                            <th className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">New Value</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                                        {Object.entries(detailsData.newValues).map(([field, newValue]) => {
                                                            const oldValue = detailsData.oldValues?.[field] ?? "—";
                                                            const changed = oldValue !== newValue;
                                                            return (
                                                                <tr key={field} className={changed ? "bg-amber-50/60 dark:bg-amber-500/10 border-l-2 border-amber-400" : ""}>
                                                                    <td className="px-4 py-2 font-medium text-slate-700 dark:text-slate-300">{formatFieldLabel(field)}</td>
                                                                    <td className="px-4 py-2 text-rose-600 dark:text-rose-400">{oldValue}</td>
                                                                    <td className="px-4 py-2 text-emerald-600 dark:text-emerald-400">{newValue}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 dark:text-slate-500">
                                        {detailsData.ipAddress && <div>IP Address: {detailsData.ipAddress}</div>}
                                        {detailsData.entityType && <div>Entity: {detailsData.entityType}</div>}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActivityLogs;
