import React from 'react';
import { ConfirmDialog } from "../ui";

interface ToggleCourseModuleActiveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    moduleTitle: string;
    // true when the module is currently active and is about to be deactivated
    isActive: boolean;
    loading?: boolean;
}

const ToggleCourseModuleActiveModal: React.FC<ToggleCourseModuleActiveModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    moduleTitle,
    isActive,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title={isActive ? "Deactivate Module" : "Activate Module"}
            description={
                <>
                    Are you sure you want to {isActive ? "deactivate" : "activate"} <span className="font-semibold text-slate-900 dark:text-slate-100">{moduleTitle}</span>?
                    <br />
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        {isActive
                            ? "The module and its content are kept, and it can be activated again later."
                            : "The module will be part of the course again."}
                    </span>
                </>
            }
            confirmLabel={isActive ? "Deactivate Module" : "Activate Module"}
            tone={isActive ? "danger" : "primary"}
            isLoading={loading}
        />
    );
};

export default ToggleCourseModuleActiveModal;
