import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeletePerformanceCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    categoryName: string;
    loading?: boolean;
}

const DeletePerformanceCategoryModal: React.FC<DeletePerformanceCategoryModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    categoryName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Skill Category"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{categoryName}</span> from
                    this template? This category will be deactivated and its weightage will free up for other
                    categories. It will not be permanently deleted.
                </>
            }
            confirmLabel="Delete Category"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeletePerformanceCategoryModal;
