import React, { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Edit2, CalendarRange } from 'lucide-react';
import leaveTypeService from '../services/leaveTypeService';
import { type LeaveTypeResponse, type LeaveTypeFormData } from "../models/LeaveType";
import AddLeaveTypeModal from '../components/modals/AddLeaveTypeModal';
import DeleteLeaveTypeModal from '../components/modals/DeleteLeaveTypeModal';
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

const LeaveTypes: React.FC = () => {
    const [leaveTypes, setLeaveTypes] = useState<LeaveTypeResponse[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selected, setSelected] = useState<LeaveTypeResponse | null>(null);
    const [editingLeaveType, setEditingLeaveType] = useState<LeaveTypeResponse | null>(null);
    const [page, setPage] = useState(1);

    const openAddModal = () => {
        setEditingLeaveType(null);
        setIsAddModalOpen(true);
    };

    const openEditModal = (lt: LeaveTypeResponse) => {
        setEditingLeaveType(lt);
        setIsAddModalOpen(true);
    };

    const closeModal = () => {
        setIsAddModalOpen(false);
        setEditingLeaveType(null);
    };

    useEffect(() => { loadLeaveTypes(); }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery]);

    const loadLeaveTypes = async () => {
        try {
            setLoading(true);
            const response = await leaveTypeService.getLeaveTypes();
            setLeaveTypes(response.data || []);
        } catch (error) {
            console.error("Error loading leave types:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (data: LeaveTypeFormData) => {
        if (editingLeaveType) {
            await leaveTypeService.updateLeaveType(editingLeaveType.id, data);
        } else {
            await leaveTypeService.addLeaveType(data);
        }
        closeModal();
        loadLeaveTypes();
    };

    const handleConfirmDelete = async () => {
        if (!selected) return;
        await leaveTypeService.deleteLeaveType(selected.id);
        setIsDeleteModalOpen(false);
        loadLeaveTypes();
    };

    const filteredLeaveTypes = leaveTypes.filter(lt =>
        lt.leaveName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lt.leaveCode?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const paginatedLeaveTypes = filteredLeaveTypes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Leave Types"
                description="Manage and configure your leave policies"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Leave Type
                    </Button>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name or code..."
                />
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Leave Type</TH>
                            <TH>Code</TH>
                            <TH>Description</TH>
                            <TH>Default Days</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedLeaveTypes.map(lt => (
                            <TR key={lt.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100">{lt.leaveName}</div>
                                </TD>
                                <TD className="font-mono">{lt.leaveCode}</TD>
                                <TD>{lt.description}</TD>
                                <TD>{lt.defaultDays}</TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit leave type" onClick={() => openEditModal(lt)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton
                                            label="Delete leave type"
                                            tone="danger"
                                            onClick={() => { setSelected(lt); setIsDeleteModalOpen(true); }}
                                        >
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

            {!loading && filteredLeaveTypes.length === 0 && (
                <EmptyState
                    icon={CalendarRange}
                    title="No leave types found"
                    description="Try adjusting your search terms to find what you are looking for."
                />
            )}

            {filteredLeaveTypes.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredLeaveTypes.length} onPageChange={setPage} />
            )}

            <AddLeaveTypeModal
                isOpen={isAddModalOpen}
                onClose={closeModal}
                onAddLeaveType={handleAdd}
                loading={false}
                editingLeaveType={editingLeaveType}
            />
            <DeleteLeaveTypeModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                leaveTypeName={selected?.leaveName || ""}
            />
        </div>
    );
};

export default LeaveTypes;
