import React, { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, ClipboardList } from "lucide-react";
import performanceReviewService from "../services/performanceReviewService";
import { type ReviewListItem } from "../models/Review";
import Loader from "../components/common/Loader";
import PerformanceReviewDetail from "../components/performance/PerformanceReviewDetail";
import { EmptyState, PageHeader, Pagination, StatusBadge, type BadgeTone } from "../components/ui";

const PAGE_SIZE = 10;

// "Not Started"/"Submitted" aren't in StatusBadge's built-in status map, so we
// override the tone explicitly; "Completed" already resolves to success by default.
const statusTone = (status: string): BadgeTone | undefined => {
    if (status === "Not Started") return "neutral";
    if (status === "Submitted") return "warning";
    return undefined;
};

const MyTeamReview: React.FC = () => {
    const [reviews, setReviews] = useState<ReviewListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"active" | "history">("active");
    const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadReviews();
    }, []);

    const loadReviews = async () => {
        setLoading(true);
        try {
            const response = await performanceReviewService.getMyTeamReviews();
            if (response.success) {
                setReviews(response.data ?? []);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab: "active" | "history") => {
        setActiveTab(tab);
        setPage(1);
    };

    if (selectedReviewId) {
        return (
            <PerformanceReviewDetail
                reviewId={selectedReviewId}
                mode="manager"
                onBack={() => setSelectedReviewId(null)}
                onSubmitted={() => {
                    setSelectedReviewId(null);
                    loadReviews();
                }}
            />
        );
    }

    const filteredReviews = reviews.filter((r) => (activeTab === "active" ? !r.isHistory : r.isHistory));
    const paginatedReviews = filteredReviews.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="space-y-6">
            <PageHeader title="My Team Review" description="Rate your direct reports for active performance cycles." />

            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                <button
                    onClick={() => handleTabChange("active")}
                    className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === "active" ? "border-primary-600 text-primary-600" : "border-transparent text-slate-500 dark:text-slate-400"}`}
                >
                    Active Cycles
                </button>
                <button
                    onClick={() => handleTabChange("history")}
                    className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === "history" ? "border-primary-600 text-primary-600" : "border-transparent text-slate-500 dark:text-slate-400"}`}
                >
                    History
                </button>
            </div>

            {loading ? (
                <div className="py-24">
                    <Loader />
                </div>
            ) : filteredReviews.length === 0 ? (
                <EmptyState
                    icon={ClipboardList}
                    title={`No ${activeTab === "active" ? "active" : "past"} team reviews found`}
                />
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {paginatedReviews.map((review) => (
                            <button
                                key={review.id}
                                onClick={() => setSelectedReviewId(review.id)}
                                className="text-left bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{review.employeeName}</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{review.cycleName}</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                            <CalendarDays size={13} />
                                            {review.reviewPeriodStart} - {review.reviewPeriodEnd}
                                        </p>
                                    </div>
                                    <ChevronRight size={18} className="text-slate-400 dark:text-slate-500 shrink-0" />
                                </div>
                                <div className="mt-4 flex items-center justify-between">
                                    <StatusBadge status={review.status} tone={statusTone(review.status)} />
                                    {review.isWindowOpen && (
                                        <span className="text-xs font-medium text-primary-600 dark:text-primary-400">Editable now</span>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                    <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredReviews.length} onPageChange={setPage} />
                </>
            )}
        </div>
    );
};

export default MyTeamReview;
