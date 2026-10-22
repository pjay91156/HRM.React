import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeletePerformanceCycleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    cycleName: string;
    loading?: boolean;
}

const DeletePerformanceCycleModal: React.FC<DeletePerformanceCycleModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    cycleName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Performance Cycle"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{cycleName}</span> from the
                    system? This cycle will be deactivated and hidden from the active list. It will not be
                    permanently deleted.
                </>
            }
            confirmLabel="Delete Cycle"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeletePerformanceCycleModal;
