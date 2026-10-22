import React, { useEffect, useState } from "react";
import profileService from "../../services/profileService";
import { Button, FormField, Input, Modal } from "../ui";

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
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Change Password"
            size="sm"
            footer={
                success ? (
                    <Button variant="primary" onClick={onClose}>
                        Done
                    </Button>
                ) : (
                    <>
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit} isLoading={saving}>
                            Change Password
                        </Button>
                    </>
                )
            }
        >
            {success ? (
                <p className="text-sm text-slate-700 dark:text-slate-300">
                    Your password has been changed successfully. You've been logged out of your other sessions/devices.
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">

                    <FormField label="Current Password" required error={errors.currentPassword}>
                        <Input
                            type="password"
                            name="currentPassword"
                            value={formData.currentPassword}
                            onChange={handleChange}
                            error={!!errors.currentPassword}
                        />
                    </FormField>

                    <FormField label="New Password" required error={errors.newPassword}>
                        <Input
                            type="password"
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleChange}
                            error={!!errors.newPassword}
                        />
                    </FormField>

                    <FormField label="Confirm New Password" required error={errors.confirmPassword}>
                        <Input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            error={!!errors.confirmPassword}
                        />
                    </FormField>

                    {submitError && (
                        <p className="text-rose-500 text-sm">{submitError}</p>
                    )}
                </form>
            )}
        </Modal>
    );
};

export default ChangePasswordModal;
