import React from 'react';
import { ConfirmDialog } from "../ui";

interface ToggleCourseActiveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    courseName: string;
    // true when the course is currently active and is about to be deactivated
    isActive: boolean;
    loading?: boolean;
}

const ToggleCourseActiveModal: React.FC<ToggleCourseActiveModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    courseName,
    isActive,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title={isActive ? "Deactivate Course" : "Activate Course"}
            description={
                <>
                    Are you sure you want to {isActive ? "deactivate" : "activate"} <span className="font-semibold text-slate-900 dark:text-slate-100">{courseName}</span>?
                    <br />
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        {isActive
                            ? "The course is kept, but it cannot be edited until it is activated again."
                            : "The course will be available for editing again."}
                    </span>
                </>
            }
            confirmLabel={isActive ? "Deactivate Course" : "Activate Course"}
            tone={isActive ? "danger" : "primary"}
            isLoading={loading}
        />
    );
};

export default ToggleCourseActiveModal;
