import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeletePerformanceTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    templateName: string;
    loading?: boolean;
}

const DeletePerformanceTemplateModal: React.FC<DeletePerformanceTemplateModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    templateName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Performance Template"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{templateName}</span> from
                    the system? This template will be deactivated and its department will become available for a
                    new template. It will not be permanently deleted.
                </>
            }
            confirmLabel="Delete Template"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeletePerformanceTemplateModal;
