import { useEffect, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to fetch marks.";
}


function getPerformanceTone(percentage) {
  if (percentage >= 80) {
    return "from-emerald-500/25 to-cyan/20 text-emerald-200";
  }
  if (percentage >= 60) {
    return "from-amber-500/20 to-electric/20 text-amber-100";
  }
  return "from-rose-500/20 to-amber-500/10 text-rose-100";
}


export default function MarksPage() {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.student_id) {
      return;
    }

    const loadMarks = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/api/marks/${user.student_id}`);
        setMarks(response.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadMarks();
  }, [user?.student_id]);

  const averagePercentage = !marks.length
    ? 0
    : marks.reduce((sum, item) => sum + (Number(item.total || 0) / 110) * 100, 0) / marks.length;

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <h2 className="section-title">Marks Snapshot</h2>
        <p className="mt-2 text-slate-300/75">
          Compare internal scores and assignment results subject by subject.
        </p>
        <div className="mt-6 inline-flex rounded-2xl border border-cyan/20 bg-cyan/10 px-4 py-3 text-sm text-cyan">
          Average Performance: {averagePercentage.toFixed(1)}%
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="glass-card p-8 text-slate-300">Loading marks...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {marks.map((item) => {
            const percentage = ((Number(item.total || 0) / 110) * 100).toFixed(1);
            return (
              <div
                key={`${item.student_id}-${item.subject_code}`}
                className={`glass-card bg-gradient-to-br p-6 ${getPerformanceTone(Number(percentage))}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-300/70">{item.subject_code}</p>
                    <h3 className="mt-2 font-heading text-2xl font-bold text-white">{item.subject_name}</h3>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-300/70">Total</p>
                    <p className="font-heading text-3xl font-bold text-white">{item.total}/110</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                    <p className="text-slate-300/70">Internal 1</p>
                    <p className="mt-2 text-xl font-bold text-white">{item.internal_1}/50</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                    <p className="text-slate-300/70">Internal 2</p>
                    <p className="mt-2 text-xl font-bold text-white">{item.internal_2}/50</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                    <p className="text-slate-300/70">Assignment</p>
                    <p className="mt-2 text-xl font-bold text-white">{item.assignment}/10</p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                    <span>Performance</span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-900/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric to-cyan"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {!marks.length ? (
            <div className="glass-card col-span-full p-8 text-sm text-slate-300/75">
              Marks have not been published yet.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
