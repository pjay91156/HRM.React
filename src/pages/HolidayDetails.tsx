import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Edit2, Download, ImageIcon } from "lucide-react";
import holidayService from "../services/holidayService";
import profileService from "../services/profileService";
import { type HolidayResponse } from "../models/Holiday";
import { getMediaUrl } from "../utils/media";
import Loader from "../components/common/Loader";
import { PageHeader, IconButton, Card, Button, StatusBadge } from "../components/ui";

const HolidayDetails: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [holiday, setHoliday] = useState<HolidayResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        profileService
            .getMyProfile()
            .then((response) => setIsAdmin(response?.data?.role === "Admin" || response?.data?.role === "SuperAdmin"))
            .catch(() => setIsAdmin(false));
    }, []);

    useEffect(() => {
        if (!id) return;

        holidayService
            .getHolidayById(id)
            .then((response) => setHoliday(response.data ?? null))
            .catch((err) => console.error("Error loading holiday:", err))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="py-16">
                <Loader />
            </div>
        );
    }

    if (!holiday) {
        return (
            <div className="py-16 text-center text-sm text-slate-400">
                Holiday not found.
            </div>
        );
    }

    const imageUrl = getMediaUrl(holiday.imageUrl);

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <Link to="/holiday-management/calendar" className="hover:text-primary-600">Holiday Management</Link>
                    <ChevronRight size={13} />
                    <Link to="/holiday-management/holidays" className="hover:text-primary-600">Holidays</Link>
                    <ChevronRight size={13} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Holiday Details</span>
                </div>

                <PageHeader
                    title={
                        <div className="flex items-center gap-3">
                            <IconButton label="Back to holidays" onClick={() => navigate("/holiday-management/holidays")}>
                                <ArrowLeft size={16} />
                            </IconButton>
                            Holiday Details
                        </div>
                    }
                    actions={
                        isAdmin && (
                            <Button
                                variant="primary"
                                leftIcon={<Edit2 size={15} />}
                                onClick={() => navigate(`/holiday-management/holidays/${holiday.id}/edit`)}
                            >
                                Edit
                            </Button>
                        )
                    }
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1 h-fit" padding="none">
                    <div className="w-full h-56 bg-slate-100 dark:bg-slate-800 flex items-center justify-center rounded-t-xl overflow-hidden">
                        {imageUrl ? (
                            <img src={imageUrl} alt={holiday.name} className="w-full h-full object-cover" />
                        ) : (
                            <ImageIcon size={40} className="text-slate-400" />
                        )}
                    </div>
                    {imageUrl && (
                        <div className="p-4">
                            <a
                                href={imageUrl}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                                <Download size={15} />
                                Download Image
                            </a>
                        </div>
                    )}
                </Card>

                <div className="lg:col-span-2 space-y-6">
                    <Card
                        title={holiday.name}
                        actions={<StatusBadge status={holiday.isActive ? "Active" : "Inactive"} />}
                    >
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
                            <div>
                                <dt className="text-slate-400 dark:text-slate-500 mb-1">Date</dt>
                                <dd className="font-medium text-slate-800 dark:text-slate-200">
                                    {new Date(holiday.holidayDate).toLocaleDateString("en-US", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-slate-400 dark:text-slate-500 mb-1">Description</dt>
                                <dd className="text-slate-600 dark:text-slate-300">{holiday.description || "—"}</dd>
                            </div>
                            <div>
                                <dt className="text-slate-400 dark:text-slate-500 mb-1">Created On</dt>
                                <dd className="text-slate-600 dark:text-slate-300">
                                    {new Date(holiday.createdAt).toLocaleString("en-US", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                </dd>
                            </div>
                            {holiday.updatedAt && (
                                <div>
                                    <dt className="text-slate-400 dark:text-slate-500 mb-1">Last Modified</dt>
                                    <dd className="text-slate-600 dark:text-slate-300">
                                        {new Date(holiday.updatedAt).toLocaleString("en-US", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default HolidayDetails;
