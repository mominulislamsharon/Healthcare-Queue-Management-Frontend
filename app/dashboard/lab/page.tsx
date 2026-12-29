"use client";

import { useEffect, useState } from "react";
import api from "@/src/lib/api";
import { FlaskConical, RefreshCw, FileText, ExternalLink } from "lucide-react";

interface LabTest {
  id: string;
  name: string;
  code: string;
  description: string | null;
  price: string;
  branch: {
    id: string;
    name: string;
  };
}

interface LabReport {
  id: string;
  result: string;
  remarks: string | null;
  reportUrl: string | null;
}

interface LabOrderTest {
  id: string;
  price: string;
  test: {
    name: string;
    code: string;
    description: string | null;
  };
  report: LabReport | null;
}

interface LabOrder {
  id: string;
  status: string;
  createdAt: string;
  sampleCollectedAt: string | null;
  completedAt: string | null;
  branch: {
    id: string;
    name: string;
  };
  tests: LabOrderTest[];
}

export default function LabPage() {
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLabData = async () => {
      try {
        setLoading(true);
        setError("");

        const [testsResponse, ordersResponse] = await Promise.all([
          api.get("/lab/tests"),
          api.get("/lab/orders/my"),
        ]);

        setLabTests(testsResponse.data.data);
        setOrders(ordersResponse.data.data);
      } catch (err: unknown) {
        let message = "Failed to load lab information.";

        if (typeof err === "object" && err !== null && "response" in err) {
          const response = err.response;
          if (
            typeof response === "object" &&
            response !== null &&
            "data" in response
          ) {
            const data = response.data;
            if (
              typeof data === "object" &&
              data !== null &&
              "message" in data &&
              typeof data.message === "string"
            ) {
              message = data.message;
            }
          }
        }

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadLabData();
  }, []);

  const refreshData = async () => {
    try {
      setLoading(true);
      setError("");

      const [testsResponse, ordersResponse] = await Promise.all([
        api.get("/lab/tests"),
        api.get("/lab/orders/my"),
      ]);

      setLabTests(testsResponse.data.data);
      setOrders(ordersResponse.data.data);
    } catch {
      setError("Unable to refresh lab information.");
    } finally {
      setLoading(false);
    }
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "PROCESSING":
        return "bg-blue-100 text-blue-700";
      case "SAMPLE_COLLECTED":
        return "bg-yellow-100 text-yellow-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Lab Tests & Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore available tests and track your lab reports.
          </p>
        </div>

        <button
          onClick={refreshData}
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
          Loading lab information...
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="text-blue-600" size={21} />
              <h2 className="text-lg font-bold text-slate-800">
                Available Lab Tests
              </h2>
            </div>

            {labTests.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                No lab tests available.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {labTests.map((test) => (
                  <div
                    key={test.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                        <FlaskConical size={21} />
                      </div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Available
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-800">{test.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{test.code}</p>
                    <p className="mt-3 text-sm text-slate-600">
                      {test.description || "No description available."}
                    </p>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-lg font-bold text-blue-700">
                        ৳{Number(test.price).toLocaleString("en-BD")}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {test.branch.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="text-blue-600" size={21} />
              <h2 className="text-lg font-bold text-slate-800">
                My Lab Orders & Reports
              </h2>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                You have no lab orders yet.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800">
                          Lab Order #{order.id.slice(0, 8)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-BD",
                          )}{" "}
                          · {order.branch.name}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.status)}`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-5 space-y-4">
                      {order.tests.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-lg bg-slate-50 p-4"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-slate-800">
                                {item.test.name}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.test.code}
                              </p>
                            </div>
                            <p className="font-semibold text-slate-700">
                              ৳{Number(item.price).toLocaleString("en-BD")}
                            </p>
                          </div>

                          {item.report ? (
                            <div className="mt-4 rounded-lg border border-green-200 bg-white p-4">
                              <p className="mb-2 text-sm font-semibold text-green-700">
                                Test Report
                              </p>
                              <p className="whitespace-pre-wrap text-sm text-slate-700">
                                {item.report.result}
                              </p>

                              {item.report.remarks && (
                                <p className="mt-3 text-sm text-slate-500">
                                  <strong>Remarks:</strong>{" "}
                                  {item.report.remarks}
                                </p>
                              )}

                              {item.report.reportUrl && (
                                <a
                                  href={item.report.reportUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                                >
                                  View Report <ExternalLink size={14} />
                                </a>
                              )}
                            </div>
                          ) : (
                            <p className="mt-3 text-sm text-slate-500">
                              Report is not available yet.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.sampleCollectedAt && (
                      <p className="mt-3 text-xs text-slate-500">
                        Sample collected:{" "}
                        {new Date(order.sampleCollectedAt).toLocaleString(
                          "en-BD",
                        )}
                      </p>
                    )}
                    {order.completedAt && (
                      <p className="mt-1 text-xs text-slate-500">
                        Completed:{" "}
                        {new Date(order.completedAt).toLocaleString("en-BD")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
