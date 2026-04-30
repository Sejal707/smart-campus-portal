import { useEffect, useState } from "react";
import { PenSquare } from "lucide-react";

import api from "../api/axios";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to save marks.";
}


export default function AddMarks() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    student_id: "",
    subject_code: "",
    internal_1: "",
    internal_2: "",
    assignment: ""
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [studentsResponse, subjectsResponse, marksResponse] = await Promise.all([
        api.get("/api/students"),
        api.get("/api/subjects"),
        api.get("/api/marks/all")
      ]);
      const studentsData = studentsResponse.data.data || [];
      const subjectsData = subjectsResponse.data.data || [];
      setStudents(studentsData);
      setSubjects(subjectsData);
      setRecords(marksResponse.data.data || []);
      setForm((current) => ({
        ...current,
        student_id: current.student_id || studentsData[0]?.student_id || "",
        subject_code: current.subject_code || subjectsData[0]?.subject_code || ""
      }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.post("/api/marks", form);
      setForm((current) => ({
        ...current,
        internal_1: "",
        internal_2: "",
        assignment: ""
      }));
      await loadData();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-electric/10 p-3 text-electric">
            <PenSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="section-title">Add Marks</h2>
            <p className="mt-1 text-slate-300/75">
              Publish or update internal assessment scores for every subject.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 lg:grid-cols-2">
          <select
            className="input-shell"
            value={form.student_id}
            onChange={(event) => setForm((current) => ({ ...current, student_id: event.target.value }))}
            required
          >
            {students.map((student) => (
              <option key={student.student_id} value={student.student_id} className="bg-slate-900">
                {student.student_id} - {student.name}
              </option>
            ))}
          </select>

          <select
            className="input-shell"
            value={form.subject_code}
            onChange={(event) => setForm((current) => ({ ...current, subject_code: event.target.value }))}
            required
          >
            {subjects.map((subject) => (
              <option key={subject.subject_code} value={subject.subject_code} className="bg-slate-900">
                {subject.subject_code} - {subject.subject_name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            max="50"
            className="input-shell"
            placeholder="Internal 1"
            value={form.internal_1}
            onChange={(event) => setForm((current) => ({ ...current, internal_1: event.target.value }))}
            required
          />
          <input
            type="number"
            min="0"
            max="50"
            className="input-shell"
            placeholder="Internal 2"
            value={form.internal_2}
            onChange={(event) => setForm((current) => ({ ...current, internal_2: event.target.value }))}
            required
          />
          <input
            type="number"
            min="0"
            max="10"
            className="input-shell lg:col-span-1"
            placeholder="Assignment"
            value={form.assignment}
            onChange={(event) => setForm((current) => ({ ...current, assignment: event.target.value }))}
            required
          />
          <button type="submit" className="primary-button lg:col-span-1" disabled={submitting || loading}>
            {submitting ? "Saving..." : "Save Marks"}
          </button>
        </form>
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
                <th className="px-6 py-4 font-medium">I1</th>
                <th className="px-6 py-4 font-medium">I2</th>
                <th className="px-6 py-4 font-medium">Assignment</th>
                <th className="px-6 py-4 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                records.map((record) => (
                  <tr key={record._id || `${record.student_id}-${record.subject_code}`} className="border-b border-white/5 text-slate-200">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{record.student_name}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{record.student_id}</p>
                    </td>
                    <td className="px-6 py-4">{record.subject_name}</td>
                    <td className="px-6 py-4">{record.internal_1}</td>
                    <td className="px-6 py-4">{record.internal_2}</td>
                    <td className="px-6 py-4">{record.assignment}</td>
                    <td className="px-6 py-4 font-semibold text-white">{record.total}</td>
                  </tr>
                ))}

              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    Loading marks records...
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
