import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    DoorOpen,
    Users
} from 'lucide-react';

import meetingRoomService from '../services/meetingRoomService';
import floorService from '../services/floorService';
import { type MeetingRoom, type MeetingRoomFormData } from "../models/MeetingRoom";
import { type Floor } from "../models/Floor";
import AddMeetingRoomModal from '../components/modals/AddMeetingRoomModal';
import DeleteMeetingRoomModal from '../components/modals/DeleteMeetingRoomModal';
import {
    Button,
    IconButton,
    Input,
    Select,
    StatusBadge,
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

const MeetingRoomsTable: React.FC = () => {
    const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
    const [floors, setFloors] = useState<Floor[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFloorId, setSelectedFloorId] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [page, setPage] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingRoom, setEditingRoom] = useState<MeetingRoom | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [roomToDelete, setRoomToDelete] = useState<MeetingRoom | null>(null);

    useEffect(() => {
        loadFloors();
        loadMeetingRooms();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [searchQuery, selectedFloorId]);

    const loadFloors = async () => {
        try {
            const response = await floorService.getFloors();
            setFloors(response.data || []);
        } catch (error) {
            console.error("Error loading floors:", error);
        }
    };

    const loadMeetingRooms = async () => {
        try {
            setLoading(true);
            const response = await meetingRoomService.getMeetingRooms();
            setMeetingRooms(response.data || []);
        } catch (error) {
            console.error("Error loading meeting rooms:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredRooms = meetingRooms.filter(room => {
        const matchesSearch = room.name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFloor = selectedFloorId === "" || room.floorId === selectedFloorId;
        return matchesSearch && matchesFloor;
    });

    const paginatedRooms = filteredRooms.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const usedRoomNamesByFloor = useMemo(() => {
        const map: Record<string, string[]> = {};
        meetingRooms
            .filter((room) => room.id !== editingRoom?.id)
            .forEach((room) => {
                if (!map[room.floorId]) map[room.floorId] = [];
                map[room.floorId].push(room.name.toLowerCase());
            });
        return map;
    }, [meetingRooms, editingRoom]);

    const openAddModal = () => {
        setEditingRoom(null);
        setIsModalOpen(true);
    };

    const openEditModal = (room: MeetingRoom) => {
        setEditingRoom(room);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingRoom(null);
    };

    const handleSubmitRoom = async (data: MeetingRoomFormData) => {
        try {
            setSaving(true);

            if (editingRoom) {
                await meetingRoomService.updateMeetingRoom(editingRoom.id, data);
            } else {
                await meetingRoomService.addMeetingRoom(data);
            }

            closeModal();
            await loadMeetingRooms();
        } catch (error) {
            console.error("Error saving meeting room:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (room: MeetingRoom) => {
        setRoomToDelete(room);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!roomToDelete) return;

        try {
            setDeleting(true);
            await meetingRoomService.deleteMeetingRoom(roomToDelete.id);

            setIsDeleteModalOpen(false);
            setRoomToDelete(null);
            await loadMeetingRooms();
        } catch (error) {
            console.error("Error deleting meeting room:", error);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Meeting Rooms"
                description="Manage meeting rooms, their capacity and amenities"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Meeting Room
                    </Button>
                }
            />

            {/* CONTROLS */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="flex-1 sm:max-w-sm">
                    <Input
                        leftIcon={<Search size={16} />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search meeting rooms..."
                    />
                </div>

                <div className="min-w-[220px]">
                    <Select
                        value={selectedFloorId}
                        onChange={(e) => setSelectedFloorId(e.target.value)}
                    >
                        <option value="">All Floors</option>
                        {floors.map((floor) => (
                            <option key={floor.id} value={floor.id}>{floor.name}</option>
                        ))}
                    </Select>
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Room Name</TH>
                            <TH>Floor</TH>
                            <TH>Capacity</TH>
                            <TH>Amenities</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedRooms.map(room => (
                            <TR key={room.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{room.name}</div>
                                    {room.description && (
                                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{room.description}</div>
                                    )}
                                </TD>
                                <TD>
                                    <StatusBadge status={room.floorName || 'N/A'} tone="neutral" />
                                </TD>
                                <TD>
                                    <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                                        <Users size={14} className="text-slate-400 dark:text-slate-500" />
                                        {room.capacity}
                                    </div>
                                </TD>
                                <TD>
                                    {room.amenities.length === 0 ? (
                                        <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
                                    ) : (
                                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                                            {room.amenities.map((amenity) => (
                                                <StatusBadge key={amenity.id} status={amenity.name} tone="primary" />
                                            ))}
                                        </div>
                                    )}
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit meeting room" onClick={() => openEditModal(room)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete meeting room" tone="danger" onClick={() => handleDeleteClick(room)}>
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

            {!loading && filteredRooms.length === 0 && (
                <EmptyState
                    icon={DoorOpen}
                    title="No meeting rooms found"
                    description="Try adjusting your search or floor filter, or add a new meeting room to get started."
                />
            )}

            {filteredRooms.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredRooms.length} onPageChange={setPage} />
            )}

            <AddMeetingRoomModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitRoom}
                loading={saving}
                editingRoom={editingRoom}
                usedRoomNamesByFloor={usedRoomNamesByFloor}
            />
            <DeleteMeetingRoomModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                roomName={roomToDelete?.name ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default MeetingRoomsTable;
