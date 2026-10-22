import React, { useEffect, useMemo, useState } from "react";
import { Search, Filter, Eye } from "lucide-react";

import { getMyRegularizationRequests, getRegularizationDetails } from "../services/regularizeAttendanceService";
import type { ManagerPendingRegularizationResponse, RegularizationDetailsResponse } from "../models/RegularizeAttendance";
import Loader from "../components/common/Loader";
import { formatDateDMY } from "../utils/datetime";
import {
  PageHeader,
  Input,
  Select,
  IconButton,
  Card,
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

const MyRegularizationRequests: React.FC = () => {
  const [requests, setRequests] = useState<ManagerPendingRegularizationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsData, setDetailsData] = useState<RegularizationDetailsResponse | null>(null);


  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const loadData = async () => {
    setLoading(true);

    try {
      const response = await getMyRegularizationRequests();
      setRequests(response);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return requests.filter((x) => {
      const matchesSearch = x.reason.toLowerCase().includes(search.toLowerCase());
      const statusMatch = status === "" || x.status === status;
      return matchesSearch && statusMatch;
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

  const handleViewDetails = async (request: ManagerPendingRegularizationResponse) => {

    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError(null);
    setDetailsData(null);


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

  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Track your submitted requests"
        description="See the status of every regularization request you've submitted."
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

      <Card
        title="Your requests"
        description="Every regularization request you've submitted, most recent first."
        actions={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:w-72">
              <Input
                leftIcon={<Search size={16} />}
                placeholder="Search by reason"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="hidden text-slate-400 dark:text-slate-500 sm:block" />
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-36">
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </Select>
            </div>
          </div>
        }
        padding="none"
      >
        <div className="relative overflow-x-auto">
          <Table>
            <THead>
              <tr>
                <TH>Attendance Date</TH>
                <TH>Requested On</TH>
                <TH>Changes</TH>
                <TH>Reason</TH>
                <TH>Action</TH>
                <TH>Status</TH>
              </tr>
            </THead>
            <TBody>
              {paginated.map((item) => (
                <TR key={item.attendanceId}>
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
                    <IconButton label="View request details" onClick={() => handleViewDetails(item)}>
                      <Eye size={16} />
                    </IconButton>
                  </TD>
                  <TD>
                    <StatusBadge status={item.status} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <TableLoadingOverlay show={loading} />
        </div>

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
      </Card>

      <Modal
        isOpen={detailsOpen}
        onClose={closeDetailsPanel}
        title={detailsData?.employeeName || "Regularization details"}
        size="lg"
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
                Attendance Date: <span className="font-medium text-slate-900 dark:text-slate-100">{formatDateDMY(detailsData.attendanceDate, "/")}</span>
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
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default MyRegularizationRequests;
