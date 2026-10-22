import React, { useEffect, useState } from 'react';
import { useForm } from "react-hook-form";
import { type MeetingRoom, type MeetingRoomFormData } from "../../models/MeetingRoom";
import { type Floor } from "../../models/Floor";
import { type MeetingRoomAmenity } from "../../models/MeetingRoomAmenity";
import floorService from "../../services/floorService";
import meetingRoomAmenityService from "../../services/meetingRoomAmenityService";
import { Modal, FormField, Input, Select, Textarea, Button } from "../ui";

const emptyFormValues: MeetingRoomFormData = {
    floorId: "",
    name: "",
    capacity: 1,
    description: "",
    amenityIds: []
};

interface AddMeetingRoomModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: MeetingRoomFormData) => Promise<void>;
    loading?: boolean;
    editingRoom?: MeetingRoom | null;
    usedRoomNamesByFloor: Record<string, string[]>;
}

const AddMeetingRoomModal: React.FC<AddMeetingRoomModalProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitRoom,
    loading = false,
    editingRoom = null,
    usedRoomNamesByFloor
}) => {
    const isEditMode = !!editingRoom;

    const [floors, setFloors] = useState<Floor[]>([]);
    const [amenities, setAmenities] = useState<MeetingRoomAmenity[]>([]);
    const [loadingOptions, setLoadingOptions] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm<MeetingRoomFormData>({
        defaultValues: emptyFormValues
    });

    const selectedFloorId = watch("floorId");

    useEffect(() => {
        if (!isOpen) return;

        const loadOptions = async () => {
            try {
                setLoadingOptions(true);
                const [floorsResponse, amenitiesResponse] = await Promise.all([
                    floorService.getFloors(),
                    meetingRoomAmenityService.getAmenities()
                ]);
                setFloors(floorsResponse.data || []);
                setAmenities(amenitiesResponse.data || []);
            } catch (error) {
                console.error("Failed to load floors/amenities for meeting room form", error);
            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();

        if (editingRoom) {
            reset({
                floorId: editingRoom.floorId,
                name: editingRoom.name,
                capacity: editingRoom.capacity,
                description: editingRoom.description ?? "",
                amenityIds: editingRoom.amenities.map((a) => a.id)
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingRoom, reset]);

    const onSubmit = async (data: MeetingRoomFormData) => {
        await onSubmitRoom({
            ...data,
            name: data.name.trim(),
            description: data.description?.trim() || undefined
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Meeting Room" : "Add Meeting Room"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        form="add-meeting-room-form"
                        isLoading={loading}
                        disabled={loadingOptions}
                    >
                        {isEditMode ? "Update Room" : "Save Room"}
                    </Button>
                </>
            }
        >
            <form id="add-meeting-room-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField label="Floor" required error={errors.floorId?.message}>
                    <Select
                        disabled={loadingOptions}
                        {...register("floorId", { required: "Floor is required." })}
                        error={!!errors.floorId}
                    >
                        <option value="">
                            {loadingOptions ? "Loading floors..." : "Select Floor"}
                        </option>
                        {floors.map((floor) => (
                            <option key={floor.id} value={floor.id}>{floor.name}</option>
                        ))}
                    </Select>
                </FormField>

                <FormField label="Room Name" required error={errors.name?.message}>
                    <Input
                        {...register("name", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Room name is required and cannot contain only spaces.";
                                if (trimmed.length > 100) return "Room name cannot exceed 100 characters.";
                                const usedNames = usedRoomNamesByFloor[selectedFloorId] || [];
                                if (usedNames.includes(trimmed.toLowerCase())) {
                                    return "A meeting room with this name already exists on this floor.";
                                }
                                return true;
                            }
                        })}
                        type="text"
                        placeholder="e.g. Falcon"
                        error={!!errors.name}
                    />
                </FormField>

                <FormField label="Capacity" required error={errors.capacity?.message}>
                    <Input
                        type="number"
                        min={1}
                        {...register("capacity", {
                            required: "Capacity is required.",
                            valueAsNumber: true,
                            validate: (value) => {
                                if (Number.isNaN(value) || value <= 0) return "Capacity must be greater than 0.";
                                return true;
                            }
                        })}
                        error={!!errors.capacity}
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
                        placeholder="Optional notes about this room"
                        error={!!errors.description}
                    />
                </FormField>

                <FormField label="Amenities">
                    {loadingOptions ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500">Loading amenities...</p>
                    ) : amenities.length === 0 ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500">No amenities available yet.</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 max-h-40 overflow-y-auto">
                            {amenities.map((amenity) => (
                                <label key={amenity.id} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        value={amenity.id}
                                        {...register("amenityIds")}
                                        className="rounded border-slate-300 dark:border-slate-600 text-primary-600 focus:ring-primary-500/30"
                                    />
                                    {amenity.name}
                                </label>
                            ))}
                        </div>
                    )}
                </FormField>
            </form>
        </Modal>
    );
};

export default AddMeetingRoomModal;
