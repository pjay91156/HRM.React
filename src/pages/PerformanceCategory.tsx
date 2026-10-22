import { ArrowLeft, Edit2, ListOrdered, Plus, Trash2, LayoutGrid, Sparkles } from "lucide-react";
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import AddPerformanceCategoryModal from "../components/modals/AddPerformanceCategoryModal";
import DeletePerformanceCategoryModal from "../components/modals/DeletePerformanceCategoryModal";
import performanceCategoryService from "../services/performanceCategoryService";
import performanceTemplateService from "../services/performanceTemplateService";
import { type PerformanceCategory, type PerformanceCategoryFormData } from "../models/PerformanceCategory";
import { type PerformanceTemplate } from "../models/PerformanceTemplate";
import {
    Button,
    Card,
    IconButton,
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

const MAX_TOTAL_WEIGHTAGE = 100;
const PAGE_SIZE = 10;

const PerformanceCategoryPage: React.FC = () => {
    const { templateId } = useParams<{ templateId: string }>();
    const navigate = useNavigate();

    const [template, setTemplate] = useState<PerformanceTemplate | null>(null);
    const [categories, setCategories] = useState<PerformanceCategory[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingCategory, setEditingCategory] = useState<PerformanceCategory | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [categoryToDelete, setCategoryToDelete] = useState<PerformanceCategory | null>(null);

    const [page, setPage] = useState(1);

    useEffect(() => {
        if (templateId) {
            loadData(templateId);
        }
    }, [templateId]);

    const loadData = async (id: string) => {
        try {
            setLoading(true);
            const [templateResponse, categoriesResponse] = await Promise.all([
                performanceTemplateService.getPerformanceTemplateById(id),
                performanceCategoryService.getPerformanceCategoriesByTemplate(id)
            ]);
            setTemplate(templateResponse.data ?? null);
            setCategories(categoriesResponse.data || []);
        } catch (error) {
            console.error("Error loading performance categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const sortedCategories = useMemo(
        () => [...categories].sort((a, b) => a.displayOrder - b.displayOrder),
        [categories]
    );

    const paginatedCategories = sortedCategories.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const totalWeightage = useMemo(
        () => categories.reduce((sum, category) => sum + category.weightage, 0),
        [categories]
    );

    const remainingWeightage = useMemo(() => {
        const excludingEditing = editingCategory
            ? totalWeightage - editingCategory.weightage
            : totalWeightage;

        return Math.max(0, Math.round((MAX_TOTAL_WEIGHTAGE - excludingEditing) * 100) / 100);
    }, [totalWeightage, editingCategory]);

    const usedCategoryNames = useMemo(
        () =>
            categories
                .filter((category) => category.id !== editingCategory?.id)
                .map((category) => category.categoryName.toLowerCase()),
        [categories, editingCategory]
    );

    const usedDisplayOrders = useMemo(
        () =>
            categories
                .filter((category) => category.id !== editingCategory?.id)
                .map((category) => category.displayOrder),
        [categories, editingCategory]
    );

    const canAddCategory = totalWeightage < MAX_TOTAL_WEIGHTAGE;

    const openAddModal = () => {
        setEditingCategory(null);
        setIsModalOpen(true);
    };

    const openEditModal = (category: PerformanceCategory) => {
        setEditingCategory(category);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCategory(null);
    };

    const handleSubmitCategory = async (data: PerformanceCategoryFormData) => {
        if (!templateId) return;

        try {
            setSaving(true);

            if (editingCategory) {
                await performanceCategoryService.updatePerformanceCategory(editingCategory.id, data);
            } else {
                await performanceCategoryService.addPerformanceCategory(templateId, data);
            }

            closeModal();
            await loadData(templateId);
        } catch (error) {
            console.error("Error saving performance category:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (category: PerformanceCategory) => {
        setCategoryToDelete(category);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!categoryToDelete || !templateId) return;

        try {
            setDeleting(true);
            await performanceCategoryService.deletePerformanceCategory(categoryToDelete.id);

            setIsDeleteModalOpen(false);
            setCategoryToDelete(null);
            await loadData(templateId);
        } catch (error) {
            console.error("Error deleting performance category:", error);
        } finally {
            setDeleting(false);
        }
    };

    const weightageBarColor =
        totalWeightage >= MAX_TOTAL_WEIGHTAGE ? "bg-emerald-500" : "bg-primary-500";

    return (
        <div className="space-y-6">
            <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={16} />}
                onClick={() => navigate("/performance-templates")}
                className="-ml-3"
            >
                Back to Templates
            </Button>

            <PageHeader
                title={template ? template.templateName : "Skill Categories"}
                description={
                    template
                        ? `Define skill categories and weightage for ${template.departmentName}`
                        : "Define skill categories and their weightage for this template"
                }
                actions={
                    <div className="flex flex-col items-end gap-1">
                        <Button
                            variant="primary"
                            leftIcon={<Plus size={16} />}
                            onClick={openAddModal}
                            disabled={!canAddCategory}
                            title={!canAddCategory ? "Weightage is fully allocated (100%)" : undefined}
                        >
                            Add Category
                        </Button>
                        {!loading && !canAddCategory && categories.length > 0 && (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                Weightage fully allocated
                            </span>
                        )}
                    </div>
                }
            />

            {/* WEIGHTAGE SUMMARY */}
            <Card>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total Weightage Allocated</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {totalWeightage}% / {MAX_TOTAL_WEIGHTAGE}%
                    </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-300 ${weightageBarColor}`}
                        style={{ width: `${Math.min(totalWeightage, MAX_TOTAL_WEIGHTAGE)}%` }}
                    />
                </div>
            </Card>

            {/* CATEGORY LIST */}
            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Order</TH>
                            <TH>Category</TH>
                            <TH>Weightage</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedCategories.map((category) => (
                            <TR key={category.id}>
                                <TD>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        <ListOrdered size={12} />
                                        #{category.displayOrder}
                                    </span>
                                </TD>
                                <TD>
                                    <span className="font-medium text-slate-900 dark:text-slate-100">{category.categoryName}</span>
                                </TD>
                                <TD>
                                    <span className="font-semibold text-slate-600 dark:text-slate-300">{category.weightage}%</span>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton
                                            label="Manage skills"
                                            tone="primary"
                                            onClick={() => navigate(`/performance-templates/${templateId}/categories/${category.id}/skills`)}
                                        >
                                            <Sparkles size={15} />
                                        </IconButton>
                                        <IconButton label="Edit category" onClick={() => openEditModal(category)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete category" tone="danger" onClick={() => handleDeleteClick(category)}>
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

            {!loading && sortedCategories.length === 0 && (
                <EmptyState
                    icon={LayoutGrid}
                    title="No skill categories yet"
                    description="Add a category and assign it a weightage to build out this template."
                />
            )}

            {sortedCategories.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={sortedCategories.length} onPageChange={setPage} />
            )}

            <AddPerformanceCategoryModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitCategory}
                loading={saving}
                editingCategory={editingCategory}
                remainingWeightage={remainingWeightage}
                usedCategoryNames={usedCategoryNames}
                usedDisplayOrders={usedDisplayOrders}
            />

            <DeletePerformanceCategoryModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                categoryName={categoryToDelete?.categoryName ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default PerformanceCategoryPage;
