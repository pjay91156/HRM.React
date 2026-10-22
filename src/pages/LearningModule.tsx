import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Layers } from 'lucide-react';

import learningService from '../services/learningService';
import { type LearningModule } from "../models/Learning";
import ModuleQuizPanel from '../components/learning/ModuleQuizPanel';
import Loader from "../components/common/Loader";
import { Button, Card, ConfirmDialog, EmptyState, PageHeader, StatusBadge } from "../components/ui";

const LearningModulePage: React.FC = () => {
    const { courseId, moduleId } = useParams<{ courseId: string; moduleId: string }>();
    const navigate = useNavigate();

    const [module, setModule] = useState<LearningModule | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [completing, setCompleting] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        if (!courseId || !moduleId) return;

        let ignore = false;

        learningService
            .getModule(courseId, moduleId)
            .then(async (response) => {
                if (ignore) return;
                const loaded: LearningModule | null = response.data ?? null;
                setModule(loaded);

                if (loaded?.hasVideo) {
                    const url = await learningService.getModuleVideoUrl(courseId, moduleId);
                    if (!ignore) setVideoUrl(url);
                }
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading learning module:", error);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [courseId, moduleId]);

    const reloadModule = async () => {
        if (!courseId || !moduleId) return;

        try {
            const response = await learningService.getModule(courseId, moduleId);
            setModule(response.data ?? null);
        } catch (error) {
            console.error("Error loading learning module:", error);
        }
    };

    const handleCompleteLearning = async () => {
        if (!courseId || !moduleId) return;

        try {
            setCompleting(true);
            await learningService.completeLearning(courseId, moduleId);
            setIsConfirmOpen(false);
            await reloadModule();
        } catch (error) {
            console.error("Error completing learning content:", error);
        } finally {
            setCompleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={14} />}
                onClick={() => navigate(`/learning/${courseId}`)}
                className="-ml-3"
            >
                Back to Course
            </Button>

            {loading && (
                <div className="flex justify-center py-24">
                    <Loader size="md" />
                </div>
            )}

            {!loading && !module && (
                <EmptyState
                    icon={Layers}
                    title="Module not available"
                    description="This module was not found or is no longer available."
                />
            )}

            {module && courseId && moduleId && (
                <>
                    <PageHeader
                        title={module.title}
                        description={module.courseName}
                        actions={module.isCompleted ? <StatusBadge status="Completed" /> : undefined}
                    />

                    {/* LEARNING CONTENT */}
                    <Card title="Learning Content" description={module.description ?? undefined}>
                        <div className="space-y-5">
                            {module.hasVideo && (
                                videoUrl ? (
                                    <video src={videoUrl} controls className="max-h-[70vh] w-full rounded-lg bg-black" />
                                ) : (
                                    <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        Loading video...
                                    </div>
                                )
                            )}

                            {module.content && (
                                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                    {module.content}
                                </div>
                            )}

                            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                {module.learningCompleted ? (
                                    <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                        <CheckCircle2 size={16} />
                                        You have marked this learning content as complete.
                                    </span>
                                ) : (
                                    <>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">
                                            {module.hasQuiz
                                                ? "When you have gone through the content, mark it as complete to unlock the quiz."
                                                : "When you have gone through the content, mark it as complete to finish this module."}
                                        </span>
                                        <Button variant="primary" className="shrink-0" onClick={() => setIsConfirmOpen(true)}>
                                            Mark as Complete
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </Card>

                    {/* QUIZ */}
                    {module.quiz && (
                        <ModuleQuizPanel courseId={courseId} moduleId={moduleId} quiz={module.quiz} onChanged={reloadModule} />
                    )}
                </>
            )}

            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleCompleteLearning}
                title="Mark Learning as Complete"
                description={
                    module?.hasQuiz
                        ? "Confirm that you have gone through this module's learning content. The quiz will then be unlocked."
                        : "Confirm that you have gone through this module's learning content. The module will then be complete."
                }
                confirmLabel="Mark as Complete"
                tone="primary"
                isLoading={completing}
            />
        </div>
    );
};

export default LearningModulePage;
