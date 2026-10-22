import React, { useEffect, useState } from 'react';
import {
    Plus,
    Search,
    Mail,
    Phone,
    Edit2,
    Trash2,
    ShieldCheck,
    ShieldMinus,
    Users
} from 'lucide-react';

import employeeService from '../services/employeeService';
import profileService from '../services/profileService';
import departmentService from '../services/departmemtService';
import { type EmployeeResponse } from "../models/Employee";
import AddEmployeeModal from '../components/modals/AddEmployeeModal';
import DeleteEmployeeModal from '../components/modals/DeleteEmployeeModal';
import {
    Button,
    IconButton,
    Input,
    Select,
    PageHeader,
    StatusBadge,
    EmptyState,
    TableContainer,
    Table,
    THead,
    TH,
    TBody,
    TR,
    TD,
    TableLoadingOverlay,
    Pagination,
    type BadgeTone,
} from "../components/ui";

const ROLE_TONE: Record<EmployeeResponse["role"], BadgeTone> = {
    Employee: "neutral",
    Admin: "primary",
    SuperAdmin: "warning",
};

const PAGE_SIZE = 10;

const EmployeesTable: React.FC = () => {
    const [employees, setEmployees] = useState<EmployeeResponse[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [departments, setDepartments] = useState<{ id: string; departmentName: string }[]>([]);
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [addEmployeeLoading, setAddEmployeeLoading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeResponse | null>(null);
    const [editingEmployee, setEditingEmployee] = useState<EmployeeResponse | null>(null);
    const [currentEmployeeId, setCurrentEmployeeId] = useState<string | null>(null);
    const [currentRole, setCurrentRole] = useState<"Employee" | "Admin" | "SuperAdmin" | null>(null);
    const [roleChangingId, setRoleChangingId] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const openAddModal = () => {
        setEditingEmployee(null);
        setIsModalOpen(true);
    };

    const openEditModal = (emp: EmployeeResponse) => {
        setEditingEmployee(emp);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingEmployee(null);
    };

    const handleAddEmployeeSubmit = async (newEmployeeData: any) => {
        try {
            setAddEmployeeLoading(true);

            if (editingEmployee) {
                await employeeService.updateEmployee(editingEmployee.id, newEmployeeData);
            } else {
                await employeeService.addEmployee(newEmployeeData);
            }

            closeModal();
            await loadEmployees();
        } catch (error) {
            console.error(error);
        }
        finally {
            setAddEmployeeLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
        loadCurrentProfile();
        departmentService
            .getDepartments()
            .then((response) => setDepartments(response.data ?? []))
            .catch((error) => console.error(error));
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery, departmentFilter]);

    const loadCurrentProfile = async () => {
        try {
            const response = await profileService.getMyProfile();
            if (response.success) {
                setCurrentEmployeeId(response.data.employeeId);
                setCurrentRole(response.data.role);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleRoleChange = async (emp: EmployeeResponse, role: "Employee" | "Admin") => {
        setRoleChangingId(emp.id);
        try {
            const response = await employeeService.updateEmployeeRole(emp.id, role);
            if (response.success) {
                await loadEmployees();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setRoleChangingId(null);
        }
    };

    // Who can act on a given row, per the role rules:
    // - Employee actor: no role actions at all.
    // - Admin actor: can promote Employees to Admin, and can only demote their own Admin role (self).
    // - Super Admin actor: can promote Employees to Admin, and demote any Admin (including others) to Employee.
    // - Super Admin rows are never changeable by anyone.
    const getRoleAction = (emp: EmployeeResponse): { label: string; onClick: () => void } | null => {
        if (!currentRole || currentRole === "Employee") return null;
        if (emp.role === "SuperAdmin") return null;

        const isSelf = emp.id === currentEmployeeId;

        if (emp.role === "Employee") {
            return { label: "Promote to Admin", onClick: () => handleRoleChange(emp, "Admin") };
        }

        if (emp.role === "Admin") {
            if (isSelf || currentRole === "SuperAdmin") {
                return { label: "Demote to Employee", onClick: () => handleRoleChange(emp, "Employee") };
            }
        }

        return null;
    };

    const loadEmployees = async () => {
        try {
            setLoading(true);
            const response = await employeeService.getEmployees();
            setEmployees(response.data);
        } catch (error) {
            console.error("Error loading employees:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEmployees = employees.filter(emp =>
        (!departmentFilter || emp.departmentId === departmentFilter) && (
            emp.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.departmentName?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const paginatedEmployees = filteredEmployees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleDeleteClick = (emp: EmployeeResponse) => {
        setSelectedEmployee(emp);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedEmployee) return;

        try {
            setLoading(true);
            setIsDeleteModalOpen(false);

            await employeeService.deleteEmployee(selectedEmployee.id);

            loadEmployees();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setSelectedEmployee(null);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Employees"
                description="Manage and organize your team members"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Employee
                    </Button>
                }
            />

            {/* SEARCH & FILTERS */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="sm:w-full sm:max-w-sm">
                    <Input
                        leftIcon={<Search size={16} />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name, email or department..."
                    />
                </div>
                <div className="sm:w-56">
                    <Select
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                        aria-label="Filter by department"
                    >
                        <option value="">All Departments</option>
                        {departments.map((dept) => (
                            <option key={dept.id} value={dept.id}>{dept.departmentName}</option>
                        ))}
                    </Select>
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Employee</TH>
                            <TH>Contact</TH>
                            <TH>Department</TH>
                            <TH>Designation</TH>
                            <TH>Role</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedEmployees.map(emp => (
                            <TR key={emp.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{emp.firstName} {emp.lastName}</div>
                                    <div className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">{emp.employeeCode || "N/A"}</div>
                                </TD>
                                <TD>
                                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                        <Mail size={14} className="text-slate-400 dark:text-slate-500" />
                                        <span>{emp.email}</span>
                                    </div>
                                    {emp.phone && (
                                        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 mt-1">
                                            <Phone size={13} className="text-slate-300" />
                                            <span>{emp.phone}</span>
                                        </div>
                                    )}
                                </TD>
                                <TD>
                                    <StatusBadge status={emp.departmentName} tone="primary" />
                                </TD>
                                <TD>
                                    <StatusBadge status={emp.designationName} tone="neutral" />
                                </TD>
                                <TD>
                                    <StatusBadge
                                        status={emp.role === "SuperAdmin" ? "Super Admin" : emp.role}
                                        tone={ROLE_TONE[emp.role]}
                                    />
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        {getRoleAction(emp) && (
                                            <IconButton
                                                label={getRoleAction(emp)!.label}
                                                tone="primary"
                                                disabled={roleChangingId === emp.id}
                                                onClick={getRoleAction(emp)!.onClick}
                                            >
                                                {emp.role === "Admin" ? <ShieldMinus size={15} /> : <ShieldCheck size={15} />}
                                            </IconButton>
                                        )}
                                        <IconButton label="Edit employee" onClick={() => openEditModal(emp)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete employee" tone="danger" onClick={() => handleDeleteClick(emp)}>
                                            <Trash2 size={15} />
                                        </IconButton>
                                    </div>
                                </TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && filteredEmployees.length === 0 && (
                <EmptyState
                    icon={Users}
                    title="No employees found"
                    description="Try adjusting your search terms or filters to find what you are looking for."
                />
            )}

            {filteredEmployees.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredEmployees.length} onPageChange={setPage} />
            )}

            <AddEmployeeModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onAddEmployee={handleAddEmployeeSubmit}
                loading={addEmployeeLoading}
                editingEmployee={editingEmployee}
            />
            <DeleteEmployeeModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                employeeName={selectedEmployee ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}` : ""}
            />
        </div>
    );
};

export default EmployeesTable;
