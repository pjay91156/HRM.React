import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Trash2, Edit2, Eye } from "lucide-react";
import holidayService from "../services/holidayService";
import profileService from "../services/profileService";
import { type HolidayResponse } from "../models/Holiday";
import {
    PageHeader,
    Button,
    Input,
    Select,
    IconButton,
    StatusBadge,
    EmptyState,
    Pagination,
    ConfirmDialog,
    TableContainer,
    Table,
    THead,
    TH,
    TBody,
    TR,
    TD,
    TableLoadingOverlay,
} from "../components/ui";

const PAGE_SIZE = 8;

const formatHolidayDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

const Holidays: React.FC = () => {
    const navigate = useNavigate();
    const [holidays, setHolidays] = useState<HolidayResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    const [year, setYear] = useState(new Date().getFullYear());
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [selected, setSelected] = useState<HolidayResponse | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        profileService
            .getMyProfile()
            .then((response) => setIsAdmin(response?.data?.role === "Admin" || response?.data?.role === "SuperAdmin"))
            .catch(() => setIsAdmin(false));
    }, []);

    useEffect(() => {
        loadHolidays();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [year]);

    useEffect(() => {
        setPage(1);
    }, [year, search]);

    const loadHolidays = async () => {
        try {
            setLoading(true);
            const response = await holidayService.getHolidays({ year });
            setHolidays(response.data ?? []);
        } catch (error) {
            console.error("Error loading holidays:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredHolidays = useMemo(
        () => holidays.filter((h) => h.name.toLowerCase().includes(search.toLowerCase())),
        [holidays, search]
    );

    const pagedHolidays = filteredHolidays.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleDelete = async () => {
        if (!selected) return;
        try {
            setIsDeleting(true);
            await holidayService.deleteHoliday(selected.id);
            setIsDeleteModalOpen(false);
            setSelected(null);
            loadHolidays();
        } catch (error) {
            console.error("Error deleting holiday:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    const yearOptions = useMemo(() => {
        const current = new Date().getFullYear();
        return [current - 1, current, current + 1, current + 2];
    }, []);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Holiday List"
                description="Manage company holidays"
                actions={
                    isAdmin && (
                        <Button
                            variant="primary"
                            leftIcon={<Plus size={16} />}
                            onClick={() => navigate("/holiday-management/holidays/add")}
                        >
                            Add Holiday
                        </Button>
                    )
                }
            />

            <div className="flex flex-col md:flex-row gap-3">
                <div className="md:w-36">
                    <Select value={year} onChange={(e) => setYear(Number(e.target.value))}>
                        {yearOptions.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </Select>
                </div>

                <div className="flex-1">
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search holiday..."
                        leftIcon={<Search size={16} />}
                    />
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Holiday Name</TH>
                            <TH>Date</TH>
                            <TH>Status</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>
                    <TBody>
                        {pagedHolidays.map((holiday) => (
                            <TR key={holiday.id}>
                                <TD className="font-medium text-slate-900 dark:text-slate-100">{holiday.name}</TD>
                                <TD>{formatHolidayDate(holiday.holidayDate)}</TD>
                                <TD>
                                    <StatusBadge status={holiday.isActive ? "Active" : "Inactive"} />
                                </TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <IconButton
                                            label="View holiday"
                                            onClick={() => navigate(`/holiday-management/holidays/${holiday.id}`)}
                                        >
                                            <Eye size={15} />
                                        </IconButton>
                                        {isAdmin && (
                                            <>
                                                <IconButton
                                                    label="Edit holiday"
                                                    onClick={() => navigate(`/holiday-management/holidays/${holiday.id}/edit`)}
                                                >
                                                    <Edit2 size={15} />
                                                </IconButton>
                                                <IconButton
                                                    label="Delete holiday"
                                                    tone="danger"
                                                    onClick={() => { setSelected(holiday); setIsDeleteModalOpen(true); }}
                                                >
                                                    <Trash2 size={15} />
                                                </IconButton>
                                            </>
                                        )}
                                    </div>
                                </TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && filteredHolidays.length === 0 && (
                <EmptyState
                    icon={Search}
                    title="No holidays found"
                    description="Try adjusting your filters to find what you are looking for."
                />
            )}

            {filteredHolidays.length > 0 && (
                <Pagination
                    page={page}
                    pageSize={PAGE_SIZE}
                    totalItems={filteredHolidays.length}
                    onPageChange={setPage}
                />
            )}

            {selected && (
                <ConfirmDialog
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleDelete}
                    title="Remove holiday?"
                    description={<>Are you sure you want to remove <span className="font-semibold">{selected.name}</span>? This action cannot be undone.</>}
                    confirmLabel="Delete"
                    isLoading={isDeleting}
                />
            )}
        </div>
    );
};

export default Holidays;
