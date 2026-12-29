"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, Clock, UserRound, MapPin } from "lucide-react";
import api from "@/src/lib/api";

interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  consultationFee: string;
  isAvailable: boolean;
  user: {
    name: string;
  };
  branch?: {
    name: string;
    address: string;
  };
}

interface Schedule {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const weekDays = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

function getErrorMessage(error: unknown, fallback: string): string {
  const apiError = error as ApiError;
  return apiError.response?.data?.message || fallback;
}

function getWeekDay(date: string): string {
  return weekDays[new Date(`${date}T00:00:00.000Z`).getUTCDay()];
}

function getTodayInDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
}

function AppointmentsContent() {
  const searchParams = useSearchParams();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [doctorId, setDoctorId] = useState("");
  const [scheduleId, setScheduleId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [startTime, setStartTime] = useState("");

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load available doctors
  useEffect(() => {
    let isMounted = true;

    const loadDoctors = async () => {
      try {
        const response = await api.get("/doctors");
        const doctorList: Doctor[] = response.data.data || [];

        if (!isMounted) return;

        setDoctors(doctorList);

        const selectedDoctorId = searchParams.get("doctorId") || "";

        if (
          selectedDoctorId &&
          doctorList.some(
            (doctor) => doctor.id === selectedDoctorId && doctor.isAvailable,
          )
        ) {
          setDoctorId(selectedDoctorId);
          setLoadingSchedules(true);
        }
      } catch (error: unknown) {
        if (isMounted) {
          setError(getErrorMessage(error, "Failed to load doctors."));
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
  }, [searchParams]);

  // Load selected doctor's schedules
  useEffect(() => {
    if (!doctorId) return;

    let isMounted = true;

    const loadSchedules = async () => {
      try {
        const response = await api.get(`/schedules/doctor/${doctorId}`);
        const scheduleList: Schedule[] = response.data.data || [];

        if (isMounted) {
          setSchedules(scheduleList.filter((schedule) => schedule.isActive));
        }
      } catch (error: unknown) {
        if (isMounted) {
          setSchedules([]);
          setError(getErrorMessage(error, "Failed to load schedules."));
        }
      } finally {
        if (isMounted) {
          setLoadingSchedules(false);
        }
      }
    };

    loadSchedules();

    return () => {
      isMounted = false;
    };
  }, [doctorId]);

  const selectedDoctor = doctors.find((doctor) => doctor.id === doctorId);

  const selectedSchedule = schedules.find(
    (schedule) => schedule.id === scheduleId,
  );

  // Generate time slots
  const timeSlots: string[] = [];

  if (selectedSchedule && selectedSchedule.slotDuration > 0) {
    const [startHour, startMinute] = selectedSchedule.startTime
      .split(":")
      .map(Number);

    const [endHour, endMinute] = selectedSchedule.endTime
      .split(":")
      .map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;
    const duration = selectedSchedule.slotDuration;

    for (let time = start; time + duration <= end; time += duration) {
      const hour = Math.floor(time / 60)
        .toString()
        .padStart(2, "0");

      const minute = (time % 60).toString().padStart(2, "0");

      timeSlots.push(`${hour}:${minute}`);
    }
  }

  // Book appointment
  const handleBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!doctorId || !scheduleId || !appointmentDate || !startTime) {
      setError("Please complete all appointment fields.");
      return;
    }

    if (!selectedSchedule) {
      setError("Please select a valid schedule.");
      return;
    }

    if (appointmentDate < getTodayInDhaka()) {
      setError("Cannot book an appointment in the past.");
      return;
    }

    if (getWeekDay(appointmentDate) !== selectedSchedule.dayOfWeek) {
      setError(
        `This doctor is available only on ${selectedSchedule.dayOfWeek}.`,
      );
      return;
    }

    try {
      setBooking(true);

      await api.post("/appointments", {
        doctorId,
        scheduleId,
        appointmentDate,
        startTime,
      });

      setSuccess("Appointment booked successfully!");
      setAppointmentDate("");
      setStartTime("");
    } catch (error: unknown) {
      setError(getErrorMessage(error, "Failed to book appointment."));
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Book an Appointment
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Select a doctor and choose your preferred date and time.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
          <p className="mt-1">Visit My Appointments to see your booking.</p>
        </div>
      )}

      <form
        onSubmit={handleBooking}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        {/* Doctor selection */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <UserRound size={17} className="text-blue-600" />
            Select Doctor
          </label>

          <select
            value={doctorId}
            onChange={(event) => {
              setDoctorId(event.target.value);
              setSchedules([]);
              setScheduleId("");
              setAppointmentDate("");
              setStartTime("");
              setLoadingSchedules(Boolean(event.target.value));
              setError("");
              setSuccess("");
            }}
            disabled={loadingDoctors}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">
              {loadingDoctors ? "Loading doctors..." : "Choose a doctor"}
            </option>

            {doctors
              .filter((doctor) => doctor.isAvailable)
              .map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.user.name} - {doctor.specialization}
                </option>
              ))}
          </select>

          {!loadingDoctors &&
            doctors.filter((doctor) => doctor.isAvailable).length === 0 && (
              <p className="mt-2 text-sm text-amber-600">
                No doctors are currently available.
              </p>
            )}
        </div>

        {/* Doctor information */}
        {selectedDoctor && (
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <h3 className="font-semibold text-slate-800">
              {selectedDoctor.user.name}
            </h3>

            <p className="mt-1 text-sm text-blue-700">
              {selectedDoctor.specialization}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              {selectedDoctor.qualification}
            </p>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              Consultation Fee: ৳{selectedDoctor.consultationFee}
            </p>

            {selectedDoctor.branch && (
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <MapPin size={15} />
                {selectedDoctor.branch.name}
              </p>
            )}
          </div>
        )}

        {/* Schedule selection */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CalendarDays size={17} className="text-blue-600" />
            Select Schedule
          </label>

          <select
            value={scheduleId}
            onChange={(event) => {
              setScheduleId(event.target.value);
              setAppointmentDate("");
              setStartTime("");
              setError("");
            }}
            disabled={!doctorId || loadingSchedules || schedules.length === 0}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
          >
            <option value="">
              {loadingSchedules
                ? "Loading schedules..."
                : !doctorId
                  ? "Select a doctor first"
                  : schedules.length === 0
                    ? "No active schedules available"
                    : "Choose a schedule"}
            </option>

            {schedules.map((schedule) => (
              <option key={schedule.id} value={schedule.id}>
                {schedule.dayOfWeek} ({schedule.startTime} - {schedule.endTime})
              </option>
            ))}
          </select>

          {selectedSchedule && (
            <p className="mt-2 text-sm text-blue-600">
              Available day: {selectedSchedule.dayOfWeek}
            </p>
          )}
        </div>

        {/* Date selection */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Appointment Date
          </label>

          <input
            type="date"
            value={appointmentDate}
            min={getTodayInDhaka()}
            onChange={(event) => {
              const date = event.target.value;

              setAppointmentDate(date);
              setStartTime("");
              setError("");

              if (
                date &&
                selectedSchedule &&
                getWeekDay(date) !== selectedSchedule.dayOfWeek
              ) {
                setError(`Please select a ${selectedSchedule.dayOfWeek} date.`);
              }
            }}
            disabled={!scheduleId}
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-black outline-none focus:border-blue-500 disabled:bg-slate-100"
          />

          <p className="mt-1 text-xs text-slate-500">
            Choose a date matching the doctor&apos;s schedule.
          </p>
        </div>

        {/* Time selection */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Clock size={17} className="text-blue-600" />
            Select Time Slot
          </label>

          <select
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            disabled={!scheduleId}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-black outline-none focus:border-blue-500 disabled:bg-slate-100"
          >
            <option value="">Choose a time slot</option>

            {timeSlots.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={
            booking ||
            loadingSchedules ||
            !doctorId ||
            !scheduleId ||
            !appointmentDate ||
            !startTime
          }
          className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {booking ? "Booking Appointment..." : "Book Appointment"}
        </button>
      </form>
    </div>
  );
}

export default function AppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading appointment booking...
        </div>
      }
    >
      <AppointmentsContent />
    </Suspense>
  );
}
