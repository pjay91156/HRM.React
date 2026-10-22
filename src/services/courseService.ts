import api from "./api";
import { type CourseFormData } from "../models/Course";

const buildFormData = (data: CourseFormData) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("status", data.status);
    if (data.thumbnail) {
        formData.append("thumbnail", data.thumbnail);
    }
    return formData;
};

const getCourses = async () => {
    const response = await api.get("course");
    return response.data;
};

const getCourseById = async (id: string) => {
    const response = await api.get(`course/${id}`);
    return response.data;
};

const addCourse = async (data: CourseFormData) => {
    const response = await api.post("course", buildFormData(data), {
        headers: { "Content-Type": undefined }
    });
    return response.data;
};

const updateCourse = async (id: string, data: CourseFormData) => {
    const formData = buildFormData(data);
    formData.append("id", id);
    formData.append("removeThumbnail", String(!!data.removeThumbnail));

    const response = await api.put("course", formData, {
        headers: { "Content-Type": undefined }
    });
    return response.data;
};

const setCourseActive = async (id: string, isActive: boolean) => {
    const response = await api.put(`course/${id}/active`, { isActive });
    return response.data;
};

// Thumbnails are private to the company, so they are fetched with the auth token instead of a public URL.
const getCourseThumbnail = async (id: string): Promise<Blob> => {
    const response = await api.get(`course/${id}/thumbnail`, {
        responseType: "blob"
    });
    return response.data;
};

const courseService = {
    getCourses,
    getCourseById,
    addCourse,
    updateCourse,
    setCourseActive,
    getCourseThumbnail
};

export default courseService;
