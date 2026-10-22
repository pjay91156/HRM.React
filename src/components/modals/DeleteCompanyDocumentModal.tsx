import React from 'react';
import { ConfirmDialog } from "../ui";

interface DeleteCompanyDocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    documentTitle: string;
    loading?: boolean;
}

const DeleteCompanyDocumentModal: React.FC<DeleteCompanyDocumentModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    documentTitle,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Document"
            description={
                <>
                    Are you sure you want to remove <span className="font-semibold text-slate-900 dark:text-slate-100">{documentTitle}</span>?
                    <br />
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        This document will be deactivated. It will not be permanently deleted.
                    </span>
                </>
            }
            confirmLabel="Delete Document"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeleteCompanyDocumentModal;
