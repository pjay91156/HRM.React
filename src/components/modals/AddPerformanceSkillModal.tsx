import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { Percent, ListOrdered } from "lucide-react";
import { type PerformanceSkill, type PerformanceSkillFormData } from "../../models/PerformanceSkill";
import { Modal, FormField, Input, Textarea, Button } from "../ui";

const emptyFormValues: PerformanceSkillFormData = {
    skillName: "",
    description: "",
    weightage: 0,
    displayOrder: 1
};

interface AddPerformanceSkillModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PerformanceSkillFormData) => Promise<void>;
    loading?: boolean;
    editingSkill?: PerformanceSkill | null;
    remainingWeightage: number;
    usedSkillNames: string[];
    usedDisplayOrders: number[];
}

const AddPerformanceSkillModal: React.FC<AddPerformanceSkillModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitSkill,
    loading = false,
    editingSkill = null,
    remainingWeightage,
    usedSkillNames,
    usedDisplayOrders
}) => {
    const isEditMode = !!editingSkill;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<PerformanceSkillFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingSkill) {
            reset({
                skillName: editingSkill.skillName,
                description: editingSkill.description ?? "",
                weightage: editingSkill.weightage,
                displayOrder: editingSkill.displayOrder
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingSkill, reset]);

    const onSubmit = async (data: PerformanceSkillFormData) => {
        await onSubmitSkill({ ...data, skillName: data.skillName.trim() });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Skill" : "Add Skill"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-performance-skill-form" isLoading={loading}>
                        {isEditMode ? "Update Skill" : "Save Skill"}
                    </Button>
                </>
            }
        >
            <form id="add-performance-skill-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField label="Skill Name" required error={errors.skillName?.message}>
                    <Input
                        type="text"
                        placeholder="e.g. Problem Solving"
                        error={!!errors.skillName}
                        {...register("skillName", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Skill name is required and cannot contain only spaces.";
                                if (trimmed.length > 150) return "Skill name cannot exceed 150 characters.";
                                if (usedSkillNames.includes(trimmed.toLowerCase())) {
                                    return "A skill with this name already exists in this category.";
                                }
                                return true;
                            }
                        })}
                    />
                </FormField>

                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        placeholder="Briefly describe what this skill covers..."
                        error={!!errors.description}
                        {...register("description", {
                            maxLength: { value: 500, message: "Description cannot exceed 500 characters." }
                        })}
                    />
                </FormField>

                <FormField
                    label="Weightage"
                    required
                    error={errors.weightage?.message}
                    hint={`${remainingWeightage}% remaining out of 100% for this category.`}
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
                                    return `Total skill weightage cannot exceed 100%. Remaining allowed weightage is ${remainingWeightage}%.`;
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
                                    return `Display order ${value} is already used in this category.`;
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

export default AddPerformanceSkillModal;
