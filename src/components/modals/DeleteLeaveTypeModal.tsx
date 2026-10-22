import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeleteLeaveTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    leaveTypeName: string;
}

const DeleteLeaveTypeModal: React.FC<DeleteLeaveTypeModalProps> = ({ isOpen, onClose, onConfirm, leaveTypeName }) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Leave Type"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{leaveTypeName}</span>?
                </>
            }
            confirmLabel="Delete Leave Type"
            tone="danger"
        />
    );
};

export default DeleteLeaveTypeModal;
