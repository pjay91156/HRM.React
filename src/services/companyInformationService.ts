import api from "./api";
import { type CompanyInformation } from "../models/CompanyInformation";

const getCompanyInformation = async () => {
    const response = await api.get("/Company/me");
    return response.data;
};

const updateCompanyInformation = async (data: Omit<CompanyInformation, "logo" | "logoUrl">) => {
    const response = await api.put("/Company/me", data);
    return response.data;
};

const uploadCompanyLogo = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/Company/me/logo", formData, {
        headers: { "Content-Type": undefined }
    });
    return response.data;
};

const companyInformationService = {
    getCompanyInformation,
    updateCompanyInformation,
    uploadCompanyLogo
};

export default companyInformationService;
