import React, { useRef, useState } from 'react';
import { useForm } from "react-hook-form";
import { Video } from "lucide-react";
import { type CourseModule, type CourseModuleFormData } from "../../models/CourseModule";
import { Button, FormField, Input, Modal, Textarea } from "../ui";

type CourseModuleFieldsData = Required<Pick<CourseModuleFormData, "title" | "description" | "content">>;

const emptyFormValues: CourseModuleFieldsData = {
    title: "",
    description: "",
    content: ""
};

const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm"];
// Keep in sync with FileStorage:MaxVideoSizeMb in the API's appsettings.json.
const MAX_VIDEO_SIZE_MB = 500;

const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

interface AddCourseModuleModalProps {
    onClose: () => void;
    onSubmit: (data: CourseModuleFormData) => Promise<void>;
    loading?: boolean;
    // 0-100 while a video is being uploaded, otherwise null
    uploadProgress?: number | null;
    editingModule?: CourseModule | null;
}

// Mounted by the page only while open, so every open starts from a clean form.
const AddCourseModuleModal: React.FC<AddCourseModuleModalProps> = ({
    onClose,
    onSubmit: onSubmitModule,
    loading = false,
    uploadProgress = null,
    editingModule = null
}) => {
    const isEditMode = !!editingModule;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const [removeVideo, setRemoveVideo] = useState(false);
    const [contentError, setContentError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<CourseModuleFieldsData>({
        defaultValues: editingModule
            ? {
                title: editingModule.title,
                description: editingModule.description ?? "",
                content: editingModule.content ?? ""
            }
            : emptyFormValues
    });

    const keepsExistingVideo = isEditMode && !!editingModule?.hasVideo && !removeVideo;
    const showUploadProgress = loading && !!selectedFile && uploadProgress !== null;

    const clearSelectedFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setContentError(null);

        if (!file) {
            setFileError(null);
            clearSelectedFile();
            return;
        }

        if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
            setFileError("Only MP4 and WEBM videos are allowed.");
            clearSelectedFile();
            return;
        }

        if (file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
            setFileError(`Video must be ${MAX_VIDEO_SIZE_MB} MB or smaller.`);
            clearSelectedFile();
            return;
        }

        setFileError(null);
        setSelectedFile(file);
    };

    const onSubmit = async (data: CourseModuleFieldsData) => {
        const content = data.content.trim();
        const hasVideo = !!selectedFile || keepsExistingVideo;

        // An active module must keep at least one kind of learning content.
        if (editingModule?.isActive && !content && !hasVideo) {
            setContentError("An active module needs text content or a video. Add one of them or deactivate the module first.");
            return;
        }

        setContentError(null);

        await onSubmitModule({
            title: data.title.trim(),
            description: data.description.trim() || undefined,
            content: content || undefined,
            video: selectedFile,
            removeVideo: removeVideo && !selectedFile
        });
    };

    return (
        <Modal
            isOpen
            onClose={onClose}
            title={isEditMode ? "Edit Module" : "Add Module"}
            size="lg"
            closeOnOverlayClick={!loading}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={loading}>
                        {isEditMode ? "Update Module" : "Add Module"}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Title */}
                <FormField label="Module Title" required error={errors.title?.message}>
                    <Input
                        {...register("title", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Module title is required and cannot contain only spaces.";
                                if (trimmed.length > 200) return "Module title cannot exceed 200 characters.";
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. Introduction"
                        error={!!errors.title}
                        disabled={loading}
                    />
                </FormField>

                {/* Description */}
                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        rows={2}
                        {...register("description", {
                            validate: (value) =>
                                value.trim().length > 2000 ? "Description cannot exceed 2000 characters." : true
                        })}
                        placeholder="Optional summary of this module"
                        error={!!errors.description}
                        disabled={loading}
                    />
                </FormField>

                {/* Text content */}
                <FormField
                    label="Text Content"
                    error={errors.content?.message ?? contentError ?? undefined}
                    hint="A module can have text content, a video, or both."
                >
                    <Textarea
                        rows={7}
                        {...register("content", {
                            validate: (value) =>
                                value.trim().length > 100000 ? "Content cannot exceed 100000 characters." : true,
                            onChange: () => setContentError(null)
                        })}
                        placeholder="Write the learning content for this module"
                        error={!!errors.content || !!contentError}
                        disabled={loading}
                    />
                </FormField>

                {/* Video */}
                <FormField
                    label="Video"
                    error={fileError ?? undefined}
                    hint={`MP4 or WEBM, up to ${MAX_VIDEO_SIZE_MB} MB.${keepsExistingVideo ? " Choose a new file only if you want to replace the current video." : ""}`}
                >
                    <Input
                        ref={fileInputRef}
                        type="file"
                        accept=".mp4,.webm,video/mp4,video/webm"
                        onChange={handleFileChange}
                        disabled={loading}
                        className="pl-3.5 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-primary-500/10 file:text-primary-600 file:text-sm file:font-medium"
                    />
                </FormField>

                {(selectedFile || keepsExistingVideo) && (
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-500/10 text-primary-600 dark:text-primary-400">
                                <Video size={16} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                    {selectedFile ? selectedFile.name : editingModule?.videoFileName}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {selectedFile
                                        ? `${formatFileSize(selectedFile.size)} · ${
                                            showUploadProgress
                                                ? uploadProgress! < 100 ? `Uploading ${uploadProgress}%` : "Processing..."
                                                : keepsExistingVideo ? "Will replace the current video when saved" : "Ready to upload"
                                        }`
                                        : "Current video"}
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={loading}
                                onClick={() => {
                                    setFileError(null);
                                    if (selectedFile) {
                                        clearSelectedFile();
                                    } else {
                                        setRemoveVideo(true);
                                    }
                                }}
                            >
                                Remove
                            </Button>
                        </div>
                        {showUploadProgress && (
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                <div
                                    className="h-full rounded-full bg-primary-600 transition-all"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        )}
                    </div>
                )}

                {!isEditMode && (
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                        A module saved without text content or a video is created as inactive.
                    </p>
                )}
            </form>
        </Modal>
    );
};

export default AddCourseModuleModal;
