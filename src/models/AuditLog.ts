export type AuditModule =
    | "Employee"
    | "Leave"
    | "Attendance"
    | "Performance"
    | "MeetingRoom"
    | "Department"
    | "Designation"
    | "UserManagement"
    | "RolePermission"
    | "System";

export type AuditAction =
    | "Created"
    | "Updated"
    | "Deleted"
    | "Approved"
    | "Rejected"
    | "Cancelled"
    | "Activated"
    | "Deactivated"
    | "Submitted"
    | "Assigned";

export interface AuditLogListItem {
    id: string;
    createdAt: string;
    userId: string;
    userName: string;
    action: string;
    module: string;
    targetUserId?: string | null;
    targetUserName?: string | null;
    description: string;
    status?: string | null;
}

export interface AuditLogDetail extends AuditLogListItem {
    entityType: string;
    entityId?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
    oldValues?: Record<string, string> | null;
    newValues?: Record<string, string> | null;
}

export interface AuditLogPagedResponse {
    totalRecords: number;
    records: AuditLogListItem[];
}

export interface AuditLogSummary {
    totalActivities: number;
    todayActivities: number;
    employeeChanges: number;
    leaveActivities: number;
}

export interface AuditLogFilter {
    fromDate?: string;
    toDate?: string;
    performedByEmployeeId?: string;
    targetUserId?: string;
    module?: string;
    action?: string;
    search?: string;
    pageNumber: number;
    pageLength: number;
}

export const AUDIT_MODULES: AuditModule[] = [
    "Employee",
    "Leave",
    "Attendance",
    "Performance",
    "MeetingRoom",
    "Department",
    "Designation",
    "UserManagement",
    "RolePermission",
    "System",
];

export const AUDIT_ACTIONS: AuditAction[] = [
    "Created",
    "Updated",
    "Deleted",
    "Approved",
    "Rejected",
    "Cancelled",
    "Activated",
    "Deactivated",
    "Submitted",
    "Assigned",
];
