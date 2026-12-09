import React from "react";
import { Modal, Button, StatusBadge } from "../ui";
import { formatDateDMY } from "../../utils/datetime";

export interface LeaveDetails {
    leaveType: string;
    fromDate: string;
    toDate: string;
    totalDays: number;
    leaveDuration?: number;
    reason?: string | null;
    approverComments?: string | null;
}

interface LeaveDetailsModalProps {
    isOpen: boolean;
    leave: LeaveDetails | null;
    statusLabel: string;
    onClose: () => void;
}

const durationLabel = (d?: number) => (d === 2 ? "Half Day" : d === 1 ? "Full Day" : "-");

const DetailRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">{children}</dd>
    </div>
);

const LeaveDetailsModal: React.FC<LeaveDetailsModalProps> = ({ isOpen, leave, statusLabel, onClose }) => {
    if (!leave) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            title="Leave Request Details"
            footer={
                <Button variant="secondary" onClick={onClose}>
                    Close
                </Button>
            }
        >
            <dl className="grid grid-cols-2 gap-4">
                <DetailRow label="Leave Type">{leave.leaveType}</DetailRow>
                <DetailRow label="Status">
                    <StatusBadge status={statusLabel} />
                </DetailRow>
                <DetailRow label="From">{formatDateDMY(leave.fromDate)}</DetailRow>
                <DetailRow label="To">{formatDateDMY(leave.toDate)}</DetailRow>
                <DetailRow label="Total Days">{leave.totalDays}</DetailRow>
                <DetailRow label="Duration">{durationLabel(leave.leaveDuration)}</DetailRow>
                <div className="col-span-2">
                    <DetailRow label="Reason">
                        <span className="whitespace-pre-wrap">{leave.reason?.trim() || "-"}</span>
                    </DetailRow>
                </div>
                <div className="col-span-2">
                    <DetailRow label="Approver Comments">
                        <span className="whitespace-pre-wrap">{leave.approverComments?.trim() || "-"}</span>
                    </DetailRow>
                </div>
            </dl>
        </Modal>
    );
};

export default LeaveDetailsModal;
