import { Edit2, Plus, Search, Trash2, ListOrdered } from "lucide-react";
import React, { useEffect, useMemo, useState } from 'react';
import AddPerformanceRatingModal from "../components/modals/AddPerformanceRatingModal";
import DeletePerformanceRatingModal from "../components/modals/DeletePerformanceRatingModal";
import StarRating from "../components/common/StarRating";
import performanceRatingService from "../services/performanceRatingService";
import { type PerformanceRating, type PerformanceRatingFormData } from "../models/PerformanceRating";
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

const PerformanceRatingPage: React.FC = () => {
    const [ratings, setRatings] = useState<PerformanceRating[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingRating, setEditingRating] = useState<PerformanceRating | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [ratingToDelete, setRatingToDelete] = useState<PerformanceRating | null>(null);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadRatings();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [search]);

    const loadRatings = async () => {
        try {
            setLoading(true);
            const response = await performanceRatingService.getPerformanceRatings();
            setRatings(response.data || []);
        } catch (error) {
            console.error("Error loading performance ratings:", error);
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingRating(null);
        setIsModalOpen(true);
    };

    const openEditModal = (rating: PerformanceRating) => {
        setEditingRating(rating);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingRating(null);
    };

    const handleSubmitRating = async (data: PerformanceRatingFormData) => {
        try {
            setSaving(true);

            if (editingRating) {
                await performanceRatingService.updatePerformanceRating(editingRating.id, data);
            } else {
                await performanceRatingService.addPerformanceRating(data);
            }

            closeModal();
            await loadRatings();
        } catch (error) {
            console.error("Error saving performance rating:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (rating: PerformanceRating) => {
        setRatingToDelete(rating);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!ratingToDelete) return;

        try {
            setDeleting(true);
            await performanceRatingService.deletePerformanceRating(ratingToDelete.id);

            setIsDeleteModalOpen(false);
            setRatingToDelete(null);
            await loadRatings();
        } catch (error) {
            console.error("Error deleting performance rating:", error);
        } finally {
            setDeleting(false);
        }
    };

    const filteredRatings = useMemo(() => {
        return ratings
            .filter((rating) =>
                rating.ratingName.toLowerCase().includes(search.toLowerCase())
            )
            .sort((a, b) => a.displayOrder - b.displayOrder);
    }, [ratings, search]);

    const paginatedRatings = filteredRatings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Performance Ratings"
                description="Define the rating scale used to evaluate employee performance"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Rating
                    </Button>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    placeholder="Search ratings by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Order</TH>
                            <TH>Rating</TH>
                            <TH>Description</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedRatings.map((rating) => (
                            <TR key={rating.id}>
                                <TD>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        <ListOrdered size={12} />
                                        #{rating.displayOrder}
                                    </span>
                                </TD>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100">{rating.ratingName}</div>
                                    <StarRating value={rating.rating} size={16} className="mt-1" />
                                </TD>
                                <TD className="max-w-sm">
                                    <p className="line-clamp-2 text-slate-500 dark:text-slate-400">
                                        {rating.description || "No description provided."}
                                    </p>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit rating" onClick={() => openEditModal(rating)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete rating" tone="danger" onClick={() => handleDeleteClick(rating)}>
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

            {!loading && filteredRatings.length === 0 && (
                <EmptyState
                    icon={ListOrdered}
                    title="No performance ratings found"
                    description="Try adjusting your search, or add a new rating to the scale."
                />
            )}

            {filteredRatings.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredRatings.length} onPageChange={setPage} />
            )}

            <AddPerformanceRatingModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitRating}
                loading={saving}
                editingRating={editingRating}
            />

            <DeletePerformanceRatingModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                ratingName={ratingToDelete?.ratingName ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default PerformanceRatingPage;
