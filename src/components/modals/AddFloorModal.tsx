import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { type Floor, type FloorFormData } from "../../models/Floor";
import { Modal, FormField, Input, Textarea, Button } from "../ui";

const emptyFormValues: FloorFormData = {
    name: "",
    description: ""
};

interface AddFloorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: FloorFormData) => Promise<void>;
    loading?: boolean;
    editingFloor?: Floor | null;
    usedFloorNames: string[];
}

const AddFloorModal: React.FC<AddFloorModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitFloor,
    loading = false,
    editingFloor = null,
    usedFloorNames
}) => {
    const isEditMode = !!editingFloor;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<FloorFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingFloor) {
            reset({
                name: editingFloor.name,
                description: editingFloor.description ?? ""
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingFloor, reset]);

    const onSubmit = async (data: FloorFormData) => {
        await onSubmitFloor({
            name: data.name.trim(),
            description: data.description?.trim() || undefined
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Floor" : "Add Floor"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-floor-form" isLoading={loading}>
                        {isEditMode ? "Update Floor" : "Save Floor"}
                    </Button>
                </>
            }
        >
            <form id="add-floor-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField label="Floor Name" required error={errors.name?.message}>
                    <Input
                        {...register("name", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Floor name is required and cannot contain only spaces.";
                                if (trimmed.length > 100) return "Floor name cannot exceed 100 characters.";
                                if (usedFloorNames.includes(trimmed.toLowerCase())) {
                                    return "A floor with this name already exists.";
                                }
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. 3rd Floor"
                        error={!!errors.name}
                    />
                </FormField>

                <FormField label="Description" error={errors.description?.message}>
                    <Textarea
                        rows={3}
                        {...register("description", {
                            validate: (value) => {
                                if (value && value.trim().length > 500) {
                                    return "Description cannot exceed 500 characters.";
                                }
                                return true;
                            }
                        })}
                        placeholder="Optional notes about this floor"
                        error={!!errors.description}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddFloorModal;
