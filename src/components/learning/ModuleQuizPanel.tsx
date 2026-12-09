import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { CheckCircle2, Square, SquareCheck, XCircle } from "lucide-react";

import learningService from "../../services/learningService";
import {
    type LearningQuizSummary,
    type QuizAttemptForTaking,
    type QuizAttemptResult,
    type QuizAttemptSummary
} from "../../models/Learning";
import { type QuizSelections } from "../../models/ModuleQuiz";
import { formatDateDMY } from "../../utils/datetime";
import { cn } from "../../utils/cn";
import { Button, Card, ConfirmDialog, StatusBadge } from "../ui";
import QuizQuestionList from "./QuizQuestionList";

type QuizView = "intro" | "taking" | "review" | "result";

interface ModuleQuizPanelProps {
    courseId: string;
    // Omitted for the course's final quiz.
    moduleId?: string;
    quiz: LearningQuizSummary;
    title?: string;
    // Shown on the overview once the quiz has been passed.
    passedMessage?: string;
    // Called after a submission so the page can refresh the module's progress.
    onChanged: () => void;
}

const ModuleQuizPanel: React.FC<ModuleQuizPanelProps> = ({
    courseId,
    moduleId,
    quiz,
    title = "Module Quiz",
    passedMessage = "You have passed this quiz. This module is complete.",
    onChanged
}) => {
    const [view, setView] = useState<QuizView>("intro");
    const [attempt, setAttempt] = useState<QuizAttemptForTaking | null>(null);
    const [selections, setSelections] = useState<QuizSelections>({});
    const [missingQuestionIds, setMissingQuestionIds] = useState<string[]>([]);
    const [result, setResult] = useState<QuizAttemptResult | null>(null);
    const [history, setHistory] = useState<QuizAttemptSummary[]>([]);
    const [working, setWorking] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        let ignore = false;

        learningService
            .getQuizAttempts(courseId, moduleId)
            .then((response) => {
                if (!ignore) setHistory(response.data || []);
            })
            .catch((error) => console.error("Error loading quiz attempts:", error));

        return () => {
            ignore = true;
        };
    }, [courseId, moduleId]);

    const reloadHistory = async () => {
        try {
            const response = await learningService.getQuizAttempts(courseId, moduleId);
            setHistory(response.data || []);
        } catch (error) {
            console.error("Error loading quiz attempts:", error);
        }
    };

    // Starts a new attempt or resumes the open one. Selections that still match
    // the returned questions are kept.
    const startAttempt = async () => {
        try {
            setWorking(true);
            const response = await learningService.startQuizAttempt(courseId, moduleId);
            const started: QuizAttemptForTaking = response.data;

            const saved: QuizSelections = {};
            (started.savedAnswers ?? []).forEach((answer) => {
                saved[answer.questionId] = answer.selectedOptionIds;
            });

            setSelections((current) => {
                // Same attempt still in memory: keep those answers, as they may be newer
                // than the saved ones. Otherwise use the answers saved on the server
                // (empty for a brand-new attempt).
                const previous = attempt?.attemptId === started.attemptId
                    ? current
                    : saved;

                const kept: QuizSelections = {};
                started.questions.forEach((question) => {
                    const validIds = (previous[question.id] ?? []).filter((id) =>
                        question.options.some((option) => option.id === id)
                    );
                    if (validIds.length > 0) kept[question.id] = validIds;
                });
                return kept;
            });
            setAttempt(started);
            setMissingQuestionIds([]);
            setResult(null);
            setView("taking");
            await reloadHistory();
        } catch (error) {
            console.error("Error starting quiz attempt:", error);
        } finally {
            setWorking(false);
        }
    };

    // Stores the answers on the server so the attempt can be resumed later, even
    // after signing out or on another device.
    const saveForLater = async () => {
        if (!attempt) return;

        try {
            setWorking(true);
            await learningService.saveQuizAnswers(courseId, moduleId, attempt.attemptId, selections);
            setView("intro");
            await reloadHistory();
            onChanged();
        } catch (error) {
            // The error message is shown by the API layer; stay on the quiz so nothing is lost.
            console.error("Error saving quiz answers:", error);
        } finally {
            setWorking(false);
        }
    };

    const goToReview = () => {
        if (!attempt) return;

        const missing = attempt.questions
            .filter((question) => (selections[question.id] ?? []).length === 0)
            .map((question) => question.id);

        setMissingQuestionIds(missing);

        if (missing.length > 0) {
            toast.error("Please answer every question before reviewing.");
            return;
        }

        setView("review");
    };

    const submitAttempt = async () => {
        if (!attempt) return;

        try {
            setWorking(true);
            const response = await learningService.submitQuizAttempt(courseId, moduleId, attempt.attemptId, selections);
            const submitted: QuizAttemptResult = response.data;

            setIsConfirmOpen(false);
            setResult(submitted);
            setAttempt(null);
            setSelections({});
            setView("result");

            if (submitted.isPassed) {
                toast.success(response.message);
            } else {
                toast.info(response.message);
            }

            await reloadHistory();
            onChanged();
        } catch (error) {
            console.error("Error submitting quiz attempt:", error);
            setIsConfirmOpen(false);
            // The quiz may have been changed meanwhile; reload the current questions.
            await startAttempt();
        } finally {
            setWorking(false);
        }
    };

    const openResult = async (attemptId: string) => {
        try {
            setWorking(true);
            const response = await learningService.getQuizAttemptResult(courseId, moduleId, attemptId);
            setResult(response.data);
            setView("result");
        } catch (error) {
            console.error("Error loading quiz result:", error);
        } finally {
            setWorking(false);
        }
    };

    const attemptsText = quiz.maxAttempts === null
        ? `${quiz.attemptsUsed} used · unlimited`
        : `${quiz.attemptsUsed} of ${quiz.maxAttempts} used · ${quiz.attemptsRemaining} remaining`;

    return (
        <Card title={title} actions={quiz.isPassed ? <StatusBadge status="Passed" tone="success" /> : undefined}>
            {/* INTRODUCTION */}
            {view === "intro" && (
                <div className="space-y-5">
                    <dl className="grid gap-3 sm:grid-cols-3">
                        {[
                            { label: "Questions", value: String(quiz.questionCount) },
                            { label: "Passing score", value: `${quiz.passingPercentage}%` },
                            { label: "Attempts", value: attemptsText }
                        ].map((item) => (
                            <div key={item.label} className="rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">{item.label}</dt>
                                <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{item.value}</dd>
                            </div>
                        ))}
                    </dl>

                    {quiz.isPassed ? (
                        <p className="text-sm text-emerald-700 dark:text-emerald-400">
                            {passedMessage}
                        </p>
                    ) : quiz.canStartAttempt ? (
                        <div className="flex flex-wrap items-center gap-3">
                            <Button variant="primary" onClick={startAttempt} isLoading={working}>
                                {quiz.hasOpenAttempt ? "Resume Quiz" : quiz.attemptsUsed > 0 ? "Retry Quiz" : "Start Quiz"}
                            </Button>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                You can review and change your answers before submitting.
                            </span>
                        </div>
                    ) : (
                        <p className="text-sm text-rose-600 dark:text-rose-400">
                            You have used all attempts for this quiz.
                        </p>
                    )}

                    {history.length > 0 && (
                        <div>
                            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">Attempt History</h3>
                            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                <table className="w-full min-w-max text-left text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                                        <tr>
                                            <th className="px-4 py-2.5">Attempt</th>
                                            <th className="px-4 py-2.5">Date</th>
                                            <th className="px-4 py-2.5">Score</th>
                                            <th className="px-4 py-2.5">Result</th>
                                            <th className="px-4 py-2.5 text-right">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {history.map((item) => (
                                            <tr key={item.attemptId} className="text-slate-700 dark:text-slate-300">
                                                <td className="px-4 py-2.5">#{item.attemptNumber}</td>
                                                <td className="px-4 py-2.5">{formatDateDMY(item.submittedAt ?? item.startedAt)}</td>
                                                <td className="px-4 py-2.5">
                                                    {item.isSubmitted ? `${item.scorePercentage}% (${item.correctAnswers}/${item.totalQuestions})` : "—"}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    {item.isSubmitted ? (
                                                        <StatusBadge status={item.isPassed ? "Passed" : "Failed"} tone={item.isPassed ? "success" : "danger"} />
                                                    ) : (
                                                        <StatusBadge status="In progress" />
                                                    )}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    {item.isSubmitted && (
                                                        <Button variant="ghost" size="sm" disabled={working} onClick={() => openResult(item.attemptId)}>
                                                            View
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ANSWERING */}
            {view === "taking" && attempt && (
                <div className="space-y-5">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Attempt #{attempt.attemptNumber} · {attempt.questions.length} questions · {attempt.passingPercentage}% needed to pass
                    </p>
                    <QuizQuestionList
                        questions={attempt.questions}
                        selections={selections}
                        missingQuestionIds={missingQuestionIds}
                        onChange={(questionId, optionIds) => {
                            setSelections((current) => ({ ...current, [questionId]: optionIds }));
                            setMissingQuestionIds((current) => current.filter((id) => id !== questionId));
                        }}
                    />
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={saveForLater} isLoading={working}>
                            Save for Later
                        </Button>
                        <Button variant="primary" onClick={goToReview} disabled={working}>
                            Review Answers
                        </Button>
                    </div>
                </div>
            )}

            {/* REVIEW BEFORE SUBMITTING */}
            {view === "review" && attempt && (
                <div className="space-y-5">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        Check your answers. You can still go back and change them.
                    </p>
                    <ol className="space-y-3">
                        {attempt.questions.map((question, index) => (
                            <li key={question.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    {index + 1}. {question.questionText}
                                </p>
                                <ul className="mt-2 space-y-1">
                                    {question.options
                                        .filter((option) => (selections[question.id] ?? []).includes(option.id))
                                        .map((option) => (
                                            <li key={option.id} className="flex items-start gap-2 text-sm text-primary-700 dark:text-primary-400">
                                                <SquareCheck size={15} className="mt-0.5 shrink-0" />
                                                <span>{option.optionText}</span>
                                            </li>
                                        ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setView("taking")} disabled={working}>
                            Change Answers
                        </Button>
                        <Button variant="primary" onClick={() => setIsConfirmOpen(true)} disabled={working}>
                            Submit Quiz
                        </Button>
                    </div>
                </div>
            )}

            {/* RESULT */}
            {view === "result" && result && (
                <div className="space-y-5">
                    <div
                        className={cn(
                            "flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between",
                            result.isPassed ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-rose-50 dark:bg-rose-500/10"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            {result.isPassed ? (
                                <CheckCircle2 size={28} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <XCircle size={28} className="shrink-0 text-rose-600 dark:text-rose-400" />
                            )}
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Attempt #{result.attemptNumber}: {result.isPassed ? "Passed" : "Not passed"}
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                    {result.correctAnswers} of {result.totalQuestions} questions correct · {result.passingPercentage}% needed to pass
                                </p>
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{result.scorePercentage}%</p>
                    </div>

                    {!result.isPassed && (
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            {result.canRetry
                                ? result.attemptsRemaining === null
                                    ? "You can retry this quiz."
                                    : `You can retry this quiz. Attempts remaining: ${result.attemptsRemaining}.`
                                : "You have no attempts remaining for this quiz."}
                        </p>
                    )}

                    <ol className="space-y-3">
                        {result.answers.map((answer, index) => (
                            <li key={index} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                                <div className="flex items-start justify-between gap-3">
                                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                        {index + 1}. {answer.questionText}
                                    </p>
                                    <StatusBadge
                                        status={answer.isCorrect ? "Correct" : "Incorrect"}
                                        tone={answer.isCorrect ? "success" : "danger"}
                                        className="shrink-0"
                                    />
                                </div>
                                <ul className="mt-2 space-y-1">
                                    {answer.options.map((option, optionIndex) => (
                                        <li
                                            key={optionIndex}
                                            className={cn(
                                                "flex items-start gap-2 text-sm",
                                                option.isSelected
                                                    ? "font-medium text-slate-900 dark:text-slate-100"
                                                    : "text-slate-500 dark:text-slate-400"
                                            )}
                                        >
                                            {option.isSelected ? (
                                                <SquareCheck size={15} className="mt-0.5 shrink-0" aria-label="Your answer" />
                                            ) : (
                                                <Square size={15} className="mt-0.5 shrink-0" aria-label="Not selected" />
                                            )}
                                            <span>{option.optionText}</span>
                                            {option.isCorrect && (
                                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">(correct answer)</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>

                    {!result.correctAnswersRevealed && (
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            Correct answers are shown once you have passed the quiz.
                        </p>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setView("intro")} disabled={working}>
                            Back to Quiz Overview
                        </Button>
                        {result.canRetry && quiz.canStartAttempt && (
                            <Button variant="primary" onClick={startAttempt} isLoading={working}>
                                Retry Quiz
                            </Button>
                        )}
                    </div>
                </div>
            )}

            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={submitAttempt}
                title="Submit Quiz"
                description="Are you sure you want to submit? You cannot change your answers after submitting."
                confirmLabel="Submit Quiz"
                tone="primary"
                isLoading={working}
            />
        </Card>
    );
};

export default ModuleQuizPanel;
