"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  CalendarDays,
  Clock,
  MapPin,
  UserRound,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import api from "@/src/lib/api";

interface QueueEntry {
  id: string;
  serialNumber: number;
  queueDate: string;
  status: string;
  checkInAt: string | null;
  calledAt: string | null;
  completedAt: string | null;
  appointment: {
    startTime: string;
    endTime: string;
  };
  doctor: {
    specialization: string;
    user: {
      name: string;
    };
  };
  branch: {
    name: string;
    address: string;
    phone: string;
  };
}

export default function QueuePage() {
  const [queues, setQueues] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQueues = async () => {
    try {
      const response = await api.get("/queue/my");
      setQueues(response.data.data || []);
      setError("");
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setError(message || "Failed to load queue information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadQueues = async () => {
      try {
        const response = await api.get("/queue/my");
        setQueues(response.data.data || []);
      } catch (err: unknown) {
        const message =
          typeof err === "object" && err !== null && "response" in err
            ? (
                err as {
                  response?: {
                    data?: { message?: string };
                  };
                }
              ).response?.data?.message
            : undefined;

        setError(message || "Failed to load queue information.");
      } finally {
        setLoading(false);
      }
    };

    loadQueues();
  }, []);

  const statusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      case "CALLED":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Queue</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your appointment serial and queue status.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchQueues();
          }}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
          Loading queue information...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && queues.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <ClipboardList className="mx-auto mb-3 text-slate-400" size={40} />
          <h2 className="font-semibold text-slate-800">
            No queue entries found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your queue information will appear here after check-in.
          </p>
        </div>
      )}

      {!loading && !error && queues.length > 0 && (
        <div className="grid gap-5">
          {queues.map((queue) => (
            <div
              key={queue.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
                <div>
                  <p className="text-sm text-slate-500">Your Serial Number</p>
                  <p className="mt-1 text-4xl font-bold text-blue-700">
                    #{queue.serialNumber}
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-semibold ${statusStyle(
                    queue.status,
                  )}`}
                >
                  {queue.status.replace("_", " ")}
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {queue.doctor.user.name}
                  </h2>
                  <p className="text-sm text-blue-600">
                    {queue.doctor.specialization}
                  </p>
                </div>

                <div className="grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={17} className="text-blue-600" />
                    {queue.queueDate.split("T")[0]}
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={17} className="text-blue-600" />
                    {queue.appointment.startTime} - {queue.appointment.endTime}
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin size={17} className="text-blue-600" />
                    {queue.branch.name}
                  </div>

                  <div className="flex items-center gap-2">
                    <UserRound size={17} className="text-blue-600" />
                    {queue.branch.phone || queue.branch.address}
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="mb-3 text-sm font-semibold text-slate-700">
                    Queue Timeline
                  </p>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Checked In</span>
                      <span className="font-medium text-slate-700">
                        {queue.checkInAt
                          ? new Date(queue.checkInAt).toLocaleTimeString()
                          : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Called</span>
                      <span className="font-medium text-slate-700">
                        {queue.calledAt
                          ? new Date(queue.calledAt).toLocaleTimeString()
                          : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Completed</span>
                      <span className="font-medium text-slate-700">
                        {queue.completedAt
                          ? new Date(queue.completedAt).toLocaleTimeString()
                          : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>

                {queue.status === "COMPLETED" && (
                  <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                    <CheckCircle2 size={18} />
                    Your appointment has been completed.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
