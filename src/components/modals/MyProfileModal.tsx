import React, { useEffect, useRef, useState } from "react";
import { Mail, Briefcase, Building2, CalendarDays, User as UserIcon, Users, Camera, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import profileService from "../../services/profileService";
import { type MyProfile } from "../../models/Profile";
import { getMediaUrl } from "../../utils/media";
import Loader from "../common/Loader";
import { Button, FormField, Input, Modal } from "../ui";

interface MyProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpdated: (profile: MyProfile) => void;
}

const MyProfileModal: React.FC<MyProfileModalProps> = ({ isOpen, onClose, onUpdated }) => {
    const [profile, setProfile] = useState<MyProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingPicture, setUploadingPicture] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [formData, setFormData] = useState({ firstName: "", lastName: "", phoneNumber: "" });
    const [errors, setErrors] = useState({ firstName: "", lastName: "", phoneNumber: "" });
    const [togglingTwoFactor, setTogglingTwoFactor] = useState(false);
    const [twoFactorError, setTwoFactorError] = useState("");

    useEffect(() => {
        if (isOpen) {
            loadProfile();
        }
    }, [isOpen]);

    const loadProfile = async () => {
        setLoading(true);
        try {
            const response = await profileService.getMyProfile();
            if (response.success) {
                const data: MyProfile = response.data;
                setProfile(data);
                setFormData({
                    firstName: data.firstName,
                    lastName: data.lastName,
                    phoneNumber: data.phoneNumber ?? ""
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handlePictureSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG, and WEBP images are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image must be 2 MB or smaller.");
            return;
        }

        setUploadingPicture(true);
        try {
            const response = await profileService.updateMyProfilePicture(file);
            if (response.success) {
                setProfile(response.data);
                onUpdated(response.data);
            }
        } finally {
            setUploadingPicture(false);
        }
    };

    const handleToggleTwoFactor = async () => {
        if (!profile || profile.twoFactorMandatory) return;

        setTwoFactorError("");
        setTogglingTwoFactor(true);
        try {
            const response = await profileService.updateTwoFactorPreference(!profile.twoFactorEnabled);
            if (response.success) {
                setProfile(response.data);
                onUpdated(response.data);
            } else {
                setTwoFactorError(response.message || "Unable to update two-step verification.");
            }
        } catch (error: any) {
            console.error(error);
            setTwoFactorError(error?.response?.data?.message || "Unable to update two-step verification.");
        } finally {
            setTogglingTwoFactor(false);
        }
    };

    const validate = () => {
        const newErrors = { firstName: "", lastName: "", phoneNumber: "" };
        let isValid = true;

        if (!formData.firstName.trim()) {
            newErrors.firstName = "First Name is required";
            isValid = false;
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = "Last Name is required";
            isValid = false;
        }

        if (formData.phoneNumber && !/^[0-9]{10}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = "Phone must contain 10 digits";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setSaving(true);
        try {
            const response = await profileService.updateMyProfile(formData);
            if (response.success) {
                onUpdated(response.data);
                onClose();
            }
        } finally {
            setSaving(false);
        }
    };

    const initials = profile
        ? `${profile.firstName?.[0] ?? ""}${profile.lastName?.[0] ?? ""}`.toUpperCase()
        : "";

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="My Profile"
            size="lg"
            footer={
                !loading && profile ? (
                    <>
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit} isLoading={saving}>
                            Save Changes
                        </Button>
                    </>
                ) : undefined
            }
        >
            {loading ? (
                <div className="py-16">
                    <Loader />
                </div>
            ) : !profile ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                    Unable to load profile.
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Avatar + read-only summary */}
                    <div className="flex items-center gap-4 pb-2">
                        <div className="relative shrink-0">
                            {getMediaUrl(profile.profilePictureUrl) ? (
                                <img
                                    src={getMediaUrl(profile.profilePictureUrl)!}
                                    alt={`${profile.firstName} ${profile.lastName}`}
                                    className="w-14 h-14 rounded-full object-cover shadow-sm"
                                />
                            ) : (
                                <div className="w-14 h-14 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                                    {initials}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingPicture}
                                title="Change photo"
                                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center shadow-sm border-2 border-white dark:border-slate-900 disabled:opacity-60"
                            >
                                {uploadingPicture ? <Loader size="sm" /> : <Camera size={12} />}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={handlePictureSelected}
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {profile.firstName} {profile.lastName}
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{profile.designationName}</p>
                        </div>
                    </div>

                    {/* Editable fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="First Name" required error={errors.firstName}>
                            <Input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                error={!!errors.firstName}
                            />
                        </FormField>

                        <FormField label="Last Name" required error={errors.lastName}>
                            <Input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                error={!!errors.lastName}
                            />
                        </FormField>
                    </div>

                    <FormField label="Phone" error={errors.phoneNumber}>
                        <Input
                            type="tel"
                            name="phoneNumber"
                            placeholder="9876543210"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            error={!!errors.phoneNumber}
                        />
                    </FormField>

                    {/* Read-only details */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 pt-3">
                            Managed by HR
                        </p>

                        <div className="flex items-center gap-3 text-sm">
                            <Mail size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="text-slate-700 dark:text-slate-300">{profile.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <UserIcon size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="text-slate-700 dark:text-slate-300">{profile.employeeCode}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <Building2 size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="text-slate-700 dark:text-slate-300">{profile.departmentName}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <Briefcase size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="text-slate-700 dark:text-slate-300">{profile.designationName}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <CalendarDays size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="text-slate-700 dark:text-slate-300">
                                Joined {new Date(profile.joiningDate).toLocaleDateString()}
                            </span>
                        </div>
                        {profile.managerName && (
                            <div className="flex items-center gap-3 text-sm">
                                <Users size={16} className="text-slate-400 dark:text-slate-500 shrink-0" />
                                <span className="text-slate-700 dark:text-slate-300">Reports to {profile.managerName}</span>
                            </div>
                        )}
                    </div>

                    {/* Security */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 pt-3">
                            Security
                        </p>

                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <ShieldCheck size={16} className="text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm text-slate-700 dark:text-slate-300">Two-Step Verification</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500">
                                        {profile.twoFactorMandatory
                                            ? "Required by your company for all employees."
                                            : "Get a code emailed to you each time you log in."}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleToggleTwoFactor}
                                disabled={togglingTwoFactor || profile.twoFactorMandatory}
                                title={profile.twoFactorMandatory ? "Required by your company" : undefined}
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${(profile.twoFactorEnabled || profile.twoFactorMandatory) ? "bg-primary-600" : "bg-slate-300 dark:bg-slate-700"
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${(profile.twoFactorEnabled || profile.twoFactorMandatory) ? "translate-x-6" : "translate-x-1"
                                        }`}
                                />
                            </button>
                        </div>
                        {twoFactorError && (
                            <p className="text-rose-500 text-xs">{twoFactorError}</p>
                        )}
                    </div>
                </form>
            )}
        </Modal>
    );
};

export default MyProfileModal;
