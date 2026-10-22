import { Edit2, Plus, Search, Trash2, ChevronDown, ChevronUp, CalendarRange } from "lucide-react";
import React, { useEffect, useMemo, useState } from 'react';
import AddPerformanceCycleModal from "../components/modals/AddPerformaceCycle";
import DeletePerformanceCycleModal from "../components/modals/DeletePerformanceCycleModal";
import Loader from "../components/common/Loader";
import performanceCycleService from "../services/performanceCycleService";
import { PerformanceCycleStatus, type PerformanceCycle as PerformanceCycleModel, type PerformanceCycleFormData } from "../models/PerformaceCycle";
import { Button, Card, Input, Select, PageHeader, StatusBadge, EmptyState, Pagination } from "../components/ui";

const statusLabels: Record<number, string> = {
    [PerformanceCycleStatus.Draft]: "Draft",
    [PerformanceCycleStatus.Active]: "Active",
    [PerformanceCycleStatus.Completed]: "Completed",
    [PerformanceCycleStatus.Cancelled]: "Cancelled",
};

const getStatusAccent = (status: PerformanceCycleStatus) => {
    switch (status) {
        case PerformanceCycleStatus.Draft:
            return "bg-amber-500";

        case PerformanceCycleStatus.Active:
            return "bg-emerald-500";

        case PerformanceCycleStatus.Completed:
            return "bg-primary-500";

        case PerformanceCycleStatus.Cancelled:
            return "bg-rose-500";

        default:
            return "bg-slate-300";
    }
};

const PAGE_SIZE = 10;

