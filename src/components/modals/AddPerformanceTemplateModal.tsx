import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { type PerformanceTemplate, type PerformanceTemplateFormData } from "../../models/PerformanceTemplate";
import { type Department } from "../../models/Department";
import { Modal, FormField, Input, Select, Textarea, Button } from "../ui";

const emptyFormValues: PerformanceTemplateFormData = {
    templateName: "",
    description: "",
    departmentId: ""
};

interface AddPerformanceTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PerformanceTemplateFormData) => Promise<void>;
    loading?: boolean;
    editingTemplate?: PerformanceTemplate | null;
    availableDepartments: Department[];
}

const AddPerformanceTemplateModal: React.FC<AddPerformanceTemplateModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitTemplate,
    loading = false,
    editingTemplate = null,
    availableDepartments
}) => {
    const isEditMode = !!editingTemplate;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<PerformanceTemplateFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingTemplate) {
            reset({
                templateName: editingTemplate.templateName,
                description: editingTemplate.description ?? "",
                departmentId: editingTemplate.departmentId
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingTemplate, reset]);

    const onSubmit = async (data: PerformanceTemplateFormData) => {
        await onSubmitTemplate(data);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Performance Template" : "Add Performance Template"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-performance-template-form" isLoading={loading}>
                        {isEditMode ? "Update Template" : "Save Template"}
                    </Button>
                </>
            }
        >
            <form id="add-performance-template-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    label="Department"
                    required
                    error={errors.departmentId?.message}
                    hint="Each department can have only one performance template."
                >
                    <Select
                        error={!!errors.departmentId}
                        {...register("departmentId", { required: "Please select a department." })}
                    >
                        <option value="">Select a department...</option>
                        {availableDepartments.map((department) => (
                            <option key={department.id} value={department.id}>
                                {department.departmentName}
                            </option>
                        ))}
                    </Select>
                </FormField>

                <FormField label="Template Name" required error={errors.templateName?.message}>
                    <Input
                        type="text"
                        placeholder="e.g. Engineering Annual Review"
                        error={!!errors.templateName}
                        {...register("templateName", { required: "Template name is required." })}
                    />
                </FormField>

                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        placeholder="Briefly describe what this template covers..."
                        error={!!errors.description}
                        {...register("description", {
                            maxLength: { value: 500, message: "Description cannot exceed 500 characters." }
                        })}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddPerformanceTemplateModal;
