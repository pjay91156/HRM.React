import React, { useEffect, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Building2
} from 'lucide-react';

import departmentService from '../services/departmemtService';
import { type Department } from "../models/Department";
import AddDepartmentModal from '../components/modals/AddDepartment';
import DeleteDepartmentModal from '../components/modals/DeleteDepartment';
import {
    Button,
    IconButton,
    Input,
    PageHeader,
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
} from "../components/ui";

const PAGE_SIZE = 10;

const DepartmentsTable: React.FC = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [addDepartmentLoading, setAddDepartmentLoading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
    const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
    const [page, setPage] = useState(1);

    const openAddModal = () => {
        setEditingDepartment(null);
        setIsModalOpen(true);
    };

    const openEditModal = (dep: Department) => {
        setEditingDepartment(dep);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingDepartment(null);
    };

    const handleAddDeparatmentSubmit = async (newDepartmentData: any) => {
        try {
            setAddDepartmentLoading(true);

            if (editingDepartment) {
                await departmentService.updateDepartment(editingDepartment.id, newDepartmentData);
            } else {
                await departmentService.addDepartment(newDepartmentData);
            }

            closeModal();
            await loadDepartments();
        } catch (error) {
            console.error(error);
        }
        finally {
            setAddDepartmentLoading(false);
        }
    };

    useEffect(() => {
        loadDepartments();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery]);

    const loadDepartments = async () => {
        try {
            setLoading(true);
            const response = await departmentService.getDepartments();
            setDepartments(response.data);
        } catch (error) {
            console.error("Error loading employees:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredDepartments = departments.filter(dep =>
        dep.departmentName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const paginatedDepartments = filteredDepartments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleDeleteClick = (dep: Department) => {
        setSelectedDepartment(dep);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedDepartment) return;

        try {
            setLoading(true);
            setIsDeleteModalOpen(false);

            await departmentService.deleteDepartment(selectedDepartment.id);

            loadDepartments();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setSelectedDepartment(null);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Departments"
                description="Manage and organize company business divisions"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Department
                    </Button>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search departments..."
                />
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Department Name</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedDepartments.map(dep => (
                            <TR key={dep.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{dep.departmentName}</div>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit department" onClick={() => openEditModal(dep)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete department" tone="danger" onClick={() => handleDeleteClick(dep)}>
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

            {!loading && filteredDepartments.length === 0 && (
                <EmptyState
                    icon={Building2}
                    title="No departments found"
                    description="Try adjusting your search terms or filters to find what you are looking for."
                />
            )}

            {filteredDepartments.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredDepartments.length} onPageChange={setPage} />
            )}

            <AddDepartmentModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onAddDepartment={handleAddDeparatmentSubmit}
                loading={addDepartmentLoading}
                editingDepartment={editingDepartment}
            />
            <DeleteDepartmentModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                departmentName={selectedDepartment?.departmentName ?? ""}
            />
        </div>
    );
};

export default DepartmentsTable;
