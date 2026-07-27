import api from "./api";
import { type UpdateMyProfileRequest } from "../models/Profile";

const getMyProfile = async () => {
    const response = await api.get("/Profile/me");
    return response.data;
};

const updateMyProfile = async (data: UpdateMyProfileRequest) => {
    const response = await api.put("/Profile/me", data);
    return response.data;
};

const updateMyProfilePicture = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/Profile/me/picture", formData, {
        headers: { "Content-Type": undefined }
    });
    return response.data;
};

const changePassword = async (currentPassword: string, newPassword: string) => {
    const response = await api.put("/Profile/me/change-password", {
        currentPassword,
        newPassword
    });
    return response.data;
};

const updateTwoFactorPreference = async (enabled: boolean) => {
    const response = await api.put("/Profile/me/two-factor", { enabled });
    return response.data;
};

export default {
    getMyProfile,
    updateMyProfile,
    updateMyProfilePicture,
    changePassword,
    updateTwoFactorPreference
};
