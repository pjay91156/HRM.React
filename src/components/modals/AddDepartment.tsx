import React, { useEffect, useState } from 'react';
import { type Department, type DepartmentFormData } from '../../models/Department';
import { Modal, FormField, Input, Button } from '../ui';

interface AddDepartmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddDepartment: (department: DepartmentFormData) => Promise<void>;
    loading: boolean;
    editingDepartment?: Department | null;
}

const AddDepartmentModal: React.FC<AddDepartmentModalProps> = ({
    isOpen,
    onClose,
    onAddDepartment,
    loading,
    editingDepartment = null
}) => {
    const isEditMode = !!editingDepartment;

    const [formData, setFormData] = useState<DepartmentFormData>({
        departmentName: '',

    });

    const [errors, setErrors] = useState({
        departmentName: "",

    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingDepartment) {
            setFormData({ departmentName: editingDepartment.departmentName });
        } else {
            setFormData({ departmentName: "" });
        }
        setErrors({ departmentName: "" });
    }, [isOpen, editingDepartment]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };



    const validateForm = () => {
        const newErrors = {
            departmentName: ""
        };

        let isValid = true;

        if (!formData.departmentName.trim()) {
            newErrors.departmentName = "Department Name is required";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        await onAddDepartment(formData);

    };



    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Department" : "Add Department"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-department-form" isLoading={loading}>
                        {isEditMode ? "Update Department" : "Add Department"}
                    </Button>
                </>
            }
        >
            <form id="add-department-form" onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Name" required error={errors.departmentName}>
                    <Input
                        type="text"
                        name="departmentName"
                        placeholder="Department"
                        value={formData.departmentName}
                        onChange={handleChange}
                        error={!!errors.departmentName}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddDepartmentModal;
