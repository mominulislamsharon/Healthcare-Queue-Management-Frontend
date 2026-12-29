"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Stethoscope,
  MapPin,
  CheckCircle2,
  RefreshCw,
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
  };
  branch: {
    name: string;
    address: string;
  };
}

interface Schedule {
  id: string;
  doctorId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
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

export default function AppointmentsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null,
  );
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const response = await api.get("/doctors");
        setDoctors(response.data.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load doctors.");
      } finally {
        setLoading(false);
      }
    };

    loadDoctors();
  }, []);

  const handleDoctorSelect = async (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setSelectedSchedule(null);
    setSchedules([]);
    setSelectedDate("");
    setSelectedTime("");
    setSuccess("");
    setError("");

    try {
      setScheduleLoading(true);

      const response = await api.get(`/schedules/doctor/${doctor.id}`);
      const activeSchedules = (response.data.data || []).filter(
        (schedule: Schedule) => schedule.isActive,
      );

      setSchedules(activeSchedules);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to load doctor schedules.",
      );
    } finally {
      setScheduleLoading(false);
    }
  };

  const getTimeSlots = () => {
    if (!selectedSchedule) return [];

    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    const formatTime = (minutes: number) => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
    };

    const slots = [];
    const start = toMinutes(selectedSchedule.startTime);
    const end = toMinutes(selectedSchedule.endTime);

    for (
      let current = start;
      current + selectedSchedule.slotDuration <= end;
      current += selectedSchedule.slotDuration
    ) {
      slots.push(formatTime(current));
    }

    return slots;
  };

  const handleBooking = async () => {
    if (
      !selectedDoctor ||
      !selectedSchedule ||
      !selectedDate ||
      !selectedTime
    ) {
      setError("Please select a doctor, date and time slot.");
      return;
    }

    try {
      setBooking(true);
      setError("");
      setSuccess("");

      await api.post("/appointments", {
        doctorId: selectedDoctor.id,
        scheduleId: selectedSchedule.id,
        appointmentDate: selectedDate,
        startTime: selectedTime,
      });

      setSuccess("Your appointment has been booked successfully!");
      setSelectedTime("");
      setSelectedDate("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Appointment booking failed.");
    } finally {
      setBooking(false);
    }
  };

  const availableDates = selectedDate
    ? weekDays[
        new Date(
          Number(selectedDate.split("-")[0]),
          Number(selectedDate.split("-")[1]) - 1,
          Number(selectedDate.split("-")[2]),
        ).getDay()
      ] === selectedSchedule?.dayOfWeek
    : false;

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Book Appointment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose a doctor and schedule your appointment.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">1. Select a Doctor</h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your preferred specialist.
            </p>
          </div>
          <Stethoscope className="text-blue-600" size={24} />
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">Loading doctors...</p>
        ) : doctors.filter((doctor) => doctor.isAvailable).length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No available doctors found.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {doctors
              .filter((doctor) => doctor.isAvailable)
              .map((doctor) => (
                <button
                  key={doctor.id}
                  onClick={() => handleDoctorSelect(doctor)}
                  className={`rounded-xl border p-4 text-left transition hover:border-blue-400 hover:shadow-md ${
                    selectedDoctor?.id === doctor.id
                      ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <Stethoscope size={23} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">
                        {doctor.user.name}
                      </h3>
                      <p className="text-sm text-blue-600">
                        {doctor.specialization}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-600">
                    {doctor.qualification}
                  </p>

                  <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                    <MapPin size={15} className="shrink-0" />
                    {doctor.branch.name}
                  </div>

                  <div className="mt-3 border-t border-slate-100 pt-3 font-bold text-slate-800">
                    Consultation Fee: ৳
                    {Number(doctor.consultationFee).toLocaleString("en-BD")}
                  </div>
                </button>
              ))}
          </div>
        )}
      </section>

      {selectedDoctor && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-800">2. Select Schedule</h2>

            {scheduleLoading ? (
              <p className="mt-4 text-sm text-slate-500">
                Loading schedules...
              </p>
            ) : schedules.length === 0 ? (
              <p className="mt-4 text-sm text-amber-600">
                No active schedules available for this doctor.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {schedules.map((schedule) => (
                  <button
                    key={schedule.id}
                    onClick={() => {
                      setSelectedSchedule(schedule);
                      setSelectedDate("");
                      setSelectedTime("");
                    }}
                    className={`rounded-lg border p-4 text-left transition ${
                      selectedSchedule?.id === schedule.id
                        ? "border-blue-600 bg-blue-50"
                        : "border-slate-200 hover:border-blue-400"
                    }`}
                  >
                    <p className="font-bold text-slate-800">
                      {schedule.dayOfWeek}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={16} />
                      {schedule.startTime} - {schedule.endTime}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {schedule.slotDuration} minutes per slot
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {selectedSchedule && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-bold text-slate-800">
                3. Select Date and Time
              </h2>

              <div className="mt-4 max-w-sm">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Appointment Date
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    min={minDate}
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime("");
                      setError("");
                    }}
                    className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {selectedDate && !availableDates && (
                  <p className="mt-2 text-sm text-red-600">
                    This doctor is only available on{" "}
                    {selectedSchedule.dayOfWeek}.
                  </p>
                )}
              </div>

              {availableDates && (
                <div className="mt-6">
                  <h3 className="mb-3 text-sm font-semibold text-slate-700">
                    Available Time Slots
                  </h3>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {getTimeSlots().map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                          selectedTime === time
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 text-slate-700 hover:border-blue-500 hover:bg-blue-50"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {selectedSchedule && (
            <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
              <h2 className="font-bold text-slate-800">4. Booking Summary</h2>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>
                  Doctor:{" "}
                  <span className="font-semibold text-slate-800">
                    {selectedDoctor.user.name}
                  </span>
                </p>
                <p>
                  Date:{" "}
                  <span className="font-semibold text-slate-800">
                    {selectedDate || "Not selected"}
                  </span>
                </p>
                <p>
                  Time:{" "}
                  <span className="font-semibold text-slate-800">
                    {selectedTime || "Not selected"}
                  </span>
                </p>
                <p>
                  Fee:{" "}
                  <span className="font-semibold text-slate-800">
                    ৳
                    {Number(selectedDoctor.consultationFee).toLocaleString(
                      "en-BD",
                    )}
                  </span>
                </p>
              </div>

              <button
                onClick={handleBooking}
                disabled={
                  booking || !selectedDate || !selectedTime || !availableDates
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {booking ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Confirm Appointment
                  </>
                )}
              </button>
            </section>
          )}
        </>
      )}
    </div>
  );
}
