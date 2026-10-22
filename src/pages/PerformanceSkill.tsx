import { ArrowLeft, Edit2, ListOrdered, Plus, Trash2, Sparkles } from "lucide-react";
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import AddPerformanceSkillModal from "../components/modals/AddPerformanceSkillModal";
import DeletePerformanceSkillModal from "../components/modals/DeletePerformanceSkillModal";
import performanceSkillService from "../services/performanceSkillService";
import performanceCategoryService from "../services/performanceCategoryService";
import { type PerformanceSkill, type PerformanceSkillFormData } from "../models/PerformanceSkill";
import { type PerformanceCategory } from "../models/PerformanceCategory";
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

const PerformanceSkillPage: React.FC = () => {
    const { templateId, categoryId } = useParams<{ templateId: string; categoryId: string }>();
    const navigate = useNavigate();

    const [category, setCategory] = useState<PerformanceCategory | null>(null);
    const [skills, setSkills] = useState<PerformanceSkill[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingSkill, setEditingSkill] = useState<PerformanceSkill | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [skillToDelete, setSkillToDelete] = useState<PerformanceSkill | null>(null);

    const [page, setPage] = useState(1);

    useEffect(() => {
        if (categoryId) {
            loadData(categoryId);
        }
    }, [categoryId]);

    const loadData = async (id: string) => {
        try {
            setLoading(true);
            const [categoryResponse, skillsResponse] = await Promise.all([
                performanceCategoryService.getPerformanceCategoryById(id),
                performanceSkillService.getPerformanceSkillsByCategory(id)
            ]);
            setCategory(categoryResponse.data ?? null);
            setSkills(skillsResponse.data || []);
        } catch (error) {
            console.error("Error loading performance skills:", error);
        } finally {
            setLoading(false);
        }
    };

    const sortedSkills = useMemo(
        () => [...skills].sort((a, b) => a.displayOrder - b.displayOrder),
        [skills]
    );

    const paginatedSkills = sortedSkills.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const totalWeightage = useMemo(
        () => skills.reduce((sum, skill) => sum + skill.weightage, 0),
        [skills]
    );

    const remainingWeightage = useMemo(() => {
        const excludingEditing = editingSkill
            ? totalWeightage - editingSkill.weightage
            : totalWeightage;

        return Math.max(0, Math.round((MAX_TOTAL_WEIGHTAGE - excludingEditing) * 100) / 100);
    }, [totalWeightage, editingSkill]);

    const usedSkillNames = useMemo(
        () =>
            skills
                .filter((skill) => skill.id !== editingSkill?.id)
                .map((skill) => skill.skillName.toLowerCase()),
        [skills, editingSkill]
    );

    const usedDisplayOrders = useMemo(
        () =>
            skills
                .filter((skill) => skill.id !== editingSkill?.id)
                .map((skill) => skill.displayOrder),
        [skills, editingSkill]
    );

    const canAddSkill = totalWeightage < MAX_TOTAL_WEIGHTAGE;

    const openAddModal = () => {
        setEditingSkill(null);
        setIsModalOpen(true);
    };

    const openEditModal = (skill: PerformanceSkill) => {
        setEditingSkill(skill);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingSkill(null);
    };

    const handleSubmitSkill = async (data: PerformanceSkillFormData) => {
        if (!categoryId) return;

        try {
            setSaving(true);

            if (editingSkill) {
                await performanceSkillService.updatePerformanceSkill(editingSkill.id, data);
            } else {
                await performanceSkillService.addPerformanceSkill(categoryId, data);
            }

            closeModal();
            await loadData(categoryId);
        } catch (error) {
            console.error("Error saving performance skill:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (skill: PerformanceSkill) => {
        setSkillToDelete(skill);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!skillToDelete || !categoryId) return;

        try {
            setDeleting(true);
            await performanceSkillService.deletePerformanceSkill(skillToDelete.id);

            setIsDeleteModalOpen(false);
            setSkillToDelete(null);
            await loadData(categoryId);
        } catch (error) {
            console.error("Error deleting performance skill:", error);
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
                onClick={() => navigate(`/performance-templates/${templateId}/categories`)}
                className="-ml-3"
            >
                Back to Categories
            </Button>

            <PageHeader
                title={category ? category.categoryName : "Skills"}
                description="Define skills and their weightage for this category"
                actions={
                    <div className="flex flex-col items-end gap-1">
                        <Button
                            variant="primary"
                            leftIcon={<Plus size={16} />}
                            onClick={openAddModal}
                            disabled={!canAddSkill}
                            title={!canAddSkill ? "Weightage is fully allocated (100%)" : undefined}
                        >
                            Add Skill
                        </Button>
                        {!loading && !canAddSkill && skills.length > 0 && (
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

            {/* SKILL LIST */}
            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Order</TH>
                            <TH>Skill</TH>
                            <TH>Weightage</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {paginatedSkills.map((skill) => (
                            <TR key={skill.id}>
                                <TD>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        <ListOrdered size={12} />
                                        #{skill.displayOrder}
                                    </span>
                                </TD>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100">{skill.skillName}</div>
                                    {skill.description && (
                                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400 dark:text-slate-500">
                                            {skill.description}
                                        </p>
                                    )}
                                </TD>
                                <TD>
                                    <span className="font-semibold text-slate-600 dark:text-slate-300">{skill.weightage}%</span>
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton label="Edit skill" onClick={() => openEditModal(skill)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete skill" tone="danger" onClick={() => handleDeleteClick(skill)}>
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

            {!loading && sortedSkills.length === 0 && (
                <EmptyState
                    icon={Sparkles}
                    title="No skills yet"
                    description="Add a skill and assign it a weightage to build out this category."
                />
            )}

            {sortedSkills.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={sortedSkills.length} onPageChange={setPage} />
            )}

            <AddPerformanceSkillModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitSkill}
                loading={saving}
                editingSkill={editingSkill}
                remainingWeightage={remainingWeightage}
                usedSkillNames={usedSkillNames}
                usedDisplayOrders={usedDisplayOrders}
            />

            <DeletePerformanceSkillModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                skillName={skillToDelete?.skillName ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default PerformanceSkillPage;
