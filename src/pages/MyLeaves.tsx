import React, { useEffect, useState } from "react";
import leaveRequestService from "../services/leaveRequestService";
import { Eye, Filter, Inbox, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDateDMY } from "../utils/datetime";
import LeaveDetailsModal from "../components/modals/LeaveDetailsModal";
import {
  Button,
  Card,
  DatePicker,
  EmptyState,
  FormField,
  IconButton,
  PageHeader,
  Pagination,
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

interface LeaveRequest {
  id: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  totalDays: number;
  reason: string;
  status: number;
  appliedOn: string;
  leaveDuration?: number;
  approverComments?: string | null;
}

// Status starts from 1 as requested
const statusConfig = [
  { label: "Pending", status: 1, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-500/10", border: "border-amber-600" },
  { label: "Approved", status: 2, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-500/10", border: "border-emerald-600" },
  { label: "Rejected", status: 3, color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-500/10", border: "border-rose-600" },
  { label: "Cancelled", status: 4, color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-50 dark:bg-slate-800", border: "border-slate-600" },
];

const PAGE_SIZE = 10;

const MyLeaves: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");
  const [viewingLeave, setViewingLeave] = useState<LeaveRequest | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [selectedStatus, fromDateFilter, toDateFilter]);

  const fetchMyLeaves = async () => {
    setLoading(true);
    try {
      const response = await leaveRequestService.getMyLeaves();
      if (response.success) setLeaves(response.data);
    } finally {
      setLoading(false);
    }
  };

  // Show leaves that overlap the selected range (dates compared as yyyy-mm-dd strings)
  const dateFilteredLeaves = leaves.filter((l) => {
    if (fromDateFilter && l.toDate.slice(0, 10) < fromDateFilter) return false;
    if (toDateFilter && l.fromDate.slice(0, 10) > toDateFilter) return false;
    return true;
  });

  const filteredLeaves = selectedStatus === null
    ? dateFilteredLeaves
    : dateFilteredLeaves.filter((l) => l.status === selectedStatus);

  const paginatedLeaves = filteredLeaves.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Leaves"
        description="Track and manage your leave requests"
        actions={
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate("/leave-request")}>
            Apply Leave
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div
          onClick={() => setSelectedStatus(null)}
          className={`p-5 rounded-xl border cursor-pointer transition-all ${selectedStatus === null ? "border-primary-600 bg-white dark:bg-slate-900 shadow-sm" : "border-transparent bg-primary-50 dark:bg-primary-500/10"}`}
        >
          <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">Total Requests</p>
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">{dateFilteredLeaves.length}</p>
        </div>

        {statusConfig.map((item) => {
          const isSelected = selectedStatus === item.status;
          return (
            <div
              key={item.status}
              onClick={() => setSelectedStatus(item.status)}
              className={`p-5 rounded-xl border cursor-pointer transition-all ${isSelected ? `border-2 ${item.border} bg-white dark:bg-slate-900 shadow-sm` : `border-transparent ${item.bg}`}`}
            >
              <p className={`text-sm font-medium ${item.color}`}>{item.label}</p>
              <p className={`text-2xl font-bold mt-1 ${item.color}`}>
                {dateFilteredLeaves.filter(l => l.status === item.status).length}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <Card title={<span className="flex items-center gap-2"><Filter size={15} /> Filters</span>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FormField label="From Date">
            <DatePicker value={fromDateFilter} onChange={setFromDateFilter} max={toDateFilter || undefined} placeholder="dd/mm/yyyy" formatValue={(v) => formatDateDMY(v, "/")} clearable />
          </FormField>
          <FormField label="To Date">
            <DatePicker value={toDateFilter} onChange={setToDateFilter} min={fromDateFilter || undefined} placeholder="dd/mm/yyyy" formatValue={(v) => formatDateDMY(v, "/")} clearable />
          </FormField>
        </div>
      </Card>

      {/* Table Section */}
      <TableContainer>
        <Table>
          <THead>
            <tr>
              <TH>Leave Type</TH>
              <TH>From</TH>
              <TH>To</TH>
              <TH>Days</TH>
              <TH>Status</TH>
              <TH>Actions</TH>
            </tr>
          </THead>
          <TBody>
            {paginatedLeaves.map((leave) => {
              const config = statusConfig.find(c => c.status === leave.status);
              return (
                <TR key={leave.id}>
                  <TD className="font-medium text-slate-900 dark:text-slate-100">{leave.leaveType}</TD>
                  <TD>{formatDateDMY(leave.fromDate)}</TD>
                  <TD>{formatDateDMY(leave.toDate)}</TD>
                  <TD>{leave.totalDays}</TD>
                  <TD>
                    <StatusBadge status={config?.label ?? "Unknown"} />
                  </TD>
                  <TD>
                    <IconButton label="View leave request" tone="primary" onClick={() => setViewingLeave(leave)}>
                      <Eye size={16} />
                    </IconButton>
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
        <TableLoadingOverlay show={loading} />
      </TableContainer>

      {!loading && filteredLeaves.length === 0 && (
        <EmptyState
          icon={Inbox}
          title="No leave requests found"
          description="Try adjusting your filters or apply for a new leave."
        />
      )}

      {filteredLeaves.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredLeaves.length} onPageChange={setPage} />
      )}

      <LeaveDetailsModal
        isOpen={!!viewingLeave}
        leave={viewingLeave}
        statusLabel={statusConfig.find(c => c.status === viewingLeave?.status)?.label ?? "Unknown"}
        onClose={() => setViewingLeave(null)}
      />
    </div>
  );
};

export default MyLeaves;
