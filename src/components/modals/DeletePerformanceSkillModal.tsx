import React from 'react';
import { ConfirmDialog } from '../ui';

interface DeletePerformanceSkillModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    skillName: string;
    loading?: boolean;
}

const DeletePerformanceSkillModal: React.FC<DeletePerformanceSkillModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    skillName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Remove Skill"
            description={
                <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{skillName}</span> from this
                    category? This skill will be deactivated and its weightage will free up for other skills. It
                    will not be permanently deleted.
                </>
            }
            confirmLabel="Delete Skill"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default DeletePerformanceSkillModal;
