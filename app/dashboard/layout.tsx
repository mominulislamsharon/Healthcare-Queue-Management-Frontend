"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  FileText,
  LogOut,
  Menu,
  X,
  HeartPulse,
  ClipboardCheck,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Branches", href: "/dashboard/branches", icon: Users },
  { name: "Doctors", href: "/dashboard/doctors", icon: Stethoscope },
  {
    name: "Appointments",
    href: "/dashboard/appointments",
    icon: CalendarDays,
    exact: true,
  },
  {
    name: "My Appointments",
    href: "/dashboard/appointments/my",
    icon: ClipboardList,
  },
  { name: "Queue", href: "/dashboard/queue", icon: ClipboardList },
  { name: "Lab Tests", href: "/dashboard/lab", icon: FlaskConical },
  { name: "Audit Logs", href: "/dashboard/audit-logs", icon: FileText },
  {
    name: "Reception Desk",
    href: "/dashboard/reception",
    icon: ClipboardCheck,
  },
  {
    name: "Manage Queue",
    href: "/dashboard/queue/manage",
    icon: ClipboardList,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserName(user.name || "User");
      }
    } catch {
      setUserName("User");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2 font-bold text-blue-700">
            <HeartPulse size={25} />
            <span>Borno Healthcare</span>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden"
          >
            <X />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                !item.exact &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm transition hover:bg-blue-700 active:scale-95 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <h2 className="font-semibold text-slate-800">Management Portal</h2>
          </div>

          <div className="text-sm font-medium text-slate-600">
            Welcome, {userName}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
