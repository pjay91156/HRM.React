import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { type MeetingRoomAmenity, type MeetingRoomAmenityFormData } from "../../models/MeetingRoomAmenity";
import { Modal, FormField, Input, Textarea, Button } from "../ui";

const emptyFormValues: MeetingRoomAmenityFormData = {
    name: "",
    description: ""
};

interface AddMeetingRoomAmenityModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: MeetingRoomAmenityFormData) => Promise<void>;
    loading?: boolean;
    editingAmenity?: MeetingRoomAmenity | null;
    usedAmenityNames: string[];
}

const AddMeetingRoomAmenityModal: React.FC<AddMeetingRoomAmenityModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitAmenity,
    loading = false,
    editingAmenity = null,
    usedAmenityNames
}) => {
    const isEditMode = !!editingAmenity;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<MeetingRoomAmenityFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingAmenity) {
            reset({
                name: editingAmenity.name,
                description: editingAmenity.description ?? ""
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingAmenity, reset]);

    const onSubmit = async (data: MeetingRoomAmenityFormData) => {
        await onSubmitAmenity({
            name: data.name.trim(),
            description: data.description?.trim() || undefined
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Amenity" : "Add Amenity"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-amenity-form" isLoading={loading}>
                        {isEditMode ? "Update Amenity" : "Save Amenity"}
                    </Button>
                </>
            }
        >
            <form id="add-amenity-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField label="Amenity Name" required error={errors.name?.message}>
                    <Input
                        {...register("name", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Amenity name is required and cannot contain only spaces.";
                                if (trimmed.length > 100) return "Amenity name cannot exceed 100 characters.";
                                if (usedAmenityNames.includes(trimmed.toLowerCase())) {
                                    return "An amenity with this name already exists.";
                                }
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. Projector"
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
                        placeholder="Optional notes about this amenity"
                        error={!!errors.description}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddMeetingRoomAmenityModal;
