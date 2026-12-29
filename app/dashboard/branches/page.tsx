"use client";

import { useEffect, useState } from "react";
import { MapPin, Phone, RefreshCw, Building2 } from "lucide-react";
import api from "@/src/lib/api";

interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBranches = async () => {
      try {
        setLoading(true);
        const response = await api.get("/branches");
        setBranches(response.data.data);
      } catch {
        setError("Unable to load branches. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadBranches();
  }, []);

  const refreshBranches = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/branches");
      setBranches(response.data.data);
    } catch {
      setError("Unable to refresh branches.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Our Branches</h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore Borno Healthcare branches and contact information.
          </p>
        </div>

        <button
          onClick={refreshBranches}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading branches...
        </div>
      ) : branches.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Building2 className="mx-auto mb-3 text-slate-400" size={32} />
          <p className="font-medium text-slate-700">No branches found</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Building2 size={23} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      branch.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {branch.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-800">
                  {branch.name}
                </h2>

                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />
                    <span>{branch.address}</span>
                  </div>

                  {branch.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="shrink-0 text-blue-600" />
                      <span>{branch.phone}</span>
                    </div>
                  )}
                </div>

                <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  Added {new Date(branch.createdAt).toLocaleDateString("en-BD")}
                </p>
              </div>
            ))}
          </div>

          <p className="text-sm text-slate-500">
            Total branches: {branches.length}
          </p>
        </>
      )}
    </div>
  );
}
