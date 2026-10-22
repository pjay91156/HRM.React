import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeletePerformanceRatingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    ratingName: string;
    loading?: boolean;
}

const DeletePerformanceRatingModal: React.FC<DeletePerformanceRatingModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    ratingName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Performance Rating"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{ratingName}</span> from the
                    system? This rating will be deactivated and hidden from the active list. It will not be
                    permanently deleted.
                </>
            }
            confirmLabel="Delete Rating"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeletePerformanceRatingModal;
