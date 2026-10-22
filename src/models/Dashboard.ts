
export interface DashboardResponse {
    totalEmployees: number;
    totalDepartments: number;
    totalDesignations: number;
    growthRate: number;
}
export interface HeadcountChart {
    name: string;
    headcount: number;
}
export interface TodayAttendance {
    presentCount: number;
    absentCount: number;
    onLeaveCount: number;
    totalEmployees: number;
    attendanceRate: number;
}
export interface PendingApprovals {
    pendingLeaveRequests: number;
    pendingRegularizations: number;
}