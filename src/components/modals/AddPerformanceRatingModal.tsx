import React, { useEffect } from 'react';
import { useForm, Controller } from "react-hook-form";
import { ListOrdered } from "lucide-react";
import { type PerformanceRating, type PerformanceRatingFormData } from "../../models/PerformanceRating";
import StarRating from "../common/StarRating";
import { Modal, FormField, Input, Textarea, Button } from "../ui";

const emptyFormValues: PerformanceRatingFormData = {
    rating: 0,
    ratingName: "",
    description: "",
    displayOrder: 1
};

interface AddPerformanceRatingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PerformanceRatingFormData) => Promise<void>;
    loading?: boolean;
    editingRating?: PerformanceRating | null;
}

const AddPerformanceRatingModal: React.FC<AddPerformanceRatingModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitRating,
    loading = false,
    editingRating = null
}) => {
    const isEditMode = !!editingRating;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors }
    } = useForm<PerformanceRatingFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingRating) {
            reset({
                rating: editingRating.rating,
                ratingName: editingRating.ratingName,
                description: editingRating.description ?? "",
                displayOrder: editingRating.displayOrder
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingRating, reset]);

    const onSubmit = async (data: PerformanceRatingFormData) => {
        await onSubmitRating(data);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Performance Rating" : "Add Performance Rating"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-performance-rating-form" isLoading={loading}>
                        {isEditMode ? "Update Rating" : "Save Rating"}
                    </Button>
                </>
            }
        >
            <form id="add-performance-rating-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Star Rating */}
                <FormField label="Rating" required error={errors.rating?.message}>
                    <Controller
                        name="rating"
                        control={control}
                        rules={{
                            validate: (value) =>
                                (value >= 1 && value <= 5) || "Select a star rating between 1 and 5."
                        }}
                        render={({ field }) => (
                            <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950">
                                <StarRating value={field.value} interactive size={26} onChange={field.onChange} />
                                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                    {field.value > 0 ? `${field.value} / 5` : "Not selected"}
                                </span>
                            </div>
                        )}
                    />
                </FormField>

                <FormField label="Rating Name" required error={errors.ratingName?.message}>
                    <Input
                        type="text"
                        placeholder="e.g. Exceeds Expectations"
                        error={!!errors.ratingName}
                        {...register("ratingName", { required: "Rating name is required." })}
                    />
                </FormField>

                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        placeholder="Briefly describe what this rating represents..."
                        error={!!errors.description}
                        {...register("description", {
                            maxLength: { value: 500, message: "Description cannot exceed 500 characters." }
                        })}
                    />
                </FormField>

                <FormField
                    label="Display Order"
                    required
                    error={errors.displayOrder?.message}
                    hint="Controls the order this rating appears in lists and dropdowns."
                >
                    <Input
                        type="number"
                        min={1}
                        leftIcon={<ListOrdered size={16} />}
                        error={!!errors.displayOrder}
                        {...register("displayOrder", {
                            required: "Display order is required.",
                            valueAsNumber: true,
                            min: { value: 1, message: "Display order must be at least 1." }
                        })}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddPerformanceRatingModal;
