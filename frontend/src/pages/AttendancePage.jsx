import { useEffect, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load attendance details.";
}


function getStatusTone(percentage) {
  if (percentage >= 75) {
    return "border-emerald-400/20 bg-emerald-500/10 text-emerald-200";
  }
  if (percentage >= 60) {
    return "border-amber-400/20 bg-amber-500/10 text-amber-100";
  }
  return "border-rose-400/20 bg-rose-500/10 text-rose-100";
}


function ProgressRing({ percentage, label }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (circumference * percentage) / 100;
  const stroke = percentage >= 75 ? "#10b981" : percentage >= 60 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-center">
      <div className="mx-auto h-28 w-28">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="-mt-[4.65rem] text-center">
          <p className="font-heading text-2xl font-bold text-white">{percentage.toFixed(0)}%</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-300">{label}</p>
    </div>
  );
}


export default function AttendancePage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.student_id) {
      return;
    }

    const loadAttendance = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/api/attendance/summary/${user.student_id}`);
        setSummary(response.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, [user?.student_id]);

  const filteredSummary =
    filter === "ALL" ? summary : summary.filter((item) => item.subject_code === filter);

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="section-title">Attendance Overview</h2>
            <p className="mt-2 text-slate-300/75">
              Review present counts, total classes, and risk level per subject.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <label className="mb-2 block text-sm text-slate-300">Filter by Subject</label>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="input-shell">
              <option value="ALL" className="bg-slate-900">
                All Subjects
              </option>
              {summary.map((item) => (
                <option key={item.subject_code} value={item.subject_code} className="bg-slate-900">
                  {item.subject_code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="glass-card p-8 text-slate-300">Loading attendance analytics...</div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-3">
            {filteredSummary.map((item) => (
              <ProgressRing
                key={item.subject_code}
                percentage={Number(item.percentage || 0)}
                label={`${item.subject_code} · ${item.subject_name}`}
              />
            ))}
          </div>

          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/60">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-medium">Subject</th>
                    <th className="px-6 py-4 font-medium">Total Classes</th>
                    <th className="px-6 py-4 font-medium">Present</th>
                    <th className="px-6 py-4 font-medium">Percentage</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSummary.map((item) => (
                    <tr key={item.subject_code} className="border-b border-white/5 text-slate-200">
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{item.subject_name}</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.subject_code}</p>
                      </td>
                      <td className="px-6 py-4">{item.total_classes}</td>
                      <td className="px-6 py-4">{item.present}</td>
                      <td className="px-6 py-4">{Number(item.percentage || 0).toFixed(2)}%</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${getStatusTone(item.percentage)}`}>
                          {item.percentage >= 75 ? "Healthy" : item.percentage >= 60 ? "Watch" : "Critical"}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {!filteredSummary.length ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                        No attendance records available.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
