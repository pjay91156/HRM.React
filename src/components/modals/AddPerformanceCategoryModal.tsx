import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { Percent, ListOrdered } from "lucide-react";
import { type PerformanceCategory, type PerformanceCategoryFormData } from "../../models/PerformanceCategory";
import { Modal, FormField, Input, Button } from "../ui";

const emptyFormValues: PerformanceCategoryFormData = {
    categoryName: "",
    weightage: 0,
    displayOrder: 1
};

interface AddPerformanceCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PerformanceCategoryFormData) => Promise<void>;
    loading?: boolean;
    editingCategory?: PerformanceCategory | null;
    remainingWeightage: number;
    usedCategoryNames: string[];
    usedDisplayOrders: number[];
}

const AddPerformanceCategoryModal: React.FC<AddPerformanceCategoryModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitCategory,
    loading = false,
    editingCategory = null,
    remainingWeightage,
    usedCategoryNames,
    usedDisplayOrders
}) => {
    const isEditMode = !!editingCategory;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<PerformanceCategoryFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingCategory) {
            reset({
                categoryName: editingCategory.categoryName,
                weightage: editingCategory.weightage,
                displayOrder: editingCategory.displayOrder
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingCategory, reset]);

    const onSubmit = async (data: PerformanceCategoryFormData) => {
        await onSubmitCategory({ ...data, categoryName: data.categoryName.trim() });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Skill Category" : "Add Skill Category"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-performance-category-form" isLoading={loading}>
                        {isEditMode ? "Update Category" : "Save Category"}
                    </Button>
                </>
            }
        >
            <form id="add-performance-category-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField label="Category Name" required error={errors.categoryName?.message}>
                    <Input
                        type="text"
                        placeholder="e.g. Technical Skills"
                        error={!!errors.categoryName}
                        {...register("categoryName", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Category name is required and cannot contain only spaces.";
                                if (trimmed.length > 100) return "Category name cannot exceed 100 characters.";
                                if (usedCategoryNames.includes(trimmed.toLowerCase())) {
                                    return "A category with this name already exists in this template.";
                                }
                                return true;
                            }
                        })}
                    />
                </FormField>

                <FormField
                    label="Weightage"
                    required
                    error={errors.weightage?.message}
                    hint={`${remainingWeightage}% remaining out of 100% for this template.`}
                >
                    <Input
                        type="number"
                        step="0.01"
                        leftIcon={<Percent size={16} />}
                        error={!!errors.weightage}
                        {...register("weightage", {
                            required: "Weightage is required.",
                            valueAsNumber: true,
                            validate: (value) => {
                                if (Number.isNaN(value)) return "Weightage is required.";
                                if (value <= 0) return "Weightage must be greater than 0.";
                                if (value > 100) return "Weightage cannot exceed 100%.";
                                if (value > remainingWeightage) {
                                    return `Total category weightage cannot exceed 100%. Remaining allowed weightage is ${remainingWeightage}%.`;
                                }
                                return true;
                            }
                        })}
                    />
                </FormField>

                <FormField label="Display Order" required error={errors.displayOrder?.message}>
                    <Input
                        type="number"
                        min={1}
                        leftIcon={<ListOrdered size={16} />}
                        error={!!errors.displayOrder}
                        {...register("displayOrder", {
                            required: "Display order is required.",
                            valueAsNumber: true,
                            validate: (value) => {
                                if (Number.isNaN(value) || value < 1) return "Display order must be at least 1.";
                                if (usedDisplayOrders.includes(value)) {
                                    return `Display order ${value} is already used in this template.`;
                                }
                                return true;
                            }
                        })}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddPerformanceCategoryModal;
