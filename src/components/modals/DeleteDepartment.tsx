import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteDeparmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    departmentName: string;
}

const DeleteDepartmentModal: React.FC<DeleteDeparmentModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    departmentName
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Department"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{departmentName}</span> from
                    the system? This action will permanently delete their data and cannot be undone.
                </>
            }
            confirmLabel="Delete Department"
            tone="danger"
        />
    );
};

export default DeleteDepartmentModal;
