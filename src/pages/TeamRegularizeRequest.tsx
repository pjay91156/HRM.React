import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  User,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";

import {
  getPendingRegularizationRequests,
  approveRejectRegularizationRequest,
  getRegularizationDetails,
} from "../services/regularizeAttendanceService";
import type { ManagerPendingRegularizationResponse, RegularizationDetailsResponse } from "../models/RegularizeAttendance";
import Loader from "../components/common/Loader";
import {
  PageHeader,
  Input,
  Select,
  IconButton,
  Button,
  FormField,
  Textarea,
  StatusBadge,
  TableContainer,
  Table,
  THead,
  TH,
  TBody,
  TR,
  TD,
  TableLoadingOverlay,
  EmptyState,
  Pagination,
  Modal,
} from "../components/ui";

const PAGE_SIZE = 10;

const TeamLeaveRequests: React.FC = () => {
  const [requests, setRequests] = useState<ManagerPendingRegularizationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Pending");
  const [page, setPage] = useState(1);
  const [selectedRequest, setSelectedRequest] = useState<ManagerPendingRegularizationResponse | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject">("approve");
  const [comments, setComments] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsData, setDetailsData] = useState<RegularizationDetailsResponse | null>(null);
  const [detailsRequest, setDetailsRequest] = useState<ManagerPendingRegularizationResponse | null>(null);
  const [panelComment, setPanelComment] = useState("");
  const [panelActionLoading, setPanelActionLoading] = useState(false);
  const [panelActionError, setPanelActionError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const loadData = async () => {
    setLoading(true);

    try {
      const response = await getPendingRegularizationRequests();
      setRequests(response);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClick = (request: ManagerPendingRegularizationResponse) => {
    setSelectedRequest(request);
    setActionType("approve");
    setComments("");
    setActionError(null);
    setModalOpen(true);
  };

  const handleRejectClick = (request: ManagerPendingRegularizationResponse) => {
    setSelectedRequest(request);
    setActionType("reject");
    setComments("");
    setActionError(null);
    setModalOpen(true);
  };

  const handleViewDetails = async (request: ManagerPendingRegularizationResponse) => {
    setDetailsRequest(request);
    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError(null);
    setDetailsData(null);
    setPanelComment("");
    setPanelActionError(null);

    try {
      const response = await getRegularizationDetails(request.attendanceId, request.employeeId);
      if (!response) {
        throw new Error("No regularization details were returned.");
      }

      setDetailsData(response);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load request details.";
      setDetailsError(message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsPanel = () => {
    setDetailsOpen(false);
    setDetailsData(null);
    setDetailsError(null);
    setDetailsRequest(null);
    setPanelComment("");
    setPanelActionError(null);
  };

  const handlePanelAction = async (action: "approve" | "reject") => {
    if (!detailsRequest) return;

    try {
      setPanelActionLoading(true);
      setPanelActionError(null);

      const response = await approveRejectRegularizationRequest({
        attendanceId: detailsRequest.attendanceId,
        employeeId: detailsRequest.employeeId,
        status: action === "approve" ? 2 : 3,
        comments: panelComment,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to update this request.");
      }

      await loadData();
      closeDetailsPanel();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to complete this action.";
      setPanelActionError(message);
    } finally {
      setPanelActionLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest) return;

    try {
      setActionLoading(true);
      setActionError(null);

      const response = await approveRejectRegularizationRequest({
        attendanceId: selectedRequest.attendanceId,
        employeeId: selectedRequest.employeeId,
        status: actionType === "approve" ? 2 : 3,
        comments,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to update this request.");
      }

      await loadData();
      setModalOpen(false);
      setSelectedRequest(null);
      setComments("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to complete this action.";
      setActionError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return requests.filter((x) => {
      const employee =
        x.employeeName.toLowerCase().includes(search.toLowerCase()) ||
        x.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
        x.reason.toLowerCase().includes(search.toLowerCase());

      const statusMatch = status === "" || x.status === status;
      return employee && statusMatch;
    });
  }, [requests, search, status]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const summary = useMemo(() => ({
    pending: requests.filter((x) => x.status === "Pending").length,
    approved: requests.filter((x) => x.status === "Approved").length,
    rejected: requests.filter((x) => x.status === "Rejected").length,
  }), [requests]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review and act on team regularization requests"
        description="Track attendance changes, review employee reasons, and approve or reject requests in one place."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-4 shadow-sm">
          <div className="text-sm font-medium text-amber-700 dark:text-amber-400">Pending</div>
          <div className="mt-2 text-2xl font-semibold text-amber-900 dark:text-amber-300">{summary.pending}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 p-4 shadow-sm">
          <div className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Approved</div>
          <div className="mt-2 text-2xl font-semibold text-emerald-900 dark:text-emerald-300">{summary.approved}</div>
        </div>
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 p-4 shadow-sm">
          <div className="text-sm font-medium text-rose-700 dark:text-rose-400">Rejected</div>
          <div className="mt-2 text-2xl font-semibold text-rose-900 dark:text-rose-300">{summary.rejected}</div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-72">
          <Input
            leftIcon={<Search size={16} />}
            placeholder="Search employee or reason"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44">
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="">All</option>
        </Select>
      </div>

      <TableContainer>
        <Table>
          <THead>
            <tr>
              <TH>Employee</TH>
              <TH>Attendance Date</TH>
              <TH>Requested On</TH>
              <TH>Changes</TH>
              <TH>Reason</TH>
              <TH>Status</TH>
              <TH className="text-right">Action</TH>
            </tr>
          </THead>
          <TBody>
            {paginated.map((item) => (
              <TR key={item.attendanceId}>
                <TD>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400">
                      <User size={16} />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">{item.employeeName}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">{item.employeeCode}</div>
                    </div>
                  </div>
                </TD>
                <TD>{new Date(item.attendanceDate).toLocaleDateString()}</TD>
                <TD>{new Date(item.requestedOn).toLocaleString()}</TD>
                <TD>
                  <div className="flex flex-wrap gap-2">
                    {item.changeTypes.split(", ").map((change) => (
                      <span key={change} className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                        {change}
                      </span>
                    ))}
                  </div>
                </TD>
                <TD className="max-w-xs">
                  <div className="line-clamp-2">{item.reason}</div>
                </TD>
                <TD>
                  <StatusBadge status={item.status} />
                </TD>
                <TD className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <IconButton label="View request details" onClick={() => handleViewDetails(item)}>
                      <Eye size={16} />
                    </IconButton>
                    {item.status.toLowerCase() === "pending" && (
                      <>
                        <IconButton label="Approve request" tone="primary" onClick={() => handleApproveClick(item)}>
                          <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400" />
                        </IconButton>
                        <IconButton label="Reject request" tone="danger" onClick={() => handleRejectClick(item)}>
                          <XCircle size={16} />
                        </IconButton>
                      </>
                    )}
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <TableLoadingOverlay show={loading} />
      </TableContainer>

      {!loading && filtered.length === 0 && (
        <EmptyState
          icon={Search}
          title="No regularization requests found"
          description="Try adjusting your search or status filter."
        />
      )}

      {filtered.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filtered.length} onPageChange={setPage} />
      )}

      <Modal
        isOpen={detailsOpen}
        onClose={closeDetailsPanel}
        title={detailsData?.employeeName || "Regularization details"}
        size="lg"
        footer={
          detailsData?.status === "Pending" ? (
            <>
              <Button variant="danger" disabled={panelActionLoading} onClick={() => handlePanelAction("reject")}>
                Reject
              </Button>
              <Button variant="primary" isLoading={panelActionLoading} onClick={() => handlePanelAction("approve")}>
                Approve
              </Button>
            </>
          ) : undefined
        }
      >
        {detailsData && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 text-sm">
            <div className="text-slate-500 dark:text-slate-400">
              {detailsData.departmentName}
              <span className="mx-1">&middot;</span>
              Employee ID: {detailsData.employeeCode}
            </div>
            <div className="text-right">
              <div className="text-slate-500 dark:text-slate-400">
                Attendance Date: <span className="font-medium text-slate-900 dark:text-slate-100">{new Date(detailsData.attendanceDate).toLocaleDateString()}</span>
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                Submitted On: <span className="font-medium text-slate-900 dark:text-slate-100">{new Date(detailsData.requestedOn).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {detailsLoading ? (
          <div className="flex justify-center py-8"><Loader size="md" /></div>
        ) : detailsError ? (
          <div className="rounded-xl border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-400">
            {detailsError}
          </div>
        ) : detailsData ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-primary-100 dark:border-primary-500/20 bg-primary-50 dark:bg-primary-500/10 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">Reason</div>
              <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">{detailsData.reason}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">Current Working Time</div>
                <div className="mt-1 text-xl font-bold text-rose-800 dark:text-rose-300">{detailsData.currentWorkingTime}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">After Approval (Proposed)</div>
                <div className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-300">{detailsData.proposedWorkingTime}</div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Existing Sessions (Current)</div>
              <TableContainer>
                <Table>
                  <THead>
                    <tr>
                      <TH>Session</TH>
                      <TH>Check In</TH>
                      <TH>Check Out</TH>
                      <TH>Working Time</TH>
                    </tr>
                  </THead>
                  <TBody>
                    {detailsData.existingSessions.map((session) => (
                      <TR key={session.sessionNumber}>
                        <TD>{session.sessionNumber}</TD>
                        <TD>{session.checkIn}</TD>
                        <TD>{session.checkOut}</TD>
                        <TD>{session.workingTime}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </TableContainer>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">Requested Changes</div>
                <StatusBadge status={detailsData.status} />
              </div>
              <TableContainer>
                <Table>
                  <THead>
                    <tr>
                      <TH>Action</TH>
                      <TH>Session</TH>
                      <TH>Current</TH>
                      <TH>Requested</TH>
                      <TH>Change</TH>
                    </tr>
                  </THead>
                  <TBody>
                    {detailsData.changes.map((change, index) => (
                      <TR key={`${change.changeType}-${index}`}>
                        <TD>
                          <StatusBadge
                            status={change.changeType}
                            tone={change.changeType.toLowerCase() === "add" ? "success" : change.changeType.toLowerCase() === "delete" ? "danger" : "warning"}
                          />
                        </TD>
                        <TD>
                          {change.sessionNumber}
                          {change.isNewSession ? " (New)" : ""}
                        </TD>
                        <TD>{change.current}</TD>
                        <TD>{change.requested}</TD>
                        <TD>{change.changeDescription}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </TableContainer>
            </div>

            {detailsData.status === "Pending" && (
              <FormField label="Manager Comment">
                <Textarea
                  rows={3}
                  value={panelComment}
                  onChange={(e) => setPanelComment(e.target.value)}
                  placeholder="Enter your comment..."
                />
                {panelActionError && (
                  <div className="mt-2 rounded-lg border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-400">
                    {panelActionError}
                  </div>
                )}
              </FormField>
            )}
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={modalOpen && !!selectedRequest}
        onClose={() => {
          setModalOpen(false);
          setSelectedRequest(null);
          setComments("");
          setActionError(null);
        }}
        title={selectedRequest ? `${actionType === "approve" ? "Approve" : "Reject"} Regularization` : ""}
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                setSelectedRequest(null);
                setComments("");
                setActionError(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant={actionType === "approve" ? "primary" : "danger"}
              isLoading={actionLoading}
              onClick={handleConfirmAction}
            >
              {actionType === "approve" ? "Approve" : "Reject"}
            </Button>
          </>
        }
      >
        {selectedRequest && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Decide whether to allow <span className="font-medium text-slate-900 dark:text-slate-100">{selectedRequest.employeeName}</span>'s attendance adjustment request and leave an optional note for the employee.
            </p>
            {actionError && (
              <div className="rounded-lg border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-400">
                {actionError}
              </div>
            )}
            <Textarea
              rows={4}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder={actionType === "approve" ? "Optional comments" : "Reason for rejection"}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeamLeaveRequests;
