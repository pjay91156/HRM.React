import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteMeetingRoomAmenityModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    amenityName: string;
    loading?: boolean;
}

const DeleteMeetingRoomAmenityModal: React.FC<DeleteMeetingRoomAmenityModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    amenityName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Amenity"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{amenityName}</span>?
                    This amenity will be deactivated and removed from any rooms it's assigned to. It will not be
                    permanently deleted.
                </>
            }
            confirmLabel="Delete Amenity"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeleteMeetingRoomAmenityModal;
