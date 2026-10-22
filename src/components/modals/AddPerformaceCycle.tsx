import { PerformanceCycleStatus, type PerformanceCycle, type PerformanceCycleFormData } from "../../models/PerformaceCycle";
import React, { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { Modal, FormField, Input, Select, Button } from "../ui";

const emptyFormValues: PerformanceCycleFormData = {
    cycleName: "",
    reviewPeriodStart: "",
    reviewPeriodEnd: "",
    employeeReviewStart: "",
    employeeReviewEnd: "",
    managerReviewStart: "",
    managerReviewEnd: "",
    status: PerformanceCycleStatus.Draft
};

const performanceCycleStatusOptions = [
    { value: PerformanceCycleStatus.Draft, label: "Draft" },
    { value: PerformanceCycleStatus.Active, label: "Active" },
    { value: PerformanceCycleStatus.Completed, label: "Completed" },
    { value: PerformanceCycleStatus.Cancelled, label: "Cancelled" }
];

interface AddPerformanceCycleProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PerformanceCycleFormData) => Promise<void>;
    loading?: boolean;
    editingCycle?: PerformanceCycle | null;
}
const AddPerformanceCycleModal: React.FC<AddPerformanceCycleProps> = ({
    isOpen,
    onClose,
    onSubmit: onSubmitCycle,
    loading = false,
    editingCycle = null

}) => {
    const isEditMode = !!editingCycle;

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors }
    } = useForm<PerformanceCycleFormData>({
        defaultValues: emptyFormValues
    });

    useEffect(() => {
        if (!isOpen) return;

        if (editingCycle) {
            reset({
                cycleName: editingCycle.cycleName,
                reviewPeriodStart: editingCycle.reviewPeriodStart,
                reviewPeriodEnd: editingCycle.reviewPeriodEnd,
                employeeReviewStart: editingCycle.employeeReviewStart,
                employeeReviewEnd: editingCycle.employeeReviewEnd,
                managerReviewStart: editingCycle.managerReviewStart,
                managerReviewEnd: editingCycle.managerReviewEnd,
                status: editingCycle.status
            });
        } else {
            reset(emptyFormValues);
        }
    }, [isOpen, editingCycle, reset]);

    const reviewPeriodStart = watch("reviewPeriodStart");
    const reviewPeriodEnd = watch("reviewPeriodEnd");
    const employeeReviewStart = watch("employeeReviewStart");
    const employeeReviewEnd = watch("employeeReviewEnd");
    const managerReviewStart = watch("managerReviewStart");

    const onSubmit = async (data: PerformanceCycleFormData) => {
        await onSubmitCycle(data);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Performance Cycle" : "Add Performance Cycle"}
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" form="add-performance-cycle-form" isLoading={loading}>
                        {isEditMode ? "Update Cycle" : "Save Cycle"}
                    </Button>
                </>
            }
        >
            <form id="add-performance-cycle-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <FormField label="Cycle Name" required error={errors.cycleName?.message}>
                    <Input
                        type="text"
                        placeholder="e.g. FY 2026 Annual Review"
                        error={!!errors.cycleName}
                        {...register("cycleName", { required: "Cycle Name is required." })}
                    />
                </FormField>

                <FormField label="Status" required error={errors.status?.message}>
                    <Select
                        error={!!errors.status}
                        {...register("status", { required: "Status is required.", valueAsNumber: true })}
                    >
                        {performanceCycleStatusOptions.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </Select>
                </FormField>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Review Period</h3>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="Start Date" required error={errors.reviewPeriodStart?.message}>
                        <Input
                            type="date"
                            error={!!errors.reviewPeriodStart}
                            {...register("reviewPeriodStart", { required: "Review Period Start Date is required." })}
                        />
                    </FormField>

                    <FormField label="End Date" required error={errors.reviewPeriodEnd?.message}>
                        <Input
                            type="date"
                            error={!!errors.reviewPeriodEnd}
                            {...register("reviewPeriodEnd", {
                                required: "Review Period End Date is required.",
                                validate: (value) => {
                                    const start = new Date(reviewPeriodStart);
                                    const end = new Date(value);

                                    if (end <= start) {
                                        return "Review Period End Date must be greater than Review Period Start Date.";
                                    }

                                    const months =
                                        (end.getFullYear() - start.getFullYear()) * 12 +
                                        (end.getMonth() - start.getMonth());

                                    if (months < 5) {
                                        return "Review Period must be at least 5 months.";
                                    }

                                    return true;
                                }
                            })}
                        />
                    </FormField>
                </div>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Employee Review</h3>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="Start Date" required error={errors.employeeReviewStart?.message}>
                        <Input
                            type="date"
                            error={!!errors.employeeReviewStart}
                            {...register("employeeReviewStart", {
                                required: "Employee Review Start Date is required.",
                                validate: (value) => {
                                    if (new Date(value) <= new Date(reviewPeriodEnd)) {
                                        return "Employee Review Start Date must be greater than Review Period End Date.";
                                    }

                                    return true;
                                }
                            })}
                        />
                    </FormField>

                    <FormField label="End Date" required error={errors.employeeReviewEnd?.message}>
                        <Input
                            type="date"
                            error={!!errors.employeeReviewEnd}
                            {...register("employeeReviewEnd", {
                                required: "Employee Review End Date is required.",
                                validate: (value) => {
                                    if (new Date(value) <= new Date(employeeReviewStart)) {
                                        return "Employee Review End Date must be greater than Employee Review Start Date.";
                                    }

                                    return true;
                                }
                            })}
                        />
                    </FormField>
                </div>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Manager Review</h3>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="Start Date" required error={errors.managerReviewStart?.message}>
                        <Input
                            type="date"
                            error={!!errors.managerReviewStart}
                            {...register("managerReviewStart", {
                                required: "Manager Review Start Date is required.",
                                validate: (value) => {
                                    if (new Date(value) <= new Date(employeeReviewEnd)) {
                                        return "Manager Review Start Date must be greater than Employee Review End Date.";
                                    }

                                    return true;
                                }
                            })}
                        />
                    </FormField>

                    <FormField label="End Date" required error={errors.managerReviewEnd?.message}>
                        <Input
                            type="date"
                            error={!!errors.managerReviewEnd}
                            {...register("managerReviewEnd", {
                                required: "Manager Review End Date is required.",
                                validate: (value) => {
                                    if (new Date(value) <= new Date(managerReviewStart)) {
                                        return "Manager Review End Date must be greater than Manager Review Start Date.";
                                    }

                                    return true;
                                }
                            })}
                        />
                    </FormField>
                </div>
            </form>
        </Modal>
    );
}
export default AddPerformanceCycleModal;
