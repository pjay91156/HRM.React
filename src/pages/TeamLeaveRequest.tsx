import React, { useEffect, useMemo, useState } from "react";
import leaveRequestService from "../services/leaveRequestService";
import { Check, ClipboardList, Search, X } from "lucide-react";
import { type TeamLeaveRequest } from "../models/LeaveRequest";
import LeaveApprovalModal from "../components/modals/LeaveApprovalModal";
import {
    EmptyState,
    IconButton,
    Input,
    PageHeader,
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
} from "../components/ui";

const PAGE_SIZE = 10;

const TeamLeaveRequests: React.FC = () => {
    const [requests, setRequests] = useState<TeamLeaveRequest[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<string>("Pending");
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);

    const [actionType, setActionType] =
        useState<"approve" | "reject">("approve");

    const [selectedRequest,
        setSelectedRequest] =
        useState<TeamLeaveRequest | null>(null);

    const [comments, setComments] =
        useState("");

    const [actionLoading,
        setActionLoading] =
        useState(false);

    useEffect(() => {
        fetchTeamLeaves();
    }, []);

    useEffect(() => {
        setPage(1);
    }, [selectedStatus, searchTerm]);

    const fetchTeamLeaves = async () => {
        try {
            setLoading(true);

            const response = await leaveRequestService.getTeamLeaves();

            if (response.success) {
                setRequests(response.data ?? []);
            }
        } catch (error) {
            console.error("Error fetching team leaves:", error);
        } finally {
            setLoading(false);
        }
    };
    const handleApproveClick = (
        request: TeamLeaveRequest
    ) => {

        setSelectedRequest(request);
        setActionType("approve");
        setComments("");
        setModalOpen(true);
    };

    const handleRejectClick = (
        request: TeamLeaveRequest
    ) => {

        setSelectedRequest(request);
        setActionType("reject");
        setComments("");
        setModalOpen(true);
    };
    const filteredRequests = useMemo(() => {
        return requests
            .filter((req) => selectedStatus === "All" || req.status === selectedStatus)
            .filter((req) =>
                searchTerm.trim() === "" ||
                req.employeeName.toLowerCase().includes(searchTerm.trim().toLowerCase())
            );
    }, [requests, selectedStatus, searchTerm]);

    const paginatedRequests = filteredRequests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleConfirmAction = async () => {

        if (!selectedRequest) return;

        try {

            setActionLoading(true);

            const response =
                await leaveRequestService.approveRejectLeave({
                    leaveRequestId:
                        selectedRequest.leaveRequestId,

                    status:
                        actionType === "approve"
                            ? 2
                            : 3,

                    comments
                });

            if (response.success) {

                setModalOpen(false);

                await fetchTeamLeaves();
            }
        }
        catch (error) {

            console.error(
                "Error approving/rejecting leave:",
                error
            );
        }
        finally {

            setActionLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Team Leave Requests"
                description="Review and take action on your team's leave requests"
            />

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="w-full sm:max-w-xs">
                    <Input
                        leftIcon={<Search size={16} />}
                        placeholder="Search requests..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="w-full sm:w-48">
                    <Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="All">All</option>
                    </Select>
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Employee</TH>
                            <TH>Leave Type</TH>
                            <TH>From</TH>
                            <TH>To</TH>
                            <TH>Days</TH>
                            <TH>Reason</TH>
                            <TH>Applied On</TH>
                            <TH>Status</TH>
                            <TH className="text-right">Action</TH>
                        </tr>
                    </THead>

                    <TBody>
                        {paginatedRequests.map((req) => (
                            <TR key={req.leaveRequestId}>
                                <TD className="font-medium text-slate-900 dark:text-slate-100">
                                    {req.employeeName}
                                </TD>

                                <TD>{req.leaveType}</TD>

                                <TD>{new Date(req.fromDate).toLocaleDateString()}</TD>

                                <TD>{new Date(req.toDate).toLocaleDateString()}</TD>

                                <TD>{req.totalDays}</TD>

                                <TD>{req.reason}</TD>

                                <TD>{new Date(req.appliedOn).toLocaleDateString()}</TD>

                                <TD>
                                    <StatusBadge status={req.status} />
                                </TD>

                                <TD className="text-right">
                                    {req.status === "Pending" && (
                                        <div className="flex items-center justify-end gap-1">
                                            <IconButton
                                                label="Approve leave request"
                                                onClick={() => handleApproveClick(req)}
                                                className="hover:!text-emerald-600 hover:!bg-emerald-50 dark:hover:!text-emerald-400 dark:hover:!bg-emerald-500/10"
                                            >
                                                <Check size={16} />
                                            </IconButton>

                                            <IconButton
                                                label="Reject leave request"
                                                tone="danger"
                                                onClick={() => handleRejectClick(req)}
                                            >
                                                <X size={16} />
                                            </IconButton>
                                        </div>
                                    )}
                                </TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && filteredRequests.length === 0 && (
                <EmptyState
                    icon={ClipboardList}
                    title="No leave requests found"
                    description="Try adjusting your search or status filter."
                />
            )}

            {filteredRequests.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredRequests.length} onPageChange={setPage} />
            )}

            <LeaveApprovalModal
                isOpen={modalOpen}
                action={actionType}
                employeeName={
                    selectedRequest?.employeeName ?? ""
                }
                comments={comments}
                loading={actionLoading}
                onCommentsChange={setComments}
                onClose={() => setModalOpen(false)}
                onConfirm={handleConfirmAction}
            />
        </div>
    );
};

export default TeamLeaveRequests;
