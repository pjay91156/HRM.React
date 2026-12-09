import React, { useEffect, useState } from 'react';
import { type Department } from '../../models/Department';
import departmentservice from '../../services/departmemtService';
import designationService from '../../services/designationService';
import employeeService from '../../services/employeeService';
import { type EmployeeResponse, type EmployeeFormData } from '../../models/Employee';
import { Modal, FormField, Input, Select, Button } from '../ui';

interface AddEmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddEmployee: (employee: EmployeeFormData) => Promise<void>;
    loading: boolean;
    editingEmployee?: EmployeeResponse | null;
}

const emptyFormValues: EmployeeFormData = {
    firstName: '',
    lastName: '',
    email: '',
    empCode: '',
    phone: '',
    departmentId: '',
    designationId: '',
    managerId: '',
};

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
    isOpen,
    onClose,
    onAddEmployee,
    loading,
    editingEmployee = null
}) => {
    const isEditMode = !!editingEmployee;

    const [formData, setFormData] = useState<EmployeeFormData>(emptyFormValues);

    const [errors, setErrors] = useState({
        firstName: "",
        lastName: "",
        email: "",
        empCode: "",
        phone: "",
        departmentId: "",
        designationId: "",
        managerId: ""
    });

    const [departments, setDepartments] = useState<Department[]>([]);
    const [designations, setDesignations] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);

    // An employee can't be their own reporting manager, so exclude them when editing.
    const managerOptions = editingEmployee
        ? employees.filter(emp =>
            emp.id !== editingEmployee.id &&
            emp.email?.toLowerCase() !== editingEmployee.email?.toLowerCase())
        : employees;

    useEffect(() => {
        if (formData.departmentId) {
            loadDesignations(formData.departmentId);
        } else {
            setDesignations([]);
        }
    }, [formData.departmentId]);

    useEffect(() => {
        if (formData.departmentId) {
            loadEmployees(formData.departmentId);
        } else {
            setEmployees([]);
        }
    }, [formData.departmentId]);

    useEffect(() => {
        if (isOpen) {
            loadDepartments();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        if (editingEmployee) {
            setFormData({
                firstName: editingEmployee.firstName,
                lastName: editingEmployee.lastName,
                email: editingEmployee.email,
                empCode: editingEmployee.employeeCode,
                phone: editingEmployee.phone ?? "",
                departmentId: editingEmployee.departmentId,
                designationId: editingEmployee.designationId,
                managerId: editingEmployee.managerId ?? ""
            });
        } else {
            setFormData(emptyFormValues);
        }
        setErrors({
            firstName: "", lastName: "", email: "", empCode: "",
            phone: "", departmentId: "", designationId: "", managerId: ""
        });
    }, [isOpen, editingEmployee]);

    const loadDepartments = async () => {
        try {
            const response = await departmentservice.getDepartments();
            setDepartments(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const loadDesignations = async (departmentId: string) => {
        try {
            const response = await designationService.getDesignations(departmentId);
            setDesignations(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const loadEmployees = async (departmentId: string) => {
        try {
            const response = await employeeService.getEmployeesByDepartment(departmentId);
            setEmployees(response.data || response);
        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = e.target.value;
        setFormData(prev => ({ ...prev, departmentId: id, designationId: "", managerId: "" }));
        setErrors(prev => ({ ...prev, departmentId: "", designationId: "", managerId: "" }));
    };

    const validateForm = () => {
        const newErrors = {
            firstName: "",
            lastName: "",
            email: "",
            empCode: "",
            phone: "",
            departmentId: "",
            designationId: "",
            managerId: ""
        };

        let isValid = true;

        if (!formData.firstName.trim()) {
            newErrors.firstName = "First Name is required";
            isValid = false;
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = "Last Name is required";
            isValid = false;
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
            isValid = false;
        } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
            newErrors.email = "Invalid email address";
            isValid = false;
        }

        if (!formData.empCode.trim()) {
            newErrors.empCode = "Employee Code is required";
            isValid = false;
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Phone is required";
            isValid = false;
        } else if (!/^[0-9]{10}$/.test(formData.phone)) {
            newErrors.phone = "Phone must contain 10 digits";
            isValid = false;
        }

        if (!formData.departmentId) {
            newErrors.departmentId = "Department is required";
            isValid = false;
        }

        if (!formData.designationId) {
            newErrors.designationId = "Designation is required";
            isValid = false;
        }

        if (!formData.managerId) {
            newErrors.managerId = "Reporting Manager is required";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        await onAddEmployee(formData);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Employee" : "Add Employee"}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-employee-form" isLoading={loading}>
                        {isEditMode ? "Update Employee" : "Add Employee"}
                    </Button>
                </>
            }
        >
            <form id="add-employee-form" onSubmit={handleSubmit} className="space-y-4">
                <FormField label="First Name" required error={errors.firstName}>
                    <Input
                        type="text"
                        name="firstName"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleChange}
                        error={!!errors.firstName}
                    />
                </FormField>

                <FormField label="Last Name" required error={errors.lastName}>
                    <Input
                        type="text"
                        name="lastName"
                        placeholder="Smith"
                        value={formData.lastName}
                        onChange={handleChange}
                        error={!!errors.lastName}
                    />
                </FormField>

                <FormField label="Email" required error={errors.email}>
                    <Input
                        type="email"
                        name="email"
                        placeholder="john@company.com"
                        value={formData.email}
                        onChange={handleChange}
                        error={!!errors.email}
                    />
                </FormField>

                <FormField label="Employee Code" required error={errors.empCode}>
                    <Input
                        type="text"
                        name="empCode"
                        placeholder="EMP001"
                        value={formData.empCode}
                        onChange={handleChange}
                        disabled={isEditMode}
                        error={!!errors.empCode}
                    />
                </FormField>

                <FormField label="Phone" required error={errors.phone}>
                    <Input
                        type="tel"
                        name="phone"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={handleChange}
                        error={!!errors.phone}
                    />
                </FormField>

                <FormField label="Department" required error={errors.departmentId}>
                    <Select
                        name="departmentId"
                        value={formData.departmentId}
                        onChange={handleDepartmentChange}
                        error={!!errors.departmentId}
                    >
                        <option value="">Select Department</option>
                        {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                                {department.departmentName}
                            </option>
                        ))}
                    </Select>
                </FormField>

                <FormField
                    label="Role / Designation"
                    required
                    error={errors.designationId}
                    hint={!formData.departmentId ? "Select a department first" : undefined}
                >
                    <Select
                        name="designationId"
                        value={formData.designationId}
                        onChange={handleChange}
                        disabled={!formData.departmentId}
                        error={!!errors.designationId}
                    >
                        <option value="">
                            {!formData.departmentId ? "Select department first" : "Select Designation"}
                        </option>
                        {designations.map((dest) => (
                            <option key={dest.id} value={dest.id}>
                                {dest.designationName || dest.name}
                            </option>
                        ))}
                    </Select>
                </FormField>

                <FormField
                    label="Reporting Manager"
                    required
                    error={errors.managerId}
                    hint={!formData.departmentId ? "Select a department first" : undefined}
                >
                    <Select
                        name="managerId"
                        value={formData.managerId}
                        onChange={handleChange}
                        disabled={!formData.departmentId}
                        error={!!errors.managerId}
                    >
                        <option value="">
                            {!formData.departmentId ? "Select department first" : "Select Reporting Manager"}
                        </option>
                        {managerOptions.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                                {emp.firstName} {emp.lastName} ({emp.employeeCode})
                            </option>
                        ))}
                    </Select>
                </FormField>
            </form>
        </Modal>
    );
};

export default AddEmployeeModal;
