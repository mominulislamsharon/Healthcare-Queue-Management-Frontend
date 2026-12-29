"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Stethoscope,
  MapPin,
  RefreshCw,
  CalendarDays,
} from "lucide-react";
import api from "@/src/lib/api";

interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  consultationFee: string;
  isAvailable: boolean;
  user: {
    name: string;
    email: string;
  };
  branch: {
    name: string;
    address: string;
  };
}

export default function DoctorsPage() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors");
      setDoctors(response.data.data || []);
    } catch {
      setError("Failed to load doctors. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const response = await api.get("/doctors");
        setDoctors(response.data.data || []);
      } catch {
        setError("Failed to load doctors. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const keyword = search.toLowerCase();

    return (
      doctor.user.name.toLowerCase().includes(keyword) ||
      doctor.specialization.toLowerCase().includes(keyword) ||
      doctor.branch.name.toLowerCase().includes(keyword)
    );
  });

  const handleBooking = (doctorId: string) => {
    router.push(`/dashboard/appointments?doctorId=${doctorId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Our Doctors</h1>
          <p className="mt-1 text-sm text-slate-500">
            Find your preferred doctor and book an appointment.
          </p>
        </div>

        <button
          onClick={fetchDoctors}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor, specialization or branch..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-12 text-center text-slate-500">
          Loading doctors...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
          {error}
          <button
            onClick={fetchDoctors}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <Stethoscope className="mx-auto mb-3 text-slate-400" size={35} />
          <p className="font-medium text-slate-700">No doctors found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another search keyword.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            Showing {filteredDoctors.length} doctors
          </p>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Stethoscope size={25} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      doctor.isAvailable
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {doctor.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-800">
                  {doctor.user.name}
                </h2>

                <p className="mt-1 text-sm font-medium text-blue-600">
                  {doctor.specialization}
                </p>

                <p className="mt-3 text-sm text-slate-600">
                  {doctor.qualification}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      Consultation Fee
                    </span>

                    <span className="font-bold text-slate-800">
                      ৳{Number(doctor.consultationFee).toLocaleString("en-BD")}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                    <MapPin size={17} className="mt-0.5 shrink-0" />

                    <div>
                      <p className="font-medium text-slate-700">
                        {doctor.branch.name}
                      </p>
                      <p className="mt-1">{doctor.branch.address}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-5">
                  <button
                    onClick={() => handleBooking(doctor.id)}
                    disabled={!doctor.isAvailable}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <CalendarDays size={17} />
                    Book Appointment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
