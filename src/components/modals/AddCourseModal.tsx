import React, { useEffect, useRef, useState } from 'react';
import { useForm } from "react-hook-form";
import { type Course, type CourseFormData, COURSE_STATUS_OPTIONS } from "../../models/Course";
import CourseThumbnail from "../common/CourseThumbnail";
import { Button, FormField, Input, Modal, Select, Textarea } from "../ui";

type CourseFieldsData = Pick<CourseFormData, "name" | "description" | "status">;

const emptyFormValues: CourseFieldsData = {
    name: "",
    description: "",
    status: "Draft"
};

const ACCEPTED_THUMBNAIL_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_THUMBNAIL_SIZE = 2 * 1024 * 1024;
const PREVIEW_CLASSES = "h-36 w-full rounded-lg";

interface AddCourseModalProps {
    onClose: () => void;
    onSubmit: (data: CourseFormData) => Promise<void>;
    loading?: boolean;
    editingCourse?: Course | null;
}

// Mounted by the page only while open, so every open starts from a clean form.
const AddCourseModal: React.FC<AddCourseModalProps> = ({
    onClose,
    onSubmit: onSubmitCourse,
    loading = false,
    editingCourse = null
}) => {
    const isEditMode = !!editingCourse;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const [removeThumbnail, setRemoveThumbnail] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<CourseFieldsData>({
        defaultValues: editingCourse
            ? {
                name: editingCourse.name,
                description: editingCourse.description,
                status: editingCourse.status
            }
            : emptyFormValues
    });

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    // A new course cannot start out archived.
    const statusOptions = isEditMode
        ? COURSE_STATUS_OPTIONS
        : COURSE_STATUS_OPTIONS.filter((status) => status !== "Archived");

    const showExistingThumbnail = isEditMode && !!editingCourse?.thumbnail && !removeThumbnail && !selectedFile;

    const clearSelectedFile = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;

        if (!file) {
            setFileError(null);
            clearSelectedFile();
            return;
        }

        if (!ACCEPTED_THUMBNAIL_TYPES.includes(file.type)) {
            setFileError("Only JPG, PNG, and WEBP thumbnails are allowed.");
            clearSelectedFile();
            return;
        }

        if (file.size > MAX_THUMBNAIL_SIZE) {
            setFileError("Thumbnail must be 2 MB or smaller.");
            clearSelectedFile();
            return;
        }

        setFileError(null);
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleRemoveThumbnail = () => {
        setFileError(null);
        if (selectedFile) {
            clearSelectedFile();
        } else {
            setRemoveThumbnail(true);
        }
    };

    const onSubmit = async (data: CourseFieldsData) => {
        await onSubmitCourse({
            name: data.name.trim(),
            description: data.description.trim(),
            status: data.status,
            thumbnail: selectedFile,
            removeThumbnail: removeThumbnail && !selectedFile
        });
    };

    return (
        <Modal
            isOpen
            onClose={onClose}
            title={isEditMode ? "Edit Course" : "Add Course"}
            size="md"
            closeOnOverlayClick={!loading}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={loading}>
                        {isEditMode ? "Update Course" : "Add Course"}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Name */}
                <FormField label="Course Name" required error={errors.name?.message}>
                    <Input
                        {...register("name", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Course name is required and cannot contain only spaces.";
                                if (trimmed.length > 200) return "Course name cannot exceed 200 characters.";
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. Workplace Safety Essentials"
                        error={!!errors.name}
                        disabled={loading}
                    />
                </FormField>

                {/* Description */}
                <FormField label="Description" required error={errors.description?.message}>
                    <Textarea
                        rows={4}
                        {...register("description", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Description is required and cannot contain only spaces.";
                                if (trimmed.length > 2000) return "Description cannot exceed 2000 characters.";
                                return true;
                            }
                        })}
                        placeholder="What will employees learn in this course?"
                        error={!!errors.description}
                        disabled={loading}
                    />
                </FormField>

                {/* Status */}
                <FormField label="Status" required error={errors.status?.message}>
                    <Select
                        {...register("status", { required: "Please select a course status." })}
                        error={!!errors.status}
                        disabled={loading}
                    >
                        {statusOptions.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </Select>
                </FormField>

                {/* Thumbnail */}
                <FormField
                    label="Thumbnail"
                    error={fileError ?? undefined}
                    hint="JPG, PNG or WEBP, up to 2 MB."
                >
                    <Input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={handleFileChange}
                        disabled={loading}
                        className="pl-3.5 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-primary-500/10 file:text-primary-600 file:text-sm file:font-medium"
                    />
                </FormField>

                {(previewUrl || showExistingThumbnail) && (
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                        {previewUrl ? (
                            <img src={previewUrl} alt="Thumbnail preview" className={`${PREVIEW_CLASSES} object-cover`} />
                        ) : (
                            <CourseThumbnail
                                courseId={editingCourse!.id}
                                thumbnail={editingCourse!.thumbnail}
                                alt={editingCourse!.name}
                                className={PREVIEW_CLASSES}
                                iconSize={24}
                            />
                        )}
                        <div className="flex justify-end">
                            <Button variant="ghost" size="sm" onClick={handleRemoveThumbnail} disabled={loading}>
                                Remove thumbnail
                            </Button>
                        </div>
                    </div>
                )}
            </form>
        </Modal>
    );
};

export default AddCourseModal;
