import api from "./api";
import { type HolidayFilters, type HolidayFormData } from "../models/Holiday";

const buildFormData = (data: HolidayFormData, id?: string) => {
    const formData = new FormData();

    if (id) formData.append("Id", id);
    formData.append("Name", data.name);
    formData.append("HolidayDate", data.holidayDate);
    formData.append("Description", data.description ?? "");
    formData.append("IsActive", String(data.isActive));

    if (data.image) {
        formData.append("Image", data.image);
    }

    return formData;
};

const getHolidays = async (filters: HolidayFilters = {}) => {
    const response = await api.get("/Holiday", { params: filters });
    return response.data;
};

const getHolidayById = async (id: string) => {
    const response = await api.get(`/Holiday/${id}`);
    return response.data;
};

const createHoliday = async (data: HolidayFormData) => {
    const response = await api.post("/Holiday", buildFormData(data), {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

const updateHoliday = async (id: string, data: HolidayFormData) => {
    const response = await api.put("/Holiday", buildFormData(data, id), {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

const deleteHoliday = async (id: string) => {
    const response = await api.delete(`/Holiday/${id}`);
    return response.data;
};

const getDashboardSummary = async (year?: number) => {
    const response = await api.get("/Holiday/dashboard-summary", { params: { year } });
    return response.data;
};

export default {
    getHolidays,
    getHolidayById,
    createHoliday,
    updateHoliday,
    deleteHoliday,
    getDashboardSummary
};
