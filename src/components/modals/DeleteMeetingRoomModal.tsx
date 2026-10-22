import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteMeetingRoomModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    roomName: string;
    loading?: boolean;
}

const DeleteMeetingRoomModal: React.FC<DeleteMeetingRoomModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    roomName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Meeting Room"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{roomName}</span>?
                    This meeting room will be deactivated. It will not be permanently deleted.
                </>
            }
            confirmLabel="Delete Room"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeleteMeetingRoomModal;
