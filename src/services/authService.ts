import type { RegisterRequest } from "../models/RegisterModel";
import type { LoginRequest } from "../models/LoginModel";
import api from "./api";

export const register = async (data: RegisterRequest) => {
  const response = await api.post(
    "/auth/register",
    data
  );

  return response.data;
};


export const login = async (data: LoginRequest) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/auth/logout", {}, { skipSuccessToast: true });
  return response.data;
};

export const verifyTwoFactor = async (loginToken: string, code: string) => {
  const response = await api.post("/auth/verify-2fa", { loginToken, code });
  return response.data;
};

export const resendTwoFactorCode = async (loginToken: string) => {
  const response = await api.post("/auth/resend-2fa", { loginToken });
  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async (token: string, newPassword: string) => {
  const response = await api.post("/auth/reset-password", { token, newPassword });
  return response.data;
};