"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, RefreshCw, XCircle } from "lucide-react";
import api from "@/src/lib/api";
interface Appointment {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  doctor: {
    specialization: string;
    consultationFee: string;
    user: {
      name: string;
    };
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

  const loadAppointments = async () => {
    try {
      setError("");
      const response = await api.get("/appointments/my");
      setAppointments(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await api.get("/appointments/my");
        if (active) setAppointments(response.data.data || []);
      } catch (err: any) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load appointments.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);
      await api.patch(`/appointments/${id}/status`, {
        status: "CANCELLED",
      });
      await loadAppointments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel appointment.");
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage your doctor appointments.
          </p>
        </div>

        <button
          onClick={loadAppointments}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading appointments...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
          {error}
          <button
            onClick={loadAppointments}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <CalendarDays className="mx-auto mb-3 text-slate-400" size={36} />
          <h2 className="font-semibold text-slate-700">
            No appointments found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your booked appointments will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {appointment.doctor?.user?.name || "Doctor"}
                  </h2>
                  <p className="text-sm text-blue-600">
                    {appointment.doctor?.specialization}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    appointment.status,
                  )}`}
                >
                  {appointment.status}
                </span>
              </div>

              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <CalendarDays size={18} className="mt-0.5 text-blue-500" />
                  <div>
                    <p className="font-medium text-slate-800">Date</p>
                    <p>
                      {new Date(appointment.appointmentDate).toLocaleDateString(
                        "en-GB",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        },
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <Clock size={18} className="mt-0.5 text-blue-500" />
                  <div>
                    <p className="font-medium text-slate-800">Time</p>
                    <p>
                      {appointment.startTime} - {appointment.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm text-slate-600 sm:col-span-2">
                  <MapPin size={18} className="mt-0.5 text-blue-500" />
                  <div>
                    <p className="font-medium text-slate-800">
                      {appointment.branch?.name}
                    </p>
                    <p>{appointment.branch?.address}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                <p className="text-sm text-slate-600">
                  Consultation Fee:{" "}
                  <span className="font-bold text-slate-800">
                    ৳{appointment.doctor?.consultationFee}
                  </span>
                </p>

                {appointment.status === "BOOKED" && (
                  <button
                    onClick={() => handleCancel(appointment.id)}
                    disabled={cancellingId === appointment.id}
                    className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
