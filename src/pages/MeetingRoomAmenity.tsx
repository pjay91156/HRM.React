import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Sparkles
} from 'lucide-react';

import meetingRoomAmenityService from '../services/meetingRoomAmenityService';
import { type MeetingRoomAmenity, type MeetingRoomAmenityFormData } from "../models/MeetingRoomAmenity";
import AddMeetingRoomAmenityModal from '../components/modals/AddMeetingRoomAmenityModal';
import DeleteMeetingRoomAmenityModal from '../components/modals/DeleteMeetingRoomAmenityModal';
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

const MeetingRoomAmenityTable: React.FC = () => {
    const [amenities, setAmenities] = useState<MeetingRoomAmenity[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [page, setPage] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingAmenity, setEditingAmenity] = useState<MeetingRoomAmenity | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [amenityToDelete, setAmenityToDelete] = useState<MeetingRoomAmenity | null>(null);

    useEffect(() => {
        loadAmenities();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery]);

    const loadAmenities = async () => {
        try {
            setLoading(true);
            const response = await meetingRoomAmenityService.getAmenities();
            setAmenities(response.data || []);
        } catch (error) {
            console.error("Error loading amenities:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAmenities = amenities.filter(amenity =>
        amenity.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const paginatedAmenities = filteredAmenities.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const usedAmenityNames = useMemo(
        () =>
            amenities
                .filter((amenity) => amenity.id !== editingAmenity?.id)
                .map((amenity) => amenity.name.toLowerCase()),
        [amenities, editingAmenity]
    );

    const openAddModal = () => {
        setEditingAmenity(null);
        setIsModalOpen(true);
    };

    const openEditModal = (amenity: MeetingRoomAmenity) => {
        setEditingAmenity(amenity);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingAmenity(null);
    };

    const handleSubmitAmenity = async (data: MeetingRoomAmenityFormData) => {
        try {
            setSaving(true);

            if (editingAmenity) {
                await meetingRoomAmenityService.updateAmenity(editingAmenity.id, data);
            } else {
                await meetingRoomAmenityService.addAmenity(data);
            }

            closeModal();
            await loadAmenities();
        } catch (error) {
            console.error("Error saving amenity:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (amenity: MeetingRoomAmenity) => {
        setAmenityToDelete(amenity);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!amenityToDelete) return;

        try {
            setDeleting(true);
            await meetingRoomAmenityService.deleteAmenity(amenityToDelete.id);

            setIsDeleteModalOpen(false);
            setAmenityToDelete(null);
            await loadAmenities();
        } catch (error) {
            console.error("Error deleting amenity:", error);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Amenities"
                description="Manage the amenities available in your meeting rooms"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Amenity
                    </Button>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search amenities..."
                />
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Amenity Name</TH>
                            <TH>Description</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedAmenities.map(amenity => (
                            <TR key={amenity.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{amenity.name}</div>
                                </TD>
                                <TD>
                                    <div className="text-sm text-slate-500 dark:text-slate-400">{amenity.description || "—"}</div>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit amenity" onClick={() => openEditModal(amenity)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete amenity" tone="danger" onClick={() => handleDeleteClick(amenity)}>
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

            {!loading && filteredAmenities.length === 0 && (
                <EmptyState
                    icon={Sparkles}
                    title="No amenities found"
                    description="Try adjusting your search terms, or add a new amenity to get started."
                />
            )}

            {filteredAmenities.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredAmenities.length} onPageChange={setPage} />
            )}

            <AddMeetingRoomAmenityModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitAmenity}
                loading={saving}
                editingAmenity={editingAmenity}
                usedAmenityNames={usedAmenityNames}
            />
            <DeleteMeetingRoomAmenityModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                amenityName={amenityToDelete?.name ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default MeetingRoomAmenityTable;
