import React, { useEffect, useState } from "react";
import profileService from "../../services/profileService";
import Loader from "../common/Loader";

interface ChangePasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [submitError, setSubmitError] = useState("");
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData(emptyForm);
            setErrors({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setSubmitError("");
            setSuccess(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setSubmitError("");
    };

    const validate = () => {
        const newErrors = { currentPassword: "", newPassword: "", confirmPassword: "" };
        let isValid = true;

        if (!formData.currentPassword) {
            newErrors.currentPassword = "Current password is required";
            isValid = false;
        }

        if (!formData.newPassword) {
            newErrors.newPassword = "New password is required";
            isValid = false;
        } else if (formData.newPassword.length < 6) {
            newErrors.newPassword = "Password must be at least 6 characters";
            isValid = false;
        }

        if (formData.confirmPassword !== formData.newPassword) {
            newErrors.confirmPassword = "Passwords do not match";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        setSaving(true);
        setSubmitError("");

        try {
            const response = await profileService.changePassword(
                formData.currentPassword,
                formData.newPassword
            );

            if (response.success) {
                setSuccess(true);
            } else {
                setSubmitError(response.message || "Unable to change password.");
            }
        } catch (error: any) {
            console.error(error);
            setSubmitError(error?.response?.data?.message || "Unable to change password.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="relative w-full max-w-md rounded-xl bg-white dark:bg-slate-900 shadow-xl">

                <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-100 dark:border-slate-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Change Password</h2>
                    <button type="button" onClick={onClose} className="text-gray-400 dark:text-slate-500 hover:text-gray-600">✕</button>
                </div>

                {success ? (
                    <div className="p-6 space-y-5">
                        <p className="text-sm text-gray-700 dark:text-slate-300">
                            Your password has been changed successfully. You've been logged out of your other sessions/devices.
                        </p>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg bg-[#6C63FF] hover:bg-[#5B52F5] px-5 py-2.5 text-sm font-medium text-white"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-4">

                            <div>
                                <label className="block text-sm font-semibold mb-1">
                                    Current Password <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={formData.currentPassword}
                                    onChange={handleChange}
                                    className={`w-full rounded-lg border px-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-950 ${errors.currentPassword ? "border-red-500" : "border-gray-200 dark:border-slate-700"}`}
                                />
                                {errors.currentPassword && <p className="text-red-500 text-sm mt-1">{errors.currentPassword}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-1">
                                    New Password <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    className={`w-full rounded-lg border px-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-950 ${errors.newPassword ? "border-red-500" : "border-gray-200 dark:border-slate-700"}`}
                                />
                                {errors.newPassword && <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-1">
                                    Confirm New Password <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={`w-full rounded-lg border px-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-950 ${errors.confirmPassword ? "border-red-500" : "border-gray-200 dark:border-slate-700"}`}
                                />
                                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
                            </div>

                            {submitError && (
                                <p className="text-red-500 text-sm">{submitError}</p>
                            )}
                        </div>

                        <div className="flex justify-end space-x-3 p-6 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-xl">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg border border-gray-300 dark:border-slate-600 px-5 py-2.5 text-sm font-medium bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-[#6C63FF] hover:bg-[#5B52F5] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                            >
                                {saving ? <Loader size="sm" /> : "Change Password"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ChangePasswordModal;
