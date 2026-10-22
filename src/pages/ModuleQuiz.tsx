import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Check,
    Edit2,
    Eye,
    ListChecks,
    Plus,
    Trash2
} from 'lucide-react';

import courseService from '../services/courseService';
import courseModuleService from '../services/courseModuleService';
import moduleQuizService from '../services/moduleQuizService';
import { type Course } from "../models/Course";
import { type CourseModule } from "../models/CourseModule";
import {
    type CourseCompletion,
    type ModuleQuiz,
    type ModuleQuizQuestion,
    type ModuleQuizQuestionFormData,
    type QuizQuestionForTaking,
    type QuizSelections
} from "../models/ModuleQuiz";
import AddQuizQuestionModal from '../components/modals/AddQuizQuestionModal';
import QuizQuestionList from '../components/learning/QuizQuestionList';
import {
    Button,
    Card,
    ConfirmDialog,
    EmptyState,
    FormField,
    IconButton,
    Input,
    Modal,
    PageHeader,
    StatusBadge,
    Table,
    TableContainer,
    TBody,
    TD,
    TH,
    THead,
    TR
} from "../components/ui";
import Loader from "../components/common/Loader";
import { formatDateDMY } from "../utils/datetime";

interface SettingsFieldsData {
    passingPercentage: string;
    limitAttempts: boolean;
    maxAttempts: string;
}

