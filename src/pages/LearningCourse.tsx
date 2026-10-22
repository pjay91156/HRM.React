import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Award, ChevronRight, Layers, Lock } from 'lucide-react';

import learningService from '../services/learningService';
import {
    type LearningCourseDetail,
    type LearningModuleSummary,
    LEARNING_COURSE_STATUS_LABELS
} from "../models/Learning";
import ModuleQuizPanel from '../components/learning/ModuleQuizPanel';
import CourseThumbnail from '../components/common/CourseThumbnail';
import Loader from "../components/common/Loader";
import { formatDateDMY } from '../utils/datetime';
import { Button, Card, EmptyState, PageHeader, StatusBadge } from "../components/ui";

const getModuleStatus = (module: LearningModuleSummary): string => {
    if (module.isCompleted) return "Completed";
    if (module.learningCompleted) return "Quiz pending";
    return "Not started";
};

const QUIZ_STATUS_LABELS: Record<LearningModuleSummary["quizStatus"], string> = {
    None: "No quiz",
    NotAttempted: "Quiz not attempted",
    Failed: "Quiz not passed",
    Passed: "Quiz passed",
};

const LearningCoursePage: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();

    const [course, setCourse] = useState<LearningCourseDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!courseId) return;

        let ignore = false;

        learningService
            .getCourse(courseId)
            .then((response) => {
                if (ignore) return;
                setCourse(response.data ?? null);
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading learning course:", error);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [courseId]);

    // Progress, eligibility and completion always come from the server.
    const reloadCourse = async () => {
        if (!courseId) return;

        try {
            const response = await learningService.getCourse(courseId);
            setCourse(response.data ?? null);
        } catch (error) {
            console.error("Error loading learning course:", error);
        }
    };

    const finalQuiz = course?.finalQuiz;

    return (
        <div className="space-y-6">
            <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={14} />}
                onClick={() => navigate("/learning")}
                className="-ml-3"
            >
                Back to My Learning
            </Button>

            {loading && (
                <div className="flex justify-center py-24">
                    <Loader size="md" />
                </div>
            )}

            {!loading && !course && (
                <EmptyState
                    icon={Layers}
                    title="Course not available"
                    description="This course was not found or is no longer published."
                />
            )}

            {course && finalQuiz && (
                <>
                    <PageHeader
                        title={course.name}
                        description={`${course.completedModuleCount} of ${course.moduleCount} modules completed`}
                        actions={
                            <StatusBadge
                                status={LEARNING_COURSE_STATUS_LABELS[course.status] ?? course.status}
                                tone={
                                    course.status === "Completed" ? "success"
                                        : course.status === "FinalQuizAvailable" ? "primary"
                                            : course.status === "InProgress" ? "warning"
                                                : "neutral"
                                }
                                className="normal-case"
                            />
                        }
                    />

                    {/* COMPLETION */}
                    {course.completedAt && (
                        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                            <Award size={28} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <div>
                                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">Course completed</p>
                                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                    You completed this course on {formatDateDMY(course.completedAt)}.
                                </p>
                            </div>
                        </div>
                    )}

                    <Card>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <CourseThumbnail
                                courseId={course.id}
                                thumbnail={course.thumbnail}
                                alt={course.name}
                                className="h-24 w-full rounded-lg sm:w-40"
                                iconSize={24}
                                source="learning"
                            />
                            <p className="min-w-0 flex-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">
                                {course.description}
                            </p>
                        </div>
                    </Card>

                    {/* MODULES */}
                    <div className="space-y-3">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Modules</h2>

                        {course.modules.length === 0 && (
                            <EmptyState icon={Layers} title="No modules yet" description="This course has no modules available yet." />
                        )}

                        {course.modules.map((module, index) => (
                            <button
                                key={module.id}
                                type="button"
                                onClick={() => navigate(`/learning/${course.id}/modules/${module.id}`)}
                                className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60"
                            >
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700 dark:bg-primary-500/10 dark:text-primary-400">
                                    {index + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{module.title}</div>
                                    {module.description && (
                                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">{module.description}</div>
                                    )}
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                        <StatusBadge
                                            status={module.learningCompleted ? "Content completed" : "Content not completed"}
                                            tone={module.learningCompleted ? "success" : "neutral"}
                                            className="normal-case"
                                        />
                                        {module.quizStatus !== "None" && (
                                            <StatusBadge
                                                status={QUIZ_STATUS_LABELS[module.quizStatus]}
                                                tone={
                                                    module.quizStatus === "Passed" ? "success"
                                                        : module.quizStatus === "Failed" ? "danger"
                                                            : "neutral"
                                                }
                                                className="normal-case"
                                            />
                                        )}
                                    </div>
                                </div>
                                <StatusBadge
                                    status={getModuleStatus(module)}
                                    tone={module.isCompleted ? "success" : module.learningCompleted ? "warning" : "neutral"}
                                    className="hidden shrink-0 normal-case sm:inline-flex"
                                />
                                <ChevronRight size={16} className="shrink-0 text-slate-400" />
                            </button>
                        ))}
                    </div>

                    {/* FINAL QUIZ */}
                    {finalQuiz.quiz && courseId ? (
                        <div className="space-y-2">
                            {finalQuiz.state !== "Passed" && (
                                <p className="text-sm text-slate-600 dark:text-slate-300">{finalQuiz.message}</p>
                            )}
                            <ModuleQuizPanel
                                courseId={courseId}
                                quiz={finalQuiz.quiz}
                                title="Final Course Quiz"
                                passedMessage="You have passed the final quiz and completed this course."
                                onChanged={reloadCourse}
                            />
                        </div>
                    ) : (
                        <Card title="Final Course Quiz">
                            <div className="flex items-start gap-3">
                                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    <Lock size={18} />
                                </span>
                                <div className="pt-0.5">
                                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                        {finalQuiz.state === "Unavailable" ? "Final quiz not available" : "Final quiz locked"}
                                    </p>
                                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{finalQuiz.message}</p>
                                </div>
                            </div>
                        </Card>
                    )}
                </>
            )}
        </div>
    );
};

export default LearningCoursePage;