const PerformanceCycle: React.FC = () => {
    const [cycles, setCycles] = useState<PerformanceCycleModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingCycle, setEditingCycle] = useState<PerformanceCycleModel | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [cycleToDelete, setCycleToDelete] = useState<PerformanceCycleModel | null>(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const currentYear = new Date().getFullYear();

    const [selectedYear, setSelectedYear] = useState("All");

    const yearOptions = Array.from({ length: 6 }, (_, index) => currentYear - index);
    const [expandedCard, setExpandedCard] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadCycles();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [search, statusFilter, selectedYear]);

    const loadCycles = async () => {
        try {
            setLoading(true);
            const response = await performanceCycleService.getPerformanceCycles();
            setCycles(response.data || []);
        } catch (error) {
            console.error("Error loading performance cycles:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (value: string) => {
        if (!value) return "Start Date";

        return new Date(value).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    };

    const openAddModal = () => {
        setEditingCycle(null);
        setIsModalOpen(true);
    };

    const openEditModal = (cycle: PerformanceCycleModel) => {
        setEditingCycle(cycle);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCycle(null);
    };

    const handleSubmitCycle = async (data: PerformanceCycleFormData) => {
        try {
            setSaving(true);

            if (editingCycle) {
                await performanceCycleService.updatePerformanceCycle(editingCycle.id, data);
            } else {
                await performanceCycleService.addPerformanceCycle(data);
            }

            closeModal();
            await loadCycles();
        } catch (error) {
            console.error("Error saving performance cycle:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (cycle: PerformanceCycleModel) => {
        setCycleToDelete(cycle);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!cycleToDelete) return;

        try {
            setDeleting(true);
            await performanceCycleService.deletePerformanceCycle(cycleToDelete.id);

            setIsDeleteModalOpen(false);
            setCycleToDelete(null);
            await loadCycles();
        } catch (error) {
            console.error("Error deleting performance cycle:", error);
        } finally {
            setDeleting(false);
        }
    };

    const filteredCycles = useMemo(() => {
        return cycles.filter((cycle) => {
            const matchesSearch = cycle.cycleName
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" ||
                cycle.status === Number(statusFilter);

            const cycleYear = new Date(cycle.reviewPeriodStart).getFullYear();

            const matchesYear =
                selectedYear === "All" ||
                cycleYear === Number(selectedYear);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesYear
            );
        });
    }, [cycles, search, statusFilter, selectedYear]);

    const paginatedCycles = filteredCycles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Performance Cycles"
                description="Manage review cycles, phase windows, and status for your organisation"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Cycle
                    </Button>
                }
            />

            {/* FILTERS */}
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                <div className="flex-1">
                    <Input
                        leftIcon={<Search size={16} />}
                        placeholder="Search cycles by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="w-full sm:w-56">
                    <Select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                        <option value="All">All Years</option>
                        {yearOptions.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </Select>
                </div>

                <div className="w-full sm:w-56">
                    <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="All">All Statuses</option>
                        <option value={PerformanceCycleStatus.Draft}>Draft</option>
                        <option value={PerformanceCycleStatus.Active}>Active</option>
                        <option value={PerformanceCycleStatus.Completed}>Completed</option>
                        <option value={PerformanceCycleStatus.Cancelled}>Cancelled</option>
                    </Select>
                </div>
            </div>

            {/* CARDS GRID */}
            <div className="relative min-h-[200px]">
                {loading && (
                    <div className="absolute inset-0 z-40 flex items-center justify-center rounded-xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-[1px]">
                        <Loader />
                    </div>
                )}

                {!loading && filteredCycles.length === 0 && (
                    <EmptyState
                        icon={CalendarRange}
                        title="No performance cycles found"
                        description="Try adjusting your search terms or filters, or add a new cycle."
                    />
                )}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {paginatedCycles.map((cycle) => (
                        <Card key={cycle.id}>
                            <div className={`-mx-5 -mt-5 mb-4 h-1.5 rounded-t-xl ${getStatusAccent(cycle.status)}`} />

                            <div className="flex items-start justify-between gap-3 mb-2">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{cycle.cycleName}</h3>
                                <StatusBadge status={statusLabels[cycle.status]} />
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                                {formatDate(cycle.reviewPeriodStart)} — {formatDate(cycle.reviewPeriodEnd)}
                            </p>

                            {/* Progress Bar Mock */}
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full mb-4 flex overflow-hidden">
                                <div className="w-2/3 bg-primary-500"></div>
                                <div className="w-1/3 bg-cyan-400"></div>
                            </div>

                            <div className="flex gap-4 mb-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary-500"></span> Employee phase</span>
                                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400"></span> Manager phase</span>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setExpandedCard(
                                        expandedCard === cycle.id ? null : cycle.id
                                    )
                                }
                                className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-2 mb-4 transition-colors"
                            >
                                {expandedCard === cycle.id ? (
                                    <>
                                        <ChevronUp size={16} />
                                        Hide phase details
                                    </>
                                ) : (
                                    <>
                                        <ChevronDown size={16} />
                                        Show phase dates
                                    </>
                                )}
                            </button>
                            {expandedCard === cycle.id && (
                                <div className="mb-6 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 p-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Employee Review */}
                                        <div>
                                            <h4 className="text-sm font-semibold text-primary-600 dark:text-primary-400 mb-2">
                                                Employee Review
                                            </h4>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {formatDate(cycle.employeeReviewStart)} → {formatDate(cycle.employeeReviewEnd)}
                                            </p>
                                        </div>

                                        {/* Manager Review */}
                                        <div>
                                            <h4 className="text-sm font-semibold text-cyan-600 dark:text-cyan-400 mb-2">
                                                Manager Review
                                            </h4>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {formatDate(cycle.managerReviewStart)} → {formatDate(cycle.managerReviewEnd)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    fullWidth
                                    leftIcon={<Edit2 size={15} />}
                                    onClick={() => openEditModal(cycle)}
                                >
                                    Edit
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    fullWidth
                                    leftIcon={<Trash2 size={15} />}
                                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                    onClick={() => handleDeleteClick(cycle)}
                                >
                                    Delete
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {filteredCycles.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredCycles.length} onPageChange={setPage} />
            )}

            <AddPerformanceCycleModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitCycle}
                loading={saving}
                editingCycle={editingCycle}
            />

            <DeletePerformanceCycleModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                cycleName={cycleToDelete?.cycleName ?? ""}
                loading={deleting}
            />
        </div>
    );
};
export default PerformanceCycle;
