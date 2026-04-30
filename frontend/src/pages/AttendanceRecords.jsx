import { useEffect, useState } from "react";

import api from "../api/axios";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load attendance records.";
}


export default function AttendanceRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentFilter, setStudentFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");

  useEffect(() => {
    const loadRecords = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/api/attendance/all");
        setRecords(response.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadRecords();
  }, []);

  const subjectOptions = Array.from(new Set(records.map((record) => record.subject_code))).sort();

  const filteredRecords = records.filter((record) => {
    const query = studentFilter.trim().toLowerCase();
    const studentMatch = !query
      ? true
      : [record.student_name, record.student_id]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
    const subjectMatch = subjectFilter === "ALL" ? true : record.subject_code === subjectFilter;
    return studentMatch && subjectMatch;
  });

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <h2 className="section-title">Attendance Records</h2>
        <p className="mt-2 text-slate-300/75">
          Audit attendance activity with quick filters for students and subjects.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <input
            className="input-shell"
            placeholder="Filter by student name or ID"
            value={studentFilter}
            onChange={(event) => setStudentFilter(event.target.value)}
          />
          <select
            className="input-shell"
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
          >
            <option value="ALL" className="bg-slate-900">
              All Subjects
            </option>
            {subjectOptions.map((subjectCode) => (
              <option key={subjectCode} value={subjectCode} className="bg-slate-900">
                {subjectCode}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-slate-300">
              <tr>
                <th className="px-6 py-4 font-medium">Student</th>
                <th className="px-6 py-4 font-medium">Subject</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Location Check</th>
                <th className="px-6 py-4 font-medium">Marked By</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                filteredRecords.map((record) => (
                  <tr key={record._id} className="border-b border-white/5 text-slate-200">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{record.student_name}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{record.student_id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{record.subject_name}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{record.subject_code}</p>
                    </td>
                    <td className="px-6 py-4">{record.date}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${
                          record.status === "Present"
                            ? "border border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                            : "border border-rose-400/20 bg-rose-500/10 text-rose-100"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{record.location_name || "Not stored"}</p>
                      {record.location?.distance_meters !== undefined ? (
                        <p className="text-xs text-slate-400">
                          {record.location.distance_meters}m away · limit {record.location.allowed_radius_meters}m
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">No geofence data</p>
                      )}
                    </td>
                    <td className="px-6 py-4">{record.marked_by}</td>
                  </tr>
                ))}

              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    Loading attendance records...
                  </td>
                </tr>
              ) : null}

              {!loading && !filteredRecords.length ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    No records matched your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
