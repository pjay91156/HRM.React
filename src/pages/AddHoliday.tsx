import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, UploadCloud, ImageIcon } from "lucide-react";
import holidayService from "../services/holidayService";
import { type HolidayFormData } from "../models/Holiday";
import { getMediaUrl } from "../utils/media";
import { PageHeader, IconButton, Card, FormField, Input, DatePicker, Textarea, Button } from "../components/ui";

const EMPTY_FORM: HolidayFormData = {
    name: "",
    holidayDate: "",
    description: "",
    isActive: true,
    image: null
};

const AddHoliday: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditMode = Boolean(id);

    const [form, setForm] = useState<HolidayFormData>(EMPTY_FORM);
    const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
    const [previewSrc, setPreviewSrc] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(isEditMode);

    useEffect(() => {
        if (!id) return;

        holidayService
            .getHolidayById(id)
            .then((response) => {
                const holiday = response.data;
                if (!holiday) return;

                setForm({
                    name: holiday.name,
                    holidayDate: holiday.holidayDate.slice(0, 10),
                    description: holiday.description ?? "",
                    isActive: holiday.isActive,
                    image: null
                });
                setExistingImageUrl(holiday.imageUrl ?? null);
            })
            .catch((err) => console.error("Error loading holiday:", err))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        if (form.image) {
            const objectUrl = URL.createObjectURL(form.image);
            setPreviewSrc(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }

        setPreviewSrc(getMediaUrl(existingImageUrl));
    }, [form.image, existingImageUrl]);

    const handleFile = (file?: File | null) => {
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG, and WEBP images are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image must be 2 MB or smaller.");
            return;
        }

        setError("");
        setForm((prev) => ({ ...prev, image: file }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!form.name.trim()) {
            setError("Holiday name is required.");
            return;
        }

        if (!form.holidayDate) {
            setError("Holiday date is required.");
            return;
        }

        try {
            setSaving(true);

            const response = isEditMode && id
                ? await holidayService.updateHoliday(id, form)
                : await holidayService.createHoliday(form);

            if (response?.success === false) {
                setError(response.message || "Unable to save holiday.");
                return;
            }

            navigate("/holiday-management/holidays");
        } catch (err: any) {
            console.error(err);
            setError(err?.response?.data?.message || "Unable to save holiday.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="py-16 text-center text-sm text-slate-400">Loading holiday...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <Link to="/holiday-management/calendar" className="hover:text-primary-600">Holiday Management</Link>
                    <ChevronRight size={13} />
                    <Link to="/holiday-management/holidays" className="hover:text-primary-600">Holidays</Link>
                    <ChevronRight size={13} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{isEditMode ? "Edit Holiday" : "Add Holiday"}</span>
                </div>

                <PageHeader
                    title={
                        <div className="flex items-center gap-3">
                            <IconButton label="Back to holidays" onClick={() => navigate("/holiday-management/holidays")}>
                                <ArrowLeft size={16} />
                            </IconButton>
                            {isEditMode ? "Edit Holiday" : "Add Holiday"}
                        </div>
                    }
                />
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 h-fit" bodyClassName="space-y-5">
                    <FormField label="Holiday Name" required>
                        <Input
                            value={form.name}
                            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g. Diwali"
                        />
                    </FormField>

                    <FormField label="Holiday Date" required>
                        <DatePicker
                            value={form.holidayDate}
                            onChange={(value) => setForm((prev) => ({ ...prev, holidayDate: value }))}
                        />
                    </FormField>

                    <FormField label="Description">
                        <Textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="e.g. Festival of Lights"
                        />
                    </FormField>

                    <FormField label="Holiday Image">
                        <div
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                handleFile(e.dataTransfer.files?.[0]);
                            }}
                            className={`flex items-center gap-4 rounded-xl border-2 border-dashed p-5 transition-colors ${isDragging ? "border-primary-500 bg-primary-50 dark:bg-primary-500/5" : "border-slate-300 dark:border-slate-700"
                                }`}
                        >
                            <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                                {previewSrc ? (
                                    <img src={previewSrc} alt="Holiday" className="w-full h-full object-cover" />
                                ) : (
                                    <ImageIcon size={24} className="text-slate-400" />
                                )}
                            </div>
                            <label className="flex-1 cursor-pointer text-center">
                                <div className="flex flex-col items-center gap-1 text-slate-500 dark:text-slate-400">
                                    <UploadCloud size={20} className="text-primary-600" />
                                    <span className="text-sm font-medium text-primary-600">Drag & drop image here or click to browse</span>
                                    <span className="text-xs">JPG, PNG or WEBP (Max. 2MB)</span>
                                </div>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    className="hidden"
                                    onChange={(e) => handleFile(e.target.files?.[0])}
                                />
                            </label>
                        </div>
                    </FormField>

                    <div className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-3">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Active</span>
                        <button
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.isActive ? "bg-primary-600" : "bg-slate-300 dark:bg-slate-700"
                                }`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.isActive ? "translate-x-6" : "translate-x-1"
                                }`} />
                        </button>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-400">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => navigate("/holiday-management/holidays")}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" isLoading={saving}>
                            Save Holiday
                        </Button>
                    </div>
                </Card>

                <Card title="Preview" padding="none" className="h-fit">
                    <div className="rounded-b-xl overflow-hidden">
                        <div className="w-full h-40 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            {previewSrc ? (
                                <img src={previewSrc} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <ImageIcon size={32} className="text-slate-400" />
                            )}
                        </div>
                        <div className="p-4 space-y-2">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{form.name || "Holiday Name"}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {form.holidayDate
                                    ? new Date(form.holidayDate).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })
                                    : "Select a date"}
                            </p>
                        </div>
                    </div>
                </Card>
            </form>
        </div>
    );
};

export default AddHoliday;
