import React, { useState, useEffect } from 'react';
import { type Designation, type DesignationFormData } from '../../models/Designation';
import { type Department } from '../../models/Department';
import departmentService from '../../services/departmemtService'; // Adjust path if needed
import { Modal, FormField, Input, Select, Button } from '../ui';

interface AddDesignationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddDesignation: (designation: DesignationFormData) => Promise<void>;
    loading: boolean;
    editingDesignation?: Designation | null;
}

const AddDesignationModal: React.FC<AddDesignationModalProps> = ({
    isOpen,
    onClose,
    onAddDesignation,
    loading,
    editingDesignation = null
}) => {
    const isEditMode = !!editingDesignation;

    // Dropdown options state
    const [departments, setDepartments] = useState<Department[]>([]);
    const [fetchingDepartments, setFetchingDepartments] = useState(false);

    const [formData, setFormData] = useState<DesignationFormData>({
        name: '',
        departmentId: '', // Links the designation to a department
    });

    const [errors, setErrors] = useState({
        name: "", // CHANGED: Key matches state field
        departmentId: "",
    });

    // Fetch departments for the dropdown selection when modal opens
    useEffect(() => {
        if (isOpen) {
            const loadDepartments = async () => {
                try {
                    setFetchingDepartments(true);
                    const response = await departmentService.getDepartments();
                    setDepartments(response.data);
                } catch (error) {
                    console.error("Failed to load departments for dropdown", error);
                } finally {
                    setFetchingDepartments(false);
                }
            };
            loadDepartments();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        if (editingDesignation) {
            setFormData({
                name: editingDesignation.designationName,
                departmentId: editingDesignation.departmentId
            });
        } else {
            setFormData({ name: "", departmentId: "" });
        }
        setErrors({ name: "", departmentId: "" });
    }, [isOpen, editingDesignation]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const newErrors = {
            name: "", // CHANGED: Key matches state field
            departmentId: ""
        };

        let isValid = true;

        if (!formData.name.trim()) {
            newErrors.name = "Designation Name is required";
            isValid = false;
        }

        if (!formData.departmentId) {
            newErrors.departmentId = "Department assignment is required";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        await onAddDesignation(formData);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Designation" : "Add Designation"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        form="add-designation-form"
                        isLoading={loading}
                        disabled={fetchingDepartments}
                    >
                        {isEditMode ? "Update Designation" : "Add Designation"}
                    </Button>
                </>
            }
        >
            <form id="add-designation-form" onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Department" required error={errors.departmentId}>
                    <Select
                        name="departmentId"
                        value={formData.departmentId}
                        onChange={handleChange}
                        disabled={fetchingDepartments}
                        error={!!errors.departmentId}
                    >
                        <option value="">
                            {fetchingDepartments ? "Loading departments..." : "Select Department"}
                        </option>
                        {departments.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                                {dept.departmentName}
                            </option>
                        ))}
                    </Select>
                </FormField>

                <FormField label="Designation Name" required error={errors.name}>
                    <Input
                        type="text"
                        name="name" // FIXED: Changed from "designationName" to "name"
                        placeholder="e.g. Senior Software Engineer"
                        value={formData.name}
                        onChange={handleChange}
                        error={!!errors.name}
                    />
                </FormField>
            </form>
        </Modal>
    );
};

export default AddDesignationModal;
