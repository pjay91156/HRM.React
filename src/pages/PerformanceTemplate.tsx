import { Edit2, Plus, Search, Trash2, FileStack, LayoutGrid } from "lucide-react";
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from "react-router-dom";
import AddPerformanceTemplateModal from "../components/modals/AddPerformanceTemplateModal";
import DeletePerformanceTemplateModal from "../components/modals/DeletePerformanceTemplateModal";
import Loader from "../components/common/Loader";
import performanceTemplateService from "../services/performanceTemplateService";
import departmentService from "../services/departmemtService";
import { type PerformanceTemplate, type PerformanceTemplateFormData } from "../models/PerformanceTemplate";
import { type Department } from "../models/Department";
import { Button, Card, Input, PageHeader, StatusBadge, EmptyState, Pagination } from "../components/ui";

const PAGE_SIZE = 10;

const PerformanceTemplatePage: React.FC = () => {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState<PerformanceTemplate[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingTemplate, setEditingTemplate] = useState<PerformanceTemplate | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [templateToDelete, setTemplateToDelete] = useState<PerformanceTemplate | null>(null);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [search]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [templatesResponse, departmentsResponse] = await Promise.all([
                performanceTemplateService.getPerformanceTemplates(),
                departmentService.getDepartments()
            ]);
            setTemplates(templatesResponse.data || []);
            setDepartments(departmentsResponse.data || []);
        } catch (error) {
            console.error("Error loading performance templates:", error);
        } finally {
            setLoading(false);
        }
    };

    const usedDepartmentIds = useMemo(
        () => new Set(templates.map((template) => template.departmentId)),
        [templates]
    );

    const availableDepartments = useMemo(() => {
        return departments.filter(
            (department) =>
                !usedDepartmentIds.has(department.id) ||
                department.id === editingTemplate?.departmentId
        );
    }, [departments, usedDepartmentIds, editingTemplate]);

    const canAddTemplate = availableDepartments.length > 0;

    const openAddModal = () => {
        setEditingTemplate(null);
        setIsModalOpen(true);
    };

    const openEditModal = (template: PerformanceTemplate) => {
        setEditingTemplate(template);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTemplate(null);
    };

    const handleSubmitTemplate = async (data: PerformanceTemplateFormData) => {
        try {
            setSaving(true);

            if (editingTemplate) {
                await performanceTemplateService.updatePerformanceTemplate(editingTemplate.id, data);
            } else {
                await performanceTemplateService.addPerformanceTemplate(data);
            }

            closeModal();
            await loadData();
        } catch (error) {
            console.error("Error saving performance template:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (template: PerformanceTemplate) => {
        setTemplateToDelete(template);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!templateToDelete) return;

        try {
            setDeleting(true);
            await performanceTemplateService.deletePerformanceTemplate(templateToDelete.id);

            setIsDeleteModalOpen(false);
            setTemplateToDelete(null);
            await loadData();
        } catch (error) {
            console.error("Error deleting performance template:", error);
        } finally {
            setDeleting(false);
        }
    };

    const filteredTemplates = useMemo(() => {
        return templates
            .filter(
                (template) =>
                    template.templateName.toLowerCase().includes(search.toLowerCase()) ||
                    template.departmentName.toLowerCase().includes(search.toLowerCase())
            )
            .sort((a, b) => a.departmentName.localeCompare(b.departmentName));
    }, [templates, search]);

    const paginatedTemplates = filteredTemplates.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Performance Templates"
                description="Assign one performance review template per department"
                actions={
                    <div className="flex flex-col items-end gap-1">
                        <Button
                            variant="primary"
                            leftIcon={<Plus size={16} />}
                            onClick={openAddModal}
                            disabled={!canAddTemplate}
                            title={!canAddTemplate ? "Every department already has a template" : undefined}
                        >
                            Add Template
                        </Button>
                        {!loading && !canAddTemplate && departments.length > 0 && (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                All departments already have a template
                            </span>
                        )}
                    </div>
                }
            />

            {/* SEARCH */}
            <div className="sm:max-w-sm">
                <Input
                    leftIcon={<Search size={16} />}
                    placeholder="Search templates by name or department..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* CARDS GRID */}
            <div className="relative min-h-[200px]">
                {loading && (
                    <div className="absolute inset-0 z-40 flex items-center justify-center rounded-xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-[1px]">
                        <Loader />
                    </div>
                )}

                {!loading && filteredTemplates.length === 0 && (
                    <EmptyState
                        icon={FileStack}
                        title="No performance templates found"
                        description={
                            templates.length === 0
                                ? "Add a template and link it to a department to get started."
                                : "Try adjusting your search terms."
                        }
                    />
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {paginatedTemplates.map((template) => (
                        <Card key={template.id} className="flex flex-col">
                            <div className="-mx-5 -mt-5 mb-4 h-1.5 rounded-t-xl bg-primary-500" />

                            <StatusBadge status={template.departmentName} tone="primary" className="self-start mb-3" />

                            <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{template.templateName}</h3>

                            <p className="mb-5 flex-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-3">
                                {template.description || "No description provided."}
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                fullWidth
                                leftIcon={<LayoutGrid size={16} />}
                                className="mb-3"
                                onClick={() => navigate(`/performance-templates/${template.id}/categories`)}
                            >
                                Manage Categories
                            </Button>

                            <div className="flex gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    fullWidth
                                    leftIcon={<Edit2 size={15} />}
                                    onClick={() => openEditModal(template)}
                                >
                                    Edit
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    fullWidth
                                    leftIcon={<Trash2 size={15} />}
                                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                    onClick={() => handleDeleteClick(template)}
                                >
                                    Delete
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {filteredTemplates.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredTemplates.length} onPageChange={setPage} />
            )}

            <AddPerformanceTemplateModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitTemplate}
                loading={saving}
                editingTemplate={editingTemplate}
                availableDepartments={availableDepartments}
            />

            <DeletePerformanceTemplateModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                templateName={templateToDelete?.templateName ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default PerformanceTemplatePage;
