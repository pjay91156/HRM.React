import React, { useEffect, useMemo, useState } from "react";
import { Search, CalendarDays, Sparkles, Filter } from "lucide-react";

import { getMyRegularizationRequests } from "../services/regularizeAttendanceService";
import type { ManagerPendingRegularizationResponse } from "../models/RegularizeAttendance";
import Loader from "../components/common/Loader";

const MyRegularizationRequests: React.FC = () => {
  const [requests, setRequests] = useState<ManagerPendingRegularizationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    loadData();
  }, []);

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

  const summary = useMemo(() => ({
    pending: requests.filter((x) => x.status === "Pending").length,
    approved: requests.filter((x) => x.status === "Approved").length,
    rejected: requests.filter((x) => x.status === "Rejected").length,
  }), [requests]);

  const getStatusBadge = (statusValue: string) => {
    const normalized = statusValue.toLowerCase();
    if (normalized === "approved") {
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    }
    if (normalized === "rejected") {
      return "bg-rose-50 text-rose-700 border border-rose-200";
    }
    return "bg-amber-50 text-amber-700 border border-amber-200";
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Sparkles size={16} />
            My Attendance Regularization Requests
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Track your submitted requests</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">See the status of every regularization request you've submitted.</p>
        </div>
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2"><CalendarDays size={16} className="text-indigo-500" /> Pending review</div>
          <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{summary.pending} awaiting approval</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <div className="text-sm font-medium text-amber-700">Pending</div>
          <div className="mt-2 text-2xl font-semibold text-amber-900">{summary.pending}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <div className="text-sm font-medium text-emerald-700">Approved</div>
          <div className="mt-2 text-2xl font-semibold text-emerald-900">{summary.approved}</div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 shadow-sm">
          <div className="text-sm font-medium text-rose-700">Rejected</div>
          <div className="mt-2 text-2xl font-semibold text-rose-900">{summary.rejected}</div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-700 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Your requests</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Every regularization request you've submitted, most recent first.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                placeholder="Search by reason"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-600 dark:text-slate-400">
              <Filter size={16} className="text-slate-400 dark:text-slate-500" />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-transparent outline-none"
              >
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[220px] items-center justify-center"><Loader /></div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 m-4 text-sm text-slate-500 dark:text-slate-400">
            No regularization requests found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Attendance Date</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Requested On</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Changes</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Reason</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filtered.map((item) => (
                  <tr key={item.attendanceId} className="hover:bg-slate-50/80">
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400">{new Date(item.attendanceDate).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400">{new Date(item.requestedOn).toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {item.changeTypes.split(", ").map((change) => (
                          <span key={change} className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                            {change}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="line-clamp-2">{item.reason}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRegularizationRequests;
