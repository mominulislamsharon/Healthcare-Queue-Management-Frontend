"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  UserRound,
  RefreshCw,
  CheckCircle2,
  Search,
} from "lucide-react";
import api from "@/src/lib/api";

interface Appointment {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  patient: {
    id: string;
    name: string;
    email: string;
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

export default function ReceptionPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments");
      setAppointments(response.data.data || []);
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };
        setError(
          apiError.response?.data?.message || "Failed to load appointments",
        );
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadAppointments = async () => {
      await fetchAppointments();
    };

    loadAppointments();
  }, []);

  const handleCheckIn = async (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to check in this patient?",
    );

    if (!confirmed) return;

    try {
      setCheckingIn(appointmentId);
      setError("");
      setSuccess("");

      await api.post("/queue/check-in", { appointmentId });

      setSuccess("Patient checked in successfully!");
      await fetchAppointments();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };
        setError(apiError.response?.data?.message || "Check-in failed");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setCheckingIn("");
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const query = search.toLowerCase();

    return (
      appointment.patient.name.toLowerCase().includes(query) ||
      appointment.patient.email.toLowerCase().includes(query) ||
      appointment.doctor.user.name.toLowerCase().includes(query)
    );
  });

  const bookedCount = appointments.filter(
    (item) => item.status === "BOOKED",
  ).length;

  const completedCount = appointments.filter(
    (item) => item.status === "COMPLETED",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reception Desk</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage patient appointments and check-in.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Appointments</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {appointments.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Pending Appointments</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {bookedCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Completed Appointments</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {completedCount}
          </p>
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

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient or doctor..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Patient Appointments</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading appointments...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-medium text-slate-700">No appointments found</p>
            <p className="mt-1 text-sm text-slate-500">
              Patient appointments will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-800">
                      {appointment.patient.name}
                    </h3>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        appointment.status === "BOOKED"
                          ? "bg-amber-50 text-amber-700"
                          : appointment.status === "COMPLETED"
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500">
                    {appointment.patient.email}
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <UserRound size={15} />
                      {appointment.doctor.user.name}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={15} />
                      {new Date(appointment.appointmentDate).toLocaleDateString(
                        "en-GB",
                        {
                          timeZone: "UTC",
                        },
                      )}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock size={15} />
                      {appointment.startTime} - {appointment.endTime}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} />
                      {appointment.branch.name}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {appointment.status === "BOOKED" ? (
                    <button
                      onClick={() => handleCheckIn(appointment.id)}
                      disabled={checkingIn === appointment.id}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 lg:w-auto"
                    >
                      <CheckCircle2 size={17} />
                      {checkingIn === appointment.id
                        ? "Checking in..."
                        : "Check In"}
                    </button>
                  ) : (
                    <span className="text-sm text-slate-400">
                      No action required
                    </span>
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
