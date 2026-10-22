import React, { useEffect, useState } from 'react';
import { type LeaveTypeResponse, type LeaveTypeFormData } from '../../models/LeaveType';
import { Modal, FormField, Input, Textarea, Button } from '../ui';

interface AddLeaveTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddLeaveType: (data: LeaveTypeFormData) => Promise<void>;
    loading: boolean;
    editingLeaveType?: LeaveTypeResponse | null;
}

const emptyFormValues: LeaveTypeFormData = {
    leaveName: '',
    leaveCode: '',
    description: '',
    defaultDays: '',
    status: 'Active'
};

const AddLeaveTypeModal: React.FC<AddLeaveTypeModalProps> = ({ isOpen, onClose, onAddLeaveType, loading, editingLeaveType = null }) => {
    const isEditMode = !!editingLeaveType;

    const [formData, setFormData] = useState<LeaveTypeFormData>(emptyFormValues);

    const [errors, setErrors] = useState({
        leaveName: "",
        leaveCode: "",
        defaultDays: ""
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingLeaveType) {
            setFormData({
                leaveName: editingLeaveType.leaveName,
                leaveCode: editingLeaveType.leaveCode,
                description: editingLeaveType.description,
                defaultDays: editingLeaveType.defaultDays,
                status: editingLeaveType.status
            });
        } else {
            setFormData(emptyFormValues);
        }
        setErrors({ leaveName: "", leaveCode: "", defaultDays: "" });
    }, [isOpen, editingLeaveType]);

    const validateForm = () => {
        const newErrors = { leaveName: "", leaveCode: "", defaultDays: "" };
        let isValid = true;

        if (!formData.leaveName.trim()) {
            newErrors.leaveName = "Leave name is required";
            isValid = false;
        }
        if (!formData.leaveCode.trim()) {
            newErrors.leaveCode = "Leave code is required";
            isValid = false;
        }
        // Convert to number for logical comparison
        const days = typeof formData.defaultDays === 'string'
            ? parseInt(formData.defaultDays)
            : formData.defaultDays;

        if (isNaN(days) || days < 0) {
            newErrors.defaultDays = "Valid default days are required";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when typing
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        await onAddLeaveType(formData);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Leave Type" : "Add Leave Type"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-leave-type-form" isLoading={loading}>
                        {isEditMode ? "Update Leave Type" : "Save Leave Type"}
                    </Button>
                </>
            }
        >
            <form id="add-leave-type-form" onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Leave Name" required error={errors.leaveName}>
                    <Input
                        name="leaveName"
                        value={formData.leaveName}
                        onChange={handleChange}
                        placeholder="e.g. Sick Leave"
                        error={!!errors.leaveName}
                    />
                </FormField>

                <FormField label="Leave Code" required error={errors.leaveCode}>
                    <Input
                        name="leaveCode"
                        value={formData.leaveCode}
                        onChange={handleChange}
                        placeholder="e.g. SL"
                        error={!!errors.leaveCode}
                    />
                </FormField>

                <FormField label="Description">
                    <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={2}
                    />
                </FormField>

                <FormField label="Default Days" required error={errors.defaultDays}>
                    <Input
                        type="number"
                        name="defaultDays"
                        value={formData.defaultDays}
                        onChange={handleChange}
                        error={!!errors.defaultDays}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddLeaveTypeModal;
