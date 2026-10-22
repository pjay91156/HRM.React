import React, { useEffect, useRef, useState } from 'react';
import { useForm } from "react-hook-form";
import {
    type CompanyDocument,
    type CompanyDocumentFormData,
    DocumentType,
    DOCUMENT_TYPE_OPTIONS
} from "../../models/CompanyDocument";
import { Button, FormField, Input, Modal, Select, Textarea } from "../ui";

type CompanyDocumentFieldsData = Omit<CompanyDocumentFormData, "file">;

const emptyFormValues: CompanyDocumentFieldsData = {
    title: "",
    description: "",
    documentType: DocumentType.Policy
};

interface AddCompanyDocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CompanyDocumentFormData) => Promise<void>;
    loading?: boolean;
    editingDocument?: CompanyDocument | null;
}

const AddCompanyDocumentModal: React.FC<AddCompanyDocumentModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitDocument,
    loading = false,
    editingDocument = null
}) => {
    const isEditMode = !!editingDocument;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<CompanyDocumentFieldsData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        setSelectedFile(null);
        setFileError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        if (editingDocument) {
            reset({
                title: editingDocument.title,
                description: editingDocument.description ?? "",
                documentType: editingDocument.documentType
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingDocument, reset]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;

        if (file && file.size > 10 * 1024 * 1024) {
            setFileError("File must be 10 MB or smaller.");
            setSelectedFile(null);
            return;
        }

        setFileError(null);
        setSelectedFile(file);
    };

    const onSubmit = async (data: CompanyDocumentFieldsData) => {
        if (!isEditMode && !selectedFile) {
            setFileError("Please choose a file to upload.");
            return;
        }

        await onSubmitDocument({
            title: data.title.trim(),
            description: data.description?.trim() || undefined,
            documentType: Number(data.documentType) as DocumentType,
            file: selectedFile
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Document" : "Upload Document"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={loading}>
                        {isEditMode ? "Update Document" : "Upload Document"}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Title */}
                <FormField label="Title" required error={errors.title?.message}>
                    <Input
                        {...register("title", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Title is required and cannot contain only spaces.";
                                if (trimmed.length > 200) return "Title cannot exceed 200 characters.";
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. Employee Handbook 2026"
                        error={!!errors.title}
                    />
                </FormField>

                {/* Document Type */}
                <FormField label="Category" required>
                    <Select {...register("documentType", { valueAsNumber: true, required: true })}>
                        {DOCUMENT_TYPE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </Select>
                </FormField>

                {/* Description */}
                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        rows={3}
                        {...register("description", {
                            validate: (value) => {
                                if (value && value.trim().length > 1000) {
                                    return "Description cannot exceed 1000 characters.";
                                }
                                return true;
                            }
                        })}
                        placeholder="Optional notes about this document"
                        error={!!errors.description}
                    />
                </FormField>

                {/* File */}
                <FormField
                    label="File"
                    required={!isEditMode}
                    error={fileError ?? undefined}
                    hint={isEditMode ? `Current file: ${editingDocument?.fileName}. Choose a new file only if you want to replace it.` : undefined}
                >
                    <Input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="pl-3.5 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-primary-500/10 file:text-primary-600 file:text-sm file:font-medium"
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddCompanyDocumentModal;
