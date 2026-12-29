"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  FileText,
  CalendarDays,
  UserRound,
  MapPin,
} from "lucide-react";
import api from "@/src/lib/api";

interface AuditLog {
  id: string;
  userId: string;
  branchId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  description: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  branch: {
    id: string;
    name: string;
  } | null;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [entity, setEntity] = useState("");
  const [search, setSearch] = useState("");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/audit-logs", {
        params: entity ? { entity } : {},
      });

      setLogs(response.data.data || []);
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };

        setError(
          apiError.response?.data?.message || "Failed to load audit logs",
        );
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadLogs = async () => {
      await fetchLogs();
    };

    loadLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const query = search.toLowerCase();

    return (
      log.user.name.toLowerCase().includes(query) ||
      log.user.email.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.entity.toLowerCase().includes(query) ||
      (log.description || "").toLowerCase().includes(query)
    );
  });

  const actionStyle = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-green-50 text-green-700";
      case "UPDATE":
        return "bg-blue-50 text-blue-700";
      case "DELETE":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Audit Logs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor important activities across the healthcare system.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <FileText className="mb-2 text-blue-600" size={22} />
          <p className="text-sm text-slate-500">Total Activities</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {logs.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <UserRound className="mb-2 text-purple-600" size={22} />
          <p className="text-sm text-slate-500">Unique Users</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {new Set(logs.map((log) => log.userId)).size}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <CalendarDays className="mb-2 text-green-600" size={22} />
          <p className="text-sm text-slate-500">Today&apos;s Activities</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {
              logs.filter(
                (log) =>
                  new Date(log.createdAt).toDateString() ===
                  new Date().toDateString(),
              ).length
            }
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search user, action or description..."
            className="w-full rounded-lg border text-black border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={entity}
          onChange={(event) => setEntity(event.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none text-black focus:border-blue-500"
        >
          <option value="">All Entities</option>
          <option value="APPOINTMENT">Appointment</option>
          <option value="QUEUE">Queue</option>
          <option value="LAB_ORDER">Lab Order</option>
          <option value="LAB_REPORT">Lab Report</option>
        </select>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Apply Filter
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Activity History</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing up to the latest 100 records.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading audit logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-medium text-slate-700">No audit logs found</p>
            <p className="mt-1 text-sm text-slate-500">
              Activities will appear here when users perform actions.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                    <FileText size={18} className="text-slate-600" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${actionStyle(log.action)}`}
                      >
                        {log.action}
                      </span>
                      <span className="text-sm font-semibold text-slate-800">
                        {log.entity.replace("_", " ")}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-700">
                      {log.description || "No description available"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <UserRound size={13} />
                        {log.user.name} ({log.user.role})
                      </span>

                      {log.branch && (
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {log.branch.name}
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {new Date(log.createdAt).toLocaleString("en-GB")}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="max-w-full break-all text-xs text-slate-400 sm:max-w-44">
                  ID: {log.entityId || "N/A"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
