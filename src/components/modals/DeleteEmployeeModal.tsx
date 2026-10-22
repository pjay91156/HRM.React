import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteEmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    employeeName: string;
}

const DeleteEmployeeModal: React.FC<DeleteEmployeeModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    employeeName
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Team Member"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{employeeName}</span> from the
                    system? This action will permanently delete their profile data and cannot be undone.
                </>
            }
            confirmLabel="Delete Profile"
            tone="danger"
        />
    );
};

export default DeleteEmployeeModal;
