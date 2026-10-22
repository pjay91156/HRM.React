import api from "./api";
import { type CourseModuleFormData } from "../models/CourseModule";

type UploadProgressHandler = (percent: number) => void;

const modulesUrl = (courseId: string) => `course/${courseId}/modules`;

const buildFormData = (data: CourseModuleFormData) => {
    const formData = new FormData();
    formData.append("title", data.title);
    if (data.description) {
        formData.append("description", data.description);
    }
    if (data.content) {
        formData.append("content", data.content);
    }
    if (data.video) {
        formData.append("video", data.video);
    }
    return formData;
};

const uploadConfig = (onUploadProgress?: UploadProgressHandler) => ({
    headers: { "Content-Type": undefined },
    onUploadProgress: (event: { loaded: number; total?: number }) => {
        if (onUploadProgress && event.total) {
            onUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
    }
});

const getModules = async (courseId: string) => {
    const response = await api.get(modulesUrl(courseId));
    return response.data;
};

const getModuleById = async (courseId: string, id: string) => {
    const response = await api.get(`${modulesUrl(courseId)}/${id}`);
    return response.data;
};

const addModule = async (courseId: string, data: CourseModuleFormData, onUploadProgress?: UploadProgressHandler) => {
    const response = await api.post(modulesUrl(courseId), buildFormData(data), uploadConfig(onUploadProgress));
    return response.data;
};

const updateModule = async (
    courseId: string,
    id: string,
    data: CourseModuleFormData,
    onUploadProgress?: UploadProgressHandler
) => {
    const formData = buildFormData(data);
    formData.append("removeVideo", String(!!data.removeVideo));

    const response = await api.put(`${modulesUrl(courseId)}/${id}`, formData, uploadConfig(onUploadProgress));
    return response.data;
};

const setModuleActive = async (courseId: string, id: string, isActive: boolean) => {
    const response = await api.put(`${modulesUrl(courseId)}/${id}/active`, { isActive });
    return response.data;
};

// moduleIds must list every module of the course in the wanted display order.
const reorderModules = async (courseId: string, moduleIds: string[]) => {
    const response = await api.put(`${modulesUrl(courseId)}/reorder`, { moduleIds }, { skipSuccessToast: true });
    return response.data;
};

const uploadModuleVideo = async (courseId: string, id: string, video: File, onUploadProgress?: UploadProgressHandler) => {
    const formData = new FormData();
    formData.append("video", video);

    const response = await api.post(`${modulesUrl(courseId)}/${id}/video`, formData, uploadConfig(onUploadProgress));
    return response.data;
};

const removeModuleVideo = async (courseId: string, id: string) => {
    const response = await api.delete(`${modulesUrl(courseId)}/${id}/video`);
    return response.data;
};

// A video player cannot send the auth header, so playback uses a short-lived link issued to the signed-in user.
const getModuleVideoUrl = async (courseId: string, id: string): Promise<string> => {
    const response = await api.get(`${modulesUrl(courseId)}/${id}/video-token`);
    const baseUrl = (import.meta.env.VITE_API_BASE_URL as string).replace(/\/$/, "");
    return `${baseUrl}/${modulesUrl(courseId)}/${id}/video?token=${encodeURIComponent(response.data.data)}`;
};

const courseModuleService = {
    getModules,
    getModuleById,
    addModule,
    updateModule,
    setModuleActive,
    reorderModules,
    uploadModuleVideo,
    removeModuleVideo,
    getModuleVideoUrl
};

export default courseModuleService;
