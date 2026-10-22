import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Users, X, DoorOpen } from 'lucide-react';

import meetingRoomBookingService from '../services/meetingRoomBookingService';
import { type MeetingRoomBooking } from "../models/MeetingRoomBooking";
import { formatDate, formatTime, todayIso } from "../utils/datetime";
import CancelBookingModal from '../components/modals/CancelBookingModal';
import Loader from "../components/common/Loader";
import { Button, Card, EmptyState, IconButton, PageHeader, Pagination, StatusBadge } from "../components/ui";

type FilterTab = "upcoming" | "past" | "cancelled" | "all";

const PAGE_SIZE = 10;

const MyBookings: React.FC = () => {
    const [bookings, setBookings] = useState<MeetingRoomBooking[]>([]);
    const [loading, setLoading] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [activeTab, setActiveTab] = useState<FilterTab>("upcoming");
    const [page, setPage] = useState(1);

    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [bookingToCancel, setBookingToCancel] = useState<MeetingRoomBooking | null>(null);

    useEffect(() => {
        loadBookings();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [activeTab]);

    const loadBookings = async () => {
        try {
            setLoading(true);
            const response = await meetingRoomBookingService.getMyBookings();
            setBookings(response.data || []);
        } catch (error) {
            console.error("Error loading bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    const today = todayIso();

    const filteredBookings = useMemo(() => {
        return bookings
            .filter((booking) => {
                if (activeTab === "all") return true;
                if (activeTab === "cancelled") return booking.status === "Cancelled";
                if (activeTab === "upcoming") return booking.status === "Confirmed" && booking.bookingDate >= today;
                return booking.status === "Confirmed" && booking.bookingDate < today;
            })
            .sort((a, b) => (a.bookingDate + a.startTime).localeCompare(b.bookingDate + b.startTime));
    }, [bookings, activeTab, today]);

    const paginatedBookings = useMemo(
        () => filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        [filteredBookings, page]
    );

    const handleCancelClick = (booking: MeetingRoomBooking) => {
        setBookingToCancel(booking);
        setIsCancelModalOpen(true);
    };

    const handleConfirmCancel = async () => {
        if (!bookingToCancel) return;

        try {
            setCancelling(true);
            await meetingRoomBookingService.cancelBooking(bookingToCancel.id);
            setIsCancelModalOpen(false);
            setBookingToCancel(null);
            await loadBookings();
        } catch (error) {
            console.error("Error cancelling booking:", error);
        } finally {
            setCancelling(false);
        }
    };

    const tabs: { id: FilterTab; label: string }[] = [
        { id: "upcoming", label: "Upcoming" },
        { id: "past", label: "Past" },
        { id: "cancelled", label: "Cancelled" },
        { id: "all", label: "All" }
    ];

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <PageHeader title="My Bookings" description="Your meeting room reservations" />

            <div className="flex gap-2">
                {tabs.map((tab) => (
                    <Button
                        key={tab.id}
                        size="sm"
                        variant={activeTab === tab.id ? "primary" : "secondary"}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </Button>
                ))}
            </div>

            <div className="relative min-h-[160px]">
                {loading && (
                    <div className="absolute inset-0 z-40 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[1px] rounded-xl">
                        <Loader />
                    </div>
                )}

                {!loading && filteredBookings.length === 0 && (
                    <Card>
                        <EmptyState
                            icon={CalendarClock}
                            title="No bookings here"
                            description="Bookings you make will show up in the relevant tab."
                        />
                    </Card>
                )}

                {filteredBookings.length > 0 && (
                    <div className="space-y-3">
                        {paginatedBookings.map((booking) => (
                            <Card key={booking.id} padding="sm" bodyClassName="flex items-center gap-4">
                                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-300 shrink-0">
                                    <DoorOpen size={20} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{booking.meetingRoomName}</h3>
                                        <span className="text-xs text-slate-400 dark:text-slate-500">· {booking.floorName}</span>
                                        <StatusBadge
                                            status={booking.status}
                                            tone={booking.status === "Confirmed" ? "success" : "danger"}
                                        />
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                        {formatDate(booking.bookingDate)} · {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                                    </p>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{booking.reason}</p>
                                    {booking.numberOfAttendees && (
                                        <p className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 mt-1">
                                            <Users size={12} /> {booking.numberOfAttendees} attendees
                                        </p>
                                    )}
                                </div>

                                {booking.canCancel && (
                                    <IconButton
                                        label="Cancel booking"
                                        tone="danger"
                                        onClick={() => handleCancelClick(booking)}
                                    >
                                        <X size={18} />
                                    </IconButton>
                                )}
                            </Card>
                        ))}
                    </div>
                )}

                {filteredBookings.length > 0 && (
                    <Pagination
                        page={page}
                        pageSize={PAGE_SIZE}
                        totalItems={filteredBookings.length}
                        onPageChange={setPage}
                    />
                )}
            </div>

            <CancelBookingModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={handleConfirmCancel}
                roomName={bookingToCancel?.meetingRoomName ?? ""}
                loading={cancelling}
            />
        </div>
    );
};

export default MyBookings;
