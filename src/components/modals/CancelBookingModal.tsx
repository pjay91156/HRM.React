import React from 'react';
import { ConfirmDialog } from "../ui";

interface CancelBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    roomName: string;
    loading?: boolean;
}

const CancelBookingModal: React.FC<CancelBookingModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    roomName,
    loading = false
}) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Cancel Booking"
            description={
                <>
                    Are you sure you want to cancel the booking for{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{roomName}</span>?
                    This will free up the slot for other employees to book.
                </>
            }
            confirmLabel="Cancel Booking"
            cancelLabel="Keep Booking"
            tone="danger"
            isLoading={loading}
        />
    );
};

export default CancelBookingModal;
