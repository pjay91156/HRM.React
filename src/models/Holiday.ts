export interface HolidayFormData {
    name: string;
    holidayDate: string;
    description?: string;
    isActive: boolean;
    image?: File | null;
}

export interface HolidayResponse {
    id: string;
    name: string;
    holidayDate: string;
    holidayType: number;
    holidayTypeName: string;
    location: string;
    description?: string | null;
    imageUrl?: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt?: string | null;
}

export interface HolidayDashboardSummary {
    totalHolidays: number;
    publicHolidayCount: number;
    optionalHolidayCount: number;
    companyHolidayCount: number;
    upcomingHolidays: HolidayResponse[];
}

export interface HolidayFilters {
    year?: number;
    search?: string;
}
