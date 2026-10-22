import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteDesignationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    designationName: string;
}

const DeleteDesignationModal: React.FC<DeleteDesignationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    designationName
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Designation"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{designationName}</span> from
                    the system? This action will permanently delete this designation's data and cannot be undone.
                </>
            }
            confirmLabel="Delete Designation"
            tone="danger"
        />
    );
};

export default DeleteDesignationModal;
