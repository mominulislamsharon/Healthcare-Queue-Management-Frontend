
"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, UserRound, RefreshCw, XCircle } from "lucide-react";
import api from "@/src/lib/api";

interface Appointment {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  doctor: {
    user: { name: string };
    specialization: string;
    consultationFee: string;
  };
  branch: {
    name: string;
    address: string;
  };
}

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments/my");
      setAppointments(response.data.data || []);
      setError("");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get("/appointments/my");
        setAppointments(response.data.data || []);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load appointments."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleCancel = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);
      await api.patch(`/appointments/${id}/status`, {
        status: "CANCELLED",
      });
      await fetchAppointments();
    } catch (err: any) {
      alert(
        err.response?.data?.message || "Failed to cancel appointment."
      );
    } finally {
      setCancellingId("");
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      case "BOOKED":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage your appointments.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchAppointments();
          }}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
          Loading appointments...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <CalendarDays className="mx-auto mb-3 text-slate-400" size={40} />
          <h2 className="font-semibold text-slate-800">
            No appointments found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            You have not booked any appointments yet.
          </p>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="grid gap-5">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {appointment.doctor?.user?.name || "Doctor"}
                  </h2>
                  <p className="text-sm text-blue-600">
                    {appointment.doctor?.specialization || "Specialist"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    appointment.status
                  )}`}
                >
                  {appointment.status.replace("_", " ")}
                </span>
              </div>

              <div className="mt-5 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <CalendarDays size={17} className="text-blue-600" />
                  {appointment.appointmentDate.split("T")[0]}
                </div>

                <div className="flex items-center gap-2">
                  <Clock size={17} className="text-blue-600" />
                  {appointment.startTime} - {appointment.endTime}
                </div>

                <div className="flex items-center gap-2">
                  <MapPin size={17} className="text-blue-600" />
                  {appointment.branch?.name || "Branch"}
                </div>

                <div className="flex items-center gap-2">
                  <UserRound size={17} className="text-blue-600" />
                  Fee: ৳{appointment.doctor?.consultationFee || "N/A"}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  {appointment.branch?.address || ""}
                </p>

                {appointment.status === "BOOKED" && (
                  <button
                    onClick={() => handleCancel(appointment.id)}
                    disabled={cancellingId === appointment.id}
                    className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    {cancellingId === appointment.id
                      ? "Cancelling..."
                      : "Cancel Appointment"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
