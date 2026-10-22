import React, { useEffect, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Briefcase
} from 'lucide-react';

import designationService from '../services/designationService';
import { type Designation } from "../models/Designation";
import AddDesignationModal from '../components/modals/AddDesignation';
import DeleteDesignationModal from '../components/modals/DeleteDesignationModal';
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
} from "../components/ui";

const PAGE_SIZE = 10;

const DesignationsTable: React.FC = () => {
    const [designations, setDesignations] = useState<Designation[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [addDesignationLoading, setAddDesignationLoading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [selectedDesignation, setSelectedDesignation] = useState<Designation | null>(null);
    const [editingDesignation, setEditingDesignation] = useState<Designation | null>(null);
    const [page, setPage] = useState(1);

    const openAddModal = () => {
        setEditingDesignation(null);
        setIsModalOpen(true);
    };

    const openEditModal = (des: Designation) => {
        setEditingDesignation(des);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingDesignation(null);
    };

    const handleAddDesignationSubmit = async (newDesignationData: any) => {
        try {
            setAddDesignationLoading(true);

            if (editingDesignation) {
                await designationService.updateDesignation(editingDesignation.id, newDesignationData);
            } else {
                await designationService.addDesignation(newDesignationData);
            }

            closeModal();
            await loadDesignations();
        } catch (error) {
            console.error(error);
        } finally {
            setAddDesignationLoading(false);
        }
    };

    useEffect(() => {
        loadDesignations();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery, selectedDepartment]);

    const loadDesignations = async () => {
        try {
            setLoading(true);
            const response = await designationService.getAllDesignations();
            setDesignations(response.data);
        } catch (error) {
            console.error("Error loading designations:", error);
        } finally {
            setLoading(false);
        }
    };

    const uniqueDepartments = Array.from(
        new Set(
            designations
                .map((des) => des.departmentName)
                .filter(Boolean)
        )
    );

    const filteredDesignations = designations.filter(des => {
        const matchesSearch = des.designationName?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDepartment = selectedDepartment === "" || des.departmentName === selectedDepartment;
        return matchesSearch && matchesDepartment;
    });

    const paginatedDesignations = filteredDesignations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleDeleteClick = (des: Designation) => {
        setSelectedDesignation(des);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedDesignation) return;
        try {
            setLoading(true);
            setIsDeleteModalOpen(false);
            await designationService.deleteDesignation(selectedDesignation.id);
            loadDesignations();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setSelectedDesignation(null);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Designations"
                description="Manage and organize company job titles and roles"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Designation
                    </Button>
                }
            />

            {/* CONTROLS (SEARCH & FILTER) */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="flex-1 md:max-w-sm">
                    <Input
                        leftIcon={<Search size={16} />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search designations..."
                    />
                </div>

                <div className="md:w-56">
                    <Select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                    >
                        <option value="">All</option>
                        {uniqueDepartments.map((dept) => (
                            <option key={dept} value={dept}>
                                {dept}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Designation Title</TH>
                            <TH>Department</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedDesignations.map(des => (
                            <TR key={des.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{des.designationName}</div>
                                </TD>
                                <TD>
                                    <StatusBadge status={des.departmentName || 'N/A'} tone="neutral" />
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit designation" onClick={() => openEditModal(des)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete designation" tone="danger" onClick={() => handleDeleteClick(des)}>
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

            {!loading && filteredDesignations.length === 0 && (
                <EmptyState
                    icon={Briefcase}
                    title="No designations found"
                    description="Try adjusting your search terms or filters to find what you are looking for."
                />
            )}

            {filteredDesignations.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredDesignations.length} onPageChange={setPage} />
            )}

            <AddDesignationModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onAddDesignation={handleAddDesignationSubmit}
                loading={addDesignationLoading}
                editingDesignation={editingDesignation}
            />
            <DeleteDesignationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                designationName={selectedDesignation?.designationName ?? ""}
            />
        </div>
    );
};

export default DesignationsTable;