// Quiz builder for a module quiz, or for the course's final quiz when the route has no module id.
const ModuleQuizPage: React.FC = () => {
    const { courseId, moduleId } = useParams<{ courseId: string; moduleId?: string }>();
    const navigate = useNavigate();
    const isFinalQuiz = !moduleId;

    const [course, setCourse] = useState<Course | null>(null);
    const [module, setModule] = useState<CourseModule | null>(null);
    const [quiz, setQuiz] = useState<ModuleQuiz | null>(null);
    const [completions, setCompletions] = useState<CourseCompletion[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);

    const [savingSettings, setSavingSettings] = useState(false);
    const [savingQuestion, setSavingQuestion] = useState(false);
    const [busy, setBusy] = useState(false);

    const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<ModuleQuizQuestion | null>(null);
    const [questionToDelete, setQuestionToDelete] = useState<ModuleQuizQuestion | null>(null);
    const [isToggleOpen, setIsToggleOpen] = useState(false);

    const [previewQuestions, setPreviewQuestions] = useState<QuizQuestionForTaking[] | null>(null);
    const [previewSelections, setPreviewSelections] = useState<QuizSelections>({});

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<SettingsFieldsData>({
        defaultValues: { passingPercentage: "70", limitAttempts: false, maxAttempts: "3" }
    });

    const limitAttempts = useWatch({ control, name: "limitAttempts" });

    const applyQuiz = (loadedQuiz: ModuleQuiz | null) => {
        setQuiz(loadedQuiz);

        if (loadedQuiz) {
            reset({
                passingPercentage: String(loadedQuiz.passingPercentage),
                limitAttempts: loadedQuiz.maxAttempts !== null,
                maxAttempts: String(loadedQuiz.maxAttempts ?? 3)
            });
        }
    };

    useEffect(() => {
        if (!courseId) return;

        let ignore = false;

        Promise.all([
            courseService.getCourseById(courseId),
            moduleId ? courseModuleService.getModuleById(courseId, moduleId) : Promise.resolve({ data: null }),
            moduleQuizService.getQuiz(courseId, moduleId),
            moduleId ? Promise.resolve({ data: [] }) : moduleQuizService.getCourseCompletions(courseId)
        ])
            .then(([courseResponse, moduleResponse, quizResponse, completionsResponse]) => {
                if (ignore) return;
                setCourse(courseResponse.data ?? null);
                setModule(moduleResponse.data ?? null);
                applyQuiz(quizResponse.data ?? null);
                setCompletions(completionsResponse.data || []);
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading module quiz:", error);
                setLoadFailed(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
        // applyQuiz only wraps state setters and the stable reset function.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseId, moduleId]);

    const reloadQuiz = async () => {
        if (!courseId) return;

        try {
            const response = await moduleQuizService.getQuiz(courseId, moduleId);
            applyQuiz(response.data ?? null);
        } catch (error) {
            console.error("Error loading module quiz:", error);
        }
    };

    const canEdit = !!course?.isActive;
    const questions = quiz?.questions ?? [];

    const onSaveSettings = async (data: SettingsFieldsData) => {
        if (!courseId) return;

        try {
            setSavingSettings(true);
            await moduleQuizService.saveSettings(courseId, moduleId, {
                passingPercentage: Number(data.passingPercentage),
                maxAttempts: data.limitAttempts ? Number(data.maxAttempts) : null
            });
            await reloadQuiz();
        } catch (error) {
            console.error("Error saving quiz settings:", error);
        } finally {
            setSavingSettings(false);
        }
    };

    const closeQuestionModal = () => {
        setIsQuestionModalOpen(false);
        setEditingQuestion(null);
    };

    const handleSubmitQuestion = async (data: ModuleQuizQuestionFormData) => {
        if (!courseId) return;

        try {
            setSavingQuestion(true);

            if (editingQuestion) {
                await moduleQuizService.updateQuestion(courseId, moduleId, editingQuestion.id, data);
            } else {
                await moduleQuizService.addQuestion(courseId, moduleId, data);
            }

            closeQuestionModal();
            await reloadQuiz();
        } catch (error) {
            console.error("Error saving quiz question:", error);
        } finally {
            setSavingQuestion(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!questionToDelete || !courseId) return;

        try {
            setBusy(true);
            await moduleQuizService.deleteQuestion(courseId, moduleId, questionToDelete.id);
            setQuestionToDelete(null);
            await reloadQuiz();
        } catch (error) {
            console.error("Error deleting quiz question:", error);
        } finally {
            setBusy(false);
        }
    };

    const handleConfirmToggle = async () => {
        if (!quiz || !courseId) return;

        try {
            setBusy(true);
            await moduleQuizService.setQuizActive(courseId, moduleId, !quiz.isActive);
            setIsToggleOpen(false);
            await reloadQuiz();
        } catch (error) {
            console.error("Error changing quiz active state:", error);
        } finally {
            setBusy(false);
        }
    };

    const handleMove = async (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (!courseId || targetIndex < 0 || targetIndex >= questions.length) return;

        const reordered = [...questions];
        [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

        try {
            setBusy(true);
            await moduleQuizService.reorderQuestions(courseId, moduleId, reordered.map((question) => question.id));
        } catch (error) {
            console.error("Error reordering quiz questions:", error);
        } finally {
            setBusy(false);
        }

        // Reload either way so the list always shows the order saved on the server.
        await reloadQuiz();
    };

    const openPreview = async () => {
        if (!courseId) return;

        try {
            const response = await moduleQuizService.getPreview(courseId, moduleId);
            setPreviewSelections({});
            setPreviewQuestions(response.data || []);
        } catch (error) {
            console.error("Error loading quiz preview:", error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-24">
                <Loader size="md" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={14} />}
                onClick={() => navigate(`/courses/${courseId}`)}
                className="-ml-3"
            >
                Back to Modules
            </Button>

            {loadFailed || !course || (!isFinalQuiz && !module) ? (
                <EmptyState
                    icon={ListChecks}
                    title="Quiz could not be loaded"
                    description="The course or module was not found, or something went wrong while loading it."
                />
            ) : (
                <>
                    <PageHeader
                        title={isFinalQuiz ? `Final Quiz: ${course.name}` : `Quiz: ${module?.title}`}
                        description={
                            isFinalQuiz
                                ? "Employees take this quiz after completing every module. Passing it completes the course."
                                : `Module quiz for ${course.name}`
                        }
                        actions={
                            quiz && (
                                <>
                                    <Button variant="secondary" leftIcon={<Eye size={16} />} onClick={openPreview} disabled={questions.length === 0}>
                                        Preview
                                    </Button>
                                    <Button
                                        variant={quiz.isActive ? "danger" : "primary"}
                                        onClick={() => setIsToggleOpen(true)}
                                        disabled={!canEdit}
                                    >
                                        {quiz.isActive ? "Deactivate Quiz" : "Activate Quiz"}
                                    </Button>
                                </>
                            )
                        }
                    />

                    {!canEdit && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            This course is inactive. Activate it from the course list to change its quizzes.
                        </p>
                    )}

                    {/* SETTINGS */}
                    <Card
                        title="Quiz Settings"
                        description={
                            quiz
                                ? undefined
                                : `This ${isFinalQuiz ? "course has no final quiz" : "module has no quiz"} yet. Save the settings to create one.`
                        }
                        actions={quiz && <StatusBadge status={quiz.isActive ? "Active" : "Inactive"} />}
                    >
                        <form onSubmit={handleSubmit(onSaveSettings)} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    label="Passing Percentage"
                                    required
                                    error={errors.passingPercentage?.message}
                                    hint="Minimum score needed to pass, from 0 to 100."
                                >
                                    <Input
                                        {...register("passingPercentage", {
                                            validate: (value) => {
                                                const number = Number(value);
                                                if (value.trim() === "" || !Number.isInteger(number) || number < 0 || number > 100) {
                                                    return "Passing percentage must be a whole number between 0 and 100.";
                                                }
                                                return true;
                                            }
                                        })}
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={1}
                                        error={!!errors.passingPercentage}
                                        disabled={!canEdit || savingSettings}
                                    />
                                </FormField>

                                <FormField
                                    label="Attempts"
                                    error={errors.maxAttempts?.message}
                                    hint={limitAttempts ? "Number of attempts each employee gets." : "Employees can retry as often as needed."}
                                >
                                    <div className="flex items-center gap-3">
                                        <label className="flex h-10 shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                            <input
                                                type="checkbox"
                                                {...register("limitAttempts")}
                                                disabled={!canEdit || savingSettings}
                                                className="h-4 w-4 accent-primary-600"
                                            />
                                            Limit attempts
                                        </label>
                                        {limitAttempts && (
                                            <Input
                                                {...register("maxAttempts", {
                                                    validate: (value, values) => {
                                                        if (!values.limitAttempts) return true;
                                                        const number = Number(value);
                                                        if (value.trim() === "" || !Number.isInteger(number) || number < 1 || number > 100) {
                                                            return "Maximum attempts must be a whole number between 1 and 100.";
                                                        }
                                                        return true;
                                                    }
                                                })}
                                                type="number"
                                                min={1}
                                                max={100}
                                                step={1}
                                                aria-label="Maximum attempts"
                                                error={!!errors.maxAttempts}
                                                disabled={!canEdit || savingSettings}
                                            />
                                        )}
                                    </div>
                                </FormField>
                            </div>

                            <div className="flex justify-end">
                                <Button variant="primary" type="submit" isLoading={savingSettings} disabled={!canEdit}>
                                    {quiz ? "Save Settings" : "Create Quiz"}
                                </Button>
                            </div>
                        </form>
                    </Card>

                    {/* QUESTIONS */}
                    {quiz && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                    Questions ({questions.length})
                                </h2>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={<Plus size={14} />}
                                    disabled={!canEdit}
                                    onClick={() => {
                                        setEditingQuestion(null);
                                        setIsQuestionModalOpen(true);
                                    }}
                                >
                                    Add Question
                                </Button>
                            </div>

                            {questions.length === 0 && (
                                <Card>
                                    <EmptyState
                                        icon={ListChecks}
                                        title="No questions yet"
                                        description="Add at least one question before activating the quiz."
                                        className="py-10"
                                    />
                                </Card>
                            )}

                            {questions.map((question, index) => (
                                <Card key={question.id} padding="sm">
                                    <div className="flex items-start gap-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                                    {index + 1}. {question.questionText}
                                                </span>
                                                <StatusBadge
                                                    status={question.isMultipleAnswer ? "Multiple answers" : "Single answer"}
                                                    tone="neutral"
                                                    className="normal-case"
                                                />
                                            </div>
                                            <ul className="mt-2 space-y-1">
                                                {question.options.map((option) => (
                                                    <li
                                                        key={option.id}
                                                        className={`flex items-start gap-2 text-sm ${
                                                            option.isCorrect
                                                                ? "font-medium text-emerald-700 dark:text-emerald-400"
                                                                : "text-slate-600 dark:text-slate-300"
                                                        }`}
                                                    >
                                                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
                                                            {option.isCorrect && <Check size={14} aria-label="Correct answer" />}
                                                        </span>
                                                        <span>{option.optionText}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <IconButton label="Move up" disabled={!canEdit || busy || index === 0} onClick={() => handleMove(index, -1)}>
                                                <ArrowUp size={15} />
                                            </IconButton>
                                            <IconButton
                                                label="Move down"
                                                disabled={!canEdit || busy || index === questions.length - 1}
                                                onClick={() => handleMove(index, 1)}
                                            >
                                                <ArrowDown size={15} />
                                            </IconButton>
                                            <IconButton
                                                label="Edit question"
                                                tone="primary"
                                                disabled={!canEdit}
                                                onClick={() => {
                                                    setEditingQuestion(question);
                                                    setIsQuestionModalOpen(true);
                                                }}
                                            >
                                                <Edit2 size={15} />
                                            </IconButton>
                                            <IconButton
                                                label="Delete question"
                                                tone="danger"
                                                disabled={!canEdit}
                                                onClick={() => setQuestionToDelete(question)}
                                            >
                                                <Trash2 size={15} />
                                            </IconButton>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* COURSE COMPLETIONS */}
                    {isFinalQuiz && (
                        <div className="space-y-3">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                Course Completions ({completions.length})
                            </h2>
                            {completions.length === 0 ? (
                                <Card>
                                    <EmptyState
                                        icon={ListChecks}
                                        title="No completions yet"
                                        description="Employees appear here once they pass the final quiz."
                                        className="py-10"
                                    />
                                </Card>
                            ) : (
                                <TableContainer>
                                    <Table>
                                        <THead>
                                            <tr>
                                                <TH>Employee</TH>
                                                <TH>Employee Code</TH>
                                                <TH>Started</TH>
                                                <TH>Completed</TH>
                                            </tr>
                                        </THead>
                                        <TBody>
                                            {completions.map((completion) => (
                                                <TR key={completion.employeeId}>
                                                    <TD className="font-medium text-slate-900 dark:text-slate-100">{completion.employeeName}</TD>
                                                    <TD>{completion.employeeCode}</TD>
                                                    <TD>{formatDateDMY(completion.startedAt)}</TD>
                                                    <TD>{formatDateDMY(completion.completedAt)}</TD>
                                                </TR>
                                            ))}
                                        </TBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </div>
                    )}
                </>
            )}

            {isQuestionModalOpen && (
                <AddQuizQuestionModal
                    onClose={closeQuestionModal}
                    onSubmit={handleSubmitQuestion}
                    loading={savingQuestion}
                    editingQuestion={editingQuestion}
                />
            )}

            <ConfirmDialog
                isOpen={!!questionToDelete}
                onClose={() => setQuestionToDelete(null)}
                onConfirm={handleConfirmDelete}
                title="Delete Question"
                description="Are you sure you want to delete this question? Results of attempts already submitted are kept."
                confirmLabel="Delete Question"
                tone="danger"
                isLoading={busy}
            />

            <ConfirmDialog
                isOpen={isToggleOpen}
                onClose={() => setIsToggleOpen(false)}
                onConfirm={handleConfirmToggle}
                title={quiz?.isActive ? "Deactivate Quiz" : "Activate Quiz"}
                description={
                    quiz?.isActive
                        ? "Employees will no longer be able to take this quiz. Existing results are kept."
                        : isFinalQuiz
                            ? "Employees who complete every module of this course will be able to take the final quiz."
                            : "Employees who complete this module's learning content will be able to take this quiz."
                }
                confirmLabel={quiz?.isActive ? "Deactivate Quiz" : "Activate Quiz"}
                tone={quiz?.isActive ? "danger" : "primary"}
                isLoading={busy}
            />

            <Modal
                isOpen={!!previewQuestions}
                onClose={() => setPreviewQuestions(null)}
                title="Quiz Preview"
                size="lg"
                footer={
                    <Button variant="secondary" onClick={() => setPreviewQuestions(null)}>
                        Close
                    </Button>
                }
            >
                <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                    This is how employees will see the quiz. Nothing you select here is saved.
                </p>
                <QuizQuestionList
                    questions={previewQuestions ?? []}
                    selections={previewSelections}
                    onChange={(questionId, optionIds) =>
                        setPreviewSelections((current) => ({ ...current, [questionId]: optionIds }))
                    }
                />
            </Modal>
        </div>
    );
};

export default ModuleQuizPage;
