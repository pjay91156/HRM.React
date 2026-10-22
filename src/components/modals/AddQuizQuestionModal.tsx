import React, { useState } from 'react';
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { type ModuleQuizQuestion, type ModuleQuizQuestionFormData } from "../../models/ModuleQuiz";
import { Button, FormField, IconButton, Input, Modal, Select, Textarea } from "../ui";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

interface QuestionFieldsData {
    questionText: string;
    answerType: "single" | "multiple";
    options: { optionId?: string; optionText: string; isCorrect: boolean }[];
}

const emptyFormValues: QuestionFieldsData = {
    questionText: "",
    answerType: "single",
    options: [
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false }
    ]
};

interface AddQuizQuestionModalProps {
    onClose: () => void;
    onSubmit: (data: ModuleQuizQuestionFormData) => Promise<void>;
    loading?: boolean;
    editingQuestion?: ModuleQuizQuestion | null;
}

// Mounted by the page only while open, so every open starts from a clean form.
const AddQuizQuestionModal: React.FC<AddQuizQuestionModalProps> = ({
    onClose,
    onSubmit: onSubmitQuestion,
    loading = false,
    editingQuestion = null
}) => {
    const isEditMode = !!editingQuestion;
    const [optionsError, setOptionsError] = useState<string | null>(null);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        getValues,
        formState: { errors }
    } = useForm<QuestionFieldsData>({
        defaultValues: editingQuestion
            ? {
                questionText: editingQuestion.questionText,
                answerType: editingQuestion.isMultipleAnswer ? "multiple" : "single",
                options: editingQuestion.options.map((option) => ({
                    optionId: option.id,
                    optionText: option.optionText,
                    isCorrect: option.isCorrect
                }))
            }
            : emptyFormValues
    });

    const { fields, append, remove, move } = useFieldArray({ control, name: "options", keyName: "fieldKey" });
    const answerType = useWatch({ control, name: "answerType" });
    const watchedOptions = useWatch({ control, name: "options" });
    const isMultiple = answerType === "multiple";

    const setCorrect = (index: number, checked: boolean) => {
        setOptionsError(null);

        if (isMultiple) {
            setValue(`options.${index}.isCorrect`, checked);
            return;
        }

        // A single-answer question has exactly one correct option.
        getValues("options").forEach((_, optionIndex) => {
            setValue(`options.${optionIndex}.isCorrect`, optionIndex === index);
        });
    };

    const handleAnswerTypeChange = (value: string) => {
        setOptionsError(null);

        if (value !== "single") return;

        // Keep only the first correct option when switching to single answer.
        const firstCorrect = getValues("options").findIndex((option) => option.isCorrect);
        getValues("options").forEach((_, optionIndex) => {
            setValue(`options.${optionIndex}.isCorrect`, optionIndex === firstCorrect);
        });
    };

    const onSubmit = async (data: QuestionFieldsData) => {
        const options = data.options.map((option) => ({ ...option, optionText: option.optionText.trim() }));
        const correctCount = options.filter((option) => option.isCorrect).length;

        if (new Set(options.map((option) => option.optionText.toLowerCase())).size !== options.length) {
            setOptionsError("Answer options must be different from each other.");
            return;
        }

        if (data.answerType === "single" && correctCount !== 1) {
            setOptionsError("Mark exactly one option as the correct answer.");
            return;
        }

        if (data.answerType === "multiple" && correctCount === 0) {
            setOptionsError("Mark at least one option as a correct answer.");
            return;
        }

        setOptionsError(null);

        await onSubmitQuestion({
            questionText: data.questionText.trim(),
            isMultipleAnswer: data.answerType === "multiple",
            options: options.map((option) => ({
                id: option.optionId,
                optionText: option.optionText,
                isCorrect: option.isCorrect
            }))
        });
    };

    return (
        <Modal
            isOpen
            onClose={onClose}
            title={isEditMode ? "Edit Question" : "Add Question"}
            size="lg"
            closeOnOverlayClick={!loading}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={loading}>
                        {isEditMode ? "Update Question" : "Add Question"}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Question */}
                <FormField label="Question" required error={errors.questionText?.message}>
                    <Textarea
                        rows={3}
                        {...register("questionText", {
                            validate: (value) => {
                                const trimmed = value.trim();
                                if (!trimmed) return "Question text is required and cannot contain only spaces.";
                                if (trimmed.length > 1000) return "Question text cannot exceed 1000 characters.";
                                return true;
                            }
                        })}
                        placeholder="Type the question"
                        error={!!errors.questionText}
                        disabled={loading}
                    />
                </FormField>

                {/* Answer type */}
                <FormField label="Answer Type" required>
                    <Select
                        {...register("answerType", { onChange: (e) => handleAnswerTypeChange(e.target.value) })}
                        disabled={loading}
                    >
                        <option value="single">Single answer (one correct option)</option>
                        <option value="multiple">Multiple answers (one or more correct options)</option>
                    </Select>
                </FormField>

                {/* Options */}
                <FormField
                    label="Answer Options"
                    required
                    error={optionsError ?? undefined}
                    hint={isMultiple ? "Tick every correct option." : "Select the one correct option."}
                >
                    <div className="space-y-2">
                        {fields.map((field, index) => (
                            <div key={field.fieldKey} className="flex items-start gap-2">
                                <input
                                    type={isMultiple ? "checkbox" : "radio"}
                                    name="correct-option"
                                    aria-label={`Option ${index + 1} is correct`}
                                    title="Correct answer"
                                    checked={!!watchedOptions?.[index]?.isCorrect}
                                    onChange={(e) => setCorrect(index, e.target.checked)}
                                    disabled={loading}
                                    className="mt-3 h-4 w-4 shrink-0 accent-primary-600"
                                />
                                <div className="min-w-0 flex-1">
                                    <Input
                                        {...register(`options.${index}.optionText`, {
                                            validate: (value) => {
                                                const trimmed = value.trim();
                                                if (!trimmed) return "Answer options cannot be empty.";
                                                if (trimmed.length > 500) return "An answer option cannot exceed 500 characters.";
                                                return true;
                                            },
                                            onChange: () => setOptionsError(null)
                                        })}
                                        type="text"
                                        placeholder={`Option ${index + 1}`}
                                        error={!!errors.options?.[index]?.optionText}
                                        disabled={loading}
                                    />
                                    {errors.options?.[index]?.optionText && (
                                        <p className="mt-1 text-xs text-rose-500">{errors.options[index]?.optionText?.message}</p>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center pt-1">
                                    <IconButton label="Move option up" disabled={loading || index === 0} onClick={() => move(index, index - 1)}>
                                        <ArrowUp size={15} />
                                    </IconButton>
                                    <IconButton
                                        label="Move option down"
                                        disabled={loading || index === fields.length - 1}
                                        onClick={() => move(index, index + 1)}
                                    >
                                        <ArrowDown size={15} />
                                    </IconButton>
                                    <IconButton
                                        label="Remove option"
                                        tone="danger"
                                        disabled={loading || fields.length <= MIN_OPTIONS}
                                        onClick={() => {
                                            setOptionsError(null);
                                            remove(index);
                                        }}
                                    >
                                        <Trash2 size={15} />
                                    </IconButton>
                                </div>
                            </div>
                        ))}
                    </div>
                </FormField>

                <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Plus size={14} />}
                    disabled={loading || fields.length >= MAX_OPTIONS}
                    onClick={() => append({ optionText: "", isCorrect: false })}
                >
                    Add Option
                </Button>
            </form>
        </Modal>
    );
};

export default AddQuizQuestionModal;
