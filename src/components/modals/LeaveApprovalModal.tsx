import React from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { Modal, FormField, Textarea, Button } from "../ui";

interface LeaveApprovalModalProps {
    isOpen: boolean;
    action: "approve" | "reject";
    employeeName: string;
    comments: string;
    loading: boolean;
    onCommentsChange: (value: string) => void;
    onClose: () => void;
    onConfirm: () => void;
}

const LeaveApprovalModal: React.FC<LeaveApprovalModalProps> = ({
    isOpen,
    action,
    employeeName,
    comments,
    loading,
    onCommentsChange,
    onClose,
    onConfirm
}) => {
    const isApprove = action === "approve";

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="sm"
            title={
                <span className="flex items-center gap-3">
                    <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                            isApprove
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                                : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
                        }`}
                    >
                        {isApprove ? <CheckCircle size={20} /> : <XCircle size={20} />}
                    </span>
                    {isApprove ? "Approve Leave" : "Reject Leave"}
                </span>
            }
            footer={
                <>
                    <Button variant="secondary" disabled={loading} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant={isApprove ? "primary" : "danger"}
                        disabled={loading}
                        isLoading={loading}
                        onClick={onConfirm}
                        className={isApprove ? "!bg-emerald-600 hover:!bg-emerald-700 focus-visible:!ring-emerald-500/40" : undefined}
                    >
                        {isApprove ? "Approve Leave" : "Reject Leave"}
                    </Button>
                </>
            }
        >
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Are you sure you want to{" "}
                <span className="font-semibold">{isApprove ? "approve" : "reject"}</span>{" "}
                leave request for{" "}
                <span className="font-semibold">{employeeName}</span>?
            </p>

            <FormField label={isApprove ? "Comments" : "Reason for rejection"}>
                <Textarea
                    rows={4}
                    value={comments}
                    onChange={(e) => onCommentsChange(e.target.value)}
                    placeholder={isApprove ? "Optional comments" : "Reason for rejection"}
                />
            </FormField>
        </Modal>
    );
};

export default LeaveApprovalModal;
