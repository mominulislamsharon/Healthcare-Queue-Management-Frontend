"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  CalendarDays,
  Clock,
  UserRound,
  MapPin,
} from "lucide-react";
import api from "@/src/lib/api";

interface Doctor {
  id: string;
  specialization: string;
  user: {
    name: string;
  };
}

interface QueueEntry {
  id: string;
  serialNumber: number;
  status: string;
  checkInAt: string | null;
  calledAt: string | null;
  completedAt: string | null;
  appointment: {
    startTime: string;
    endTime: string;
    patient: {
      name: string;
      email: string;
    };
  };
  doctor: {
    user: {
      name: string;
    };
    specialization: string;
  };
  branch: {
    name: string;
    address: string;
  };
}

function getTodayInDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
}

export default function ManageQueuePage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [queues, setQueues] = useState<QueueEntry[]>([]);

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Set today's date after component mounts
  useEffect(() => {
    setSelectedDate(getTodayInDhaka());
  }, []);

  // Load doctors
  useEffect(() => {
    let isMounted = true;

    const loadDoctors = async () => {
      try {
        const response = await api.get("/doctors");

        if (isMounted) {
          setDoctors(response.data.data || []);
        }
      } catch {
        if (isMounted) {
          setError("Failed to load doctors");
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    };

    loadDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch queue
  const fetchQueue = async () => {
    if (!selectedDoctor || !selectedDate) {
      setError("Please select a doctor and date");
      return;
    }

    try {
      setLoadingQueue(true);
      setError("");
      setSuccess("");

      const response = await api.get(`/queue/doctor/${selectedDoctor}`, {
        params: { date: selectedDate },
      });

      setQueues(response.data.data || []);
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setError(apiError.response?.data?.message || "Failed to load queue");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoadingQueue(false);
    }
  };

  // Update queue status
  const updateStatus = async (queueId: string, status: string) => {
    try {
      setUpdatingId(queueId);
      setError("");
      setSuccess("");

      await api.patch(`/queue/${queueId}/status`, { status });

      setSuccess(`Queue status updated to ${status}`);

      await fetchQueue();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setError(apiError.response?.data?.message || "Failed to update status");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setUpdatingId("");
    }
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "WAITING":
        return "bg-amber-50 text-amber-700";
      case "CALLED":
        return "bg-blue-50 text-blue-700";
      case "IN_PROGRESS":
        return "bg-purple-50 text-purple-700";
      case "COMPLETED":
        return "bg-green-50 text-green-700";
      case "SKIPPED":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const renderActions = (queue: QueueEntry) => {
    if (queue.status === "WAITING") {
      return (
        <>
          <button
            onClick={() => updateStatus(queue.id, "CALLED")}
            disabled={updatingId === queue.id}
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Call Patient
          </button>

          <button
            onClick={() => updateStatus(queue.id, "SKIPPED")}
            disabled={updatingId === queue.id}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Skip
          </button>
        </>
      );
    }

    if (queue.status === "CALLED") {
      return (
        <>
          <button
            onClick={() => updateStatus(queue.id, "IN_PROGRESS")}
            disabled={updatingId === queue.id}
            className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          >
            Start Consultation
          </button>

          <button
            onClick={() => updateStatus(queue.id, "SKIPPED")}
            disabled={updatingId === queue.id}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Skip
          </button>
        </>
      );
    }

    if (queue.status === "IN_PROGRESS") {
      return (
        <button
          onClick={() => updateStatus(queue.id, "COMPLETED")}
          disabled={updatingId === queue.id}
          className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          Complete
        </button>
      );
    }

    return <span className="text-sm text-slate-400">No action</span>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Queue Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage patient serials and consultation progress.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Doctor
          </label>

          <select
            value={selectedDoctor}
            onChange={(event) => {
              setSelectedDoctor(event.target.value);
              setQueues([]);
            }}
            disabled={loadingDoctors}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="">Choose a doctor</option>

            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.user.name} - {doctor.specialization}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Queue Date
          </label>

          <input
            type="date"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setQueues([]);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={fetchQueue}
            disabled={loadingQueue || !selectedDoctor || !selectedDate}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            {loadingQueue ? "Loading..." : "Load Queue"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Users className="mb-2 text-blue-600" size={22} />
          <p className="text-sm text-slate-500">Total Patients</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {queues.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Clock className="mb-2 text-amber-600" size={22} />
          <p className="text-sm text-slate-500">Waiting</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {queues.filter((item) => item.status === "WAITING").length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <CalendarDays className="mb-2 text-green-600" size={22} />
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {queues.filter((item) => item.status === "COMPLETED").length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Patient Queue</h2>
        </div>

        {loadingQueue ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading queue...
          </div>
        ) : queues.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-medium text-slate-700">No queue entries found</p>
            <p className="mt-1 text-sm text-slate-500">
              Select a doctor and date to view the queue.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {queues.map((queue) => (
              <div
                key={queue.id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-700">
                    {queue.serialNumber}
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-800">
                        {queue.appointment.patient.name}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(queue.status)}`}
                      >
                        {queue.status.replace("_", " ")}
                      </span>
                    </div>

                    <p className="text-sm text-slate-500">
                      {queue.appointment.patient.email}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <UserRound size={15} />
                        {queue.doctor.user.name}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Clock size={15} />
                        {queue.appointment.startTime} -{" "}
                        {queue.appointment.endTime}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <MapPin size={15} />
                        {queue.branch.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {updatingId === queue.id ? (
                    <span className="text-sm text-slate-500">Updating...</span>
                  ) : (
                    renderActions(queue)
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
