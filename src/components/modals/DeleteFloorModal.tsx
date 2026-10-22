import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteFloorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    floorName: string;
    loading?: boolean;
}

const DeleteFloorModal: React.FC<DeleteFloorModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    floorName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Floor"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{floorName}</span>?
                    This floor will be deactivated. It will not be permanently deleted.
                </>
            }
            confirmLabel="Delete Floor"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeleteFloorModal;
