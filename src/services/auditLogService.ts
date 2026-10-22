import api from "./api";
import type { AuditLogDetail, AuditLogFilter, AuditLogPagedResponse, AuditLogSummary } from "../models/AuditLog";

export const getAuditLogs = async (filter: AuditLogFilter): Promise<AuditLogPagedResponse> => {
    const response = await api.get("/AuditLog", { params: filter });
    return response.data?.data ?? { totalRecords: 0, records: [] };
};

export const getAuditLogSummary = async (): Promise<AuditLogSummary> => {
    const response = await api.get("/AuditLog/summary");
    return response.data?.data ?? { totalActivities: 0, todayActivities: 0, employeeChanges: 0, leaveActivities: 0 };
};

export const getAuditLogById = async (id: string): Promise<AuditLogDetail | null> => {
    const response = await api.get(`/AuditLog/${id}`);
    return response.data?.data ?? null;
};
