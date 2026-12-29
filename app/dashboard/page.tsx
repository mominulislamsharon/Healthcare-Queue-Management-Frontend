import { Users, Stethoscope, CalendarCheck, FlaskConical } from "lucide-react";

const stats = [
  { title: "Total Patients", value: "—", icon: Users },
  { title: "Total Doctors", value: "—", icon: Stethoscope },
  { title: "Appointments", value: "—", icon: CalendarCheck },
  { title: "Lab Orders", value: "—", icon: FlaskConical },
];

export default function DashboardPage() {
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

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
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
                {stat.value}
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
