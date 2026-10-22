import React, { useEffect, useMemo, useState } from 'react';
import { FileSpreadsheet, Filter } from 'lucide-react';

import floorService from '../services/floorService';
import meetingRoomBookingService from '../services/meetingRoomBookingService';
import { type Floor } from "../models/Floor";
import { type MeetingRoomBooking } from "../models/MeetingRoomBooking";
import { formatDate, formatTime } from "../utils/datetime";
import {
    Card,
    EmptyState,
    FormField,
    Pagination,
    Select,
    StatusBadge,
    Table,
    TableContainer,
    TableLoadingOverlay,
    TBody,
    TD,
    TH,
    THead,
    TR,
    PageHeader,
    Input
} from "../components/ui";

const PAGE_SIZE = 10;

const BookingReport: React.FC = () => {
    const [floors, setFloors] = useState<Floor[]>([]);
    const [bookings, setBookings] = useState<MeetingRoomBooking[]>([]);
    const [loading, setLoading] = useState(false);

    const [floorId, setFloorId] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [status, setStatus] = useState<'' | 'Confirmed' | 'Cancelled'>('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        floorService.getFloors().then((res) => setFloors(res.data || [])).catch(console.error);
    }, []);

    useEffect(() => {
        loadBookings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [floorId, fromDate, toDate, status]);

    useEffect(() => {
        setPage(1);
    }, [floorId, fromDate, toDate, status]);

    const loadBookings = async () => {
        try {
            setLoading(true);
            const response = await meetingRoomBookingService.getBookings({
                floorId: floorId || undefined,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
                status: status || undefined
            });
            setBookings(response.data || []);
        } catch (error) {
            console.error("Error loading booking report:", error);
        } finally {
            setLoading(false);
        }
    };

    const paginatedBookings = useMemo(
        () => bookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        [bookings, page]
    );

    return (
        <div className="space-y-6">
            <PageHeader title="Booking Report" description="All meeting room bookings across the organization" />

            {/* FILTERS */}
            <Card title={<span className="flex items-center gap-2"><Filter size={15} /> Filters</span>}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <FormField label="Floor">
                        <Select value={floorId} onChange={(e) => setFloorId(e.target.value)}>
                            <option value="">All Floors</option>
                            {floors.map((floor) => (
                                <option key={floor.id} value={floor.id}>{floor.name}</option>
                            ))}
                        </Select>
                    </FormField>
                    <FormField label="From">
                        <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                    </FormField>
                    <FormField label="To">
                        <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    </FormField>
                    <FormField label="Status">
                        <Select value={status} onChange={(e) => setStatus(e.target.value as '' | 'Confirmed' | 'Cancelled')}>
                            <option value="">All</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Cancelled">Cancelled</option>
                        </Select>
                    </FormField>
                </div>
            </Card>

            {/* TABLE */}
            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Date</TH>
                            <TH>Time</TH>
                            <TH>Room</TH>
                            <TH>Floor</TH>
                            <TH>Booked By</TH>
                            <TH>Attendees</TH>
                            <TH>Status</TH>
                        </tr>
                    </THead>

                    <TBody>
                        {paginatedBookings.map((booking) => (
                            <TR key={booking.id}>
                                <TD className="whitespace-nowrap">{formatDate(booking.bookingDate)}</TD>
                                <TD className="whitespace-nowrap">
                                    {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                                </TD>
                                <TD className="font-medium text-slate-900 dark:text-slate-100">{booking.meetingRoomName}</TD>
                                <TD>{booking.floorName}</TD>
                                <TD>{booking.employeeName}</TD>
                                <TD>{booking.numberOfAttendees ?? "—"}</TD>
                                <TD>
                                    <StatusBadge
                                        status={booking.status}
                                        tone={booking.status === "Confirmed" ? "success" : "danger"}
                                    />
                                </TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>

                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && bookings.length === 0 && (
                <EmptyState
                    icon={FileSpreadsheet}
                    title="No bookings found"
                    description="Try adjusting the filters above."
                />
            )}

            {bookings.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={bookings.length} onPageChange={setPage} />
            )}
        </div>
    );
};

export default BookingReport;
