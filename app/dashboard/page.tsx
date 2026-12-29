"use client";

import { useEffect, useState } from "react";
import { Users, Stethoscope, CalendarCheck, FlaskConical } from "lucide-react";
import api from "@/src/lib/api";

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  totalLabOrders: number;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: DashboardStats;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get<ApiResponse>("/dashboard/stats");

        setStats(response.data.data);
      } catch {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: Users,
    },
    {
      title: "Total Doctors",
      value: stats?.totalDoctors ?? 0,
      icon: Stethoscope,
    },
    {
      title: "Appointments",
      value: stats?.totalAppointments ?? 0,
      icon: CalendarCheck,
    },
    {
      title: "Lab Orders",
      value: stats?.totalLabOrders ?? 0,
      icon: FlaskConical,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome to Borno Healthcare Management System.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.title}</p>
                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {loading ? "..." : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Healthcare Management
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Manage branches, doctors, appointments, patient queues and laboratory
          services from one place.
        </p>
      </div>
    </div>
  );
}
