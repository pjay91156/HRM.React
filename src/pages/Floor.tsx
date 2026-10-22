import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Layers3
} from 'lucide-react';

import floorService from '../services/floorService';
import { type Floor, type FloorFormData } from "../models/Floor";
import AddFloorModal from '../components/modals/AddFloorModal';
import DeleteFloorModal from '../components/modals/DeleteFloorModal';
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

const FloorsTable: React.FC = () => {
    const [floors, setFloors] = useState<Floor[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [page, setPage] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingFloor, setEditingFloor] = useState<Floor | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [floorToDelete, setFloorToDelete] = useState<Floor | null>(null);

    useEffect(() => {
        loadFloors();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery]);

    const loadFloors = async () => {
        try {
            setLoading(true);
            const response = await floorService.getFloors();
            setFloors(response.data || []);
        } catch (error) {
            console.error("Error loading floors:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredFloors = floors.filter(floor =>
        floor.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const paginatedFloors = filteredFloors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const usedFloorNames = useMemo(
        () =>
            floors
                .filter((floor) => floor.id !== editingFloor?.id)
                .map((floor) => floor.name.toLowerCase()),
        [floors, editingFloor]
    );

    const openAddModal = () => {
        setEditingFloor(null);
        setIsModalOpen(true);
    };

    const openEditModal = (floor: Floor) => {
        setEditingFloor(floor);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingFloor(null);
    };

    const handleSubmitFloor = async (data: FloorFormData) => {
        try {
            setSaving(true);

            if (editingFloor) {
                await floorService.updateFloor(editingFloor.id, data);
            } else {
                await floorService.addFloor(data);
            }

            closeModal();
            await loadFloors();
        } catch (error) {
            console.error("Error saving floor:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (floor: Floor) => {
        setFloorToDelete(floor);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!floorToDelete) return;

        try {
            setDeleting(true);
            await floorService.deleteFloor(floorToDelete.id);

            setIsDeleteModalOpen(false);
            setFloorToDelete(null);
            await loadFloors();
        } catch (error) {
            console.error("Error deleting floor:", error);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Floors"
                description="Manage the office floors available for meeting room bookings"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Floor
                    </Button>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search floors..."
                />
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Floor Name</TH>
                            <TH>Description</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedFloors.map(floor => (
                            <TR key={floor.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{floor.name}</div>
                                </TD>
                                <TD>
                                    <div className="text-sm text-slate-500 dark:text-slate-400">{floor.description || "—"}</div>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit floor" onClick={() => openEditModal(floor)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete floor" tone="danger" onClick={() => handleDeleteClick(floor)}>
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

            {!loading && filteredFloors.length === 0 && (
                <EmptyState
                    icon={Layers3}
                    title="No floors found"
                    description="Try adjusting your search terms, or add a new floor to get started."
                />
            )}

            {filteredFloors.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredFloors.length} onPageChange={setPage} />
            )}

            <AddFloorModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitFloor}
                loading={saving}
                editingFloor={editingFloor}
                usedFloorNames={usedFloorNames}
            />
            <DeleteFloorModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                floorName={floorToDelete?.name ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default FloorsTable;
