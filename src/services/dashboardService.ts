import api from "./api";
import { type DashboardResponse, type HeadcountChart, type TodayAttendance, type PendingApprovals } from "../models/Dashboard";


export const getDashboard = async (): Promise<DashboardResponse> => {
    const response = await api.get("dashboard/dashboarddetails"); 
    return response.data.data;
};
export const getHeadcountTrend = async (): Promise<HeadcountChart[]> => {
    const response = await api.get("dashboard/headcount-trend");
    return response.data;
};
export const getDepartmentChart = async () => {
    const response = await api.get(
        "dashboard/department-chart"
    );

    return response.data;
};
export const getTodayAttendance = async (): Promise<TodayAttendance> => {
    const response = await api.get("dashboard/today-attendance");
    return response.data.data;
};
export const getPendingApprovals = async (): Promise<PendingApprovals> => {
    const response = await api.get("dashboard/pending-approvals");
    return response.data.data;
};

