import React from "react";
import { type QuizQuestionForTaking, type QuizSelections } from "../../models/ModuleQuiz";

interface QuizQuestionListProps {
    questions: QuizQuestionForTaking[];
    selections: QuizSelections;
    onChange: (questionId: string, optionIds: string[]) => void;
    disabled?: boolean;
    // Question ids to highlight as still unanswered.
    missingQuestionIds?: string[];
}

// Renders quiz questions for answering: radio buttons for single-answer questions,
// checkboxes for multiple-answer questions.
const QuizQuestionList: React.FC<QuizQuestionListProps> = ({
    questions,
    selections,
    onChange,
    disabled = false,
    missingQuestionIds = []
}) => {
    const toggle = (question: QuizQuestionForTaking, optionId: string) => {
        const selected = selections[question.id] ?? [];

        if (!question.isMultipleAnswer) {
            onChange(question.id, [optionId]);
            return;
        }

        onChange(
            question.id,
            selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId]
        );
    };

    return (
        <div className="space-y-5">
            {questions.map((question, index) => {
                const selected = selections[question.id] ?? [];
                const isMissing = missingQuestionIds.includes(question.id);

                return (
                    <fieldset
                        key={question.id}
                        disabled={disabled}
                        className={`rounded-xl border p-4 ${
                            isMissing
                                ? "border-rose-300 dark:border-rose-500/50"
                                : "border-slate-200 dark:border-slate-800"
                        }`}
                    >
                        <legend className="sr-only">Question {index + 1}</legend>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {index + 1}. {question.questionText}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                            {question.isMultipleAnswer ? "Select all that apply" : "Select one answer"}
                        </p>

                        <div className="mt-3 space-y-2">
                            {question.options.map((option) => (
                                <label
                                    key={option.id}
                                    className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 has-[:checked]:border-primary-400 has-[:checked]:bg-primary-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:has-[:checked]:border-primary-500/60 dark:has-[:checked]:bg-primary-500/10"
                                >
                                    <input
                                        type={question.isMultipleAnswer ? "checkbox" : "radio"}
                                        name={`question-${question.id}`}
                                        checked={selected.includes(option.id)}
                                        onChange={() => toggle(question, option.id)}
                                        className="mt-0.5 h-4 w-4 accent-primary-600"
                                    />
                                    <span>{option.optionText}</span>
                                </label>
                            ))}
                        </div>

                        {isMissing && <p className="mt-2 text-xs text-rose-500">Please answer this question.</p>}
                    </fieldset>
                );
            })}
        </div>
    );
};

export default QuizQuestionList;
