import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { GraduationCap } from 'lucide-react';

import learningService from '../services/learningService';
import { type LearningCourse, LEARNING_COURSE_STATUS_LABELS } from "../models/Learning";
import { formatDateDMY } from "../utils/datetime";
import CourseThumbnail from '../components/common/CourseThumbnail';
import Loader from "../components/common/Loader";
import { EmptyState, PageHeader, StatusBadge } from "../components/ui";

const Learning: React.FC = () => {
    const navigate = useNavigate();

    const [courses, setCourses] = useState<LearningCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        let ignore = false;

        learningService
            .getCourses()
            .then((response) => {
                if (ignore) return;
                setCourses(response.data || []);
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading learning courses:", error);
                setLoadFailed(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    return (
        <div className="space-y-6">
            <PageHeader title="My Learning" description="Courses published for your company" />

            {loading && (
                <div className="flex justify-center py-24">
                    <Loader size="md" />
                </div>
            )}

            {!loading && loadFailed && (
                <EmptyState
                    icon={GraduationCap}
                    title="Courses could not be loaded"
                    description="Something went wrong while loading your courses. Please try again later."
                />
            )}

            {!loading && !loadFailed && courses.length === 0 && (
                <EmptyState
                    icon={GraduationCap}
                    title="No courses available"
                    description="Courses will appear here once they are published."
                />
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {courses.map((course) => {
                    const percent = course.moduleCount > 0
                        ? Math.round((course.completedModuleCount * 100) / course.moduleCount)
                        : 0;

                    return (
                        <button
                            key={course.id}
                            type="button"
                            onClick={() => navigate(`/learning/${course.id}`)}
                            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 dark:border-slate-800 dark:bg-slate-900"
                        >
                            <CourseThumbnail
                                courseId={course.id}
                                thumbnail={course.thumbnail}
                                alt={course.name}
                                className="h-36 w-full"
                                iconSize={28}
                                source="learning"
                            />
                            <div className="flex flex-1 flex-col gap-2 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <h2 className="min-w-0 text-sm font-semibold text-slate-900 dark:text-slate-100">{course.name}</h2>
                                    <StatusBadge
                                        status={LEARNING_COURSE_STATUS_LABELS[course.status] ?? course.status}
                                        tone={
                                            course.status === "Completed" ? "success"
                                                : course.status === "FinalQuizAvailable" ? "primary"
                                                    : course.status === "InProgress" ? "warning"
                                                        : "neutral"
                                        }
                                        className="shrink-0 normal-case"
                                    />
                                </div>
                                <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{course.description}</p>
                                <div className="mt-auto pt-2">
                                    <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                        <span>
                                            {course.completedModuleCount} of {course.moduleCount} modules completed
                                        </span>
                                        <span>{percent}%</span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                        <div className="h-full rounded-full bg-primary-600" style={{ width: `${percent}%` }} />
                                    </div>
                                    {course.completedAt && (
                                        <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                            Course completed on {formatDateDMY(course.completedAt)}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default Learning;
