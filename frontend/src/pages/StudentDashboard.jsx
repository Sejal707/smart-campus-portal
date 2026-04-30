import { motion } from "framer-motion";
import {
  BellRing,
  BookOpenText,
  Camera,
  CheckCircle2,
  ClipboardList
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import api from "../api/axios";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load dashboard data right now.";
}


export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState([]);
  const [marks, setMarks] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (!user?.student_id) {
      return;
    }

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [summaryResponse, marksResponse, announcementsResponse] = await Promise.all([
          api.get(`/api/attendance/summary/${user.student_id}`),
          api.get(`/api/marks/${user.student_id}`),
          api.get("/api/announcements")
        ]);

        setSummary(summaryResponse.data.data || []);
        setMarks(marksResponse.data.data || []);
        setAnnouncements(announcementsResponse.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user?.student_id]);

  const overallAttendance = !summary.length
    ? 0
    : summary.reduce((total, item) => total + Number(item.percentage || 0), 0) / summary.length;

  const pendingMarks = Math.max(summary.length - marks.length, 0);

  if (loading) {
    return <div className="glass-card p-8 text-slate-300">Loading student dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <section className="glass-card overflow-hidden p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-cyan/75">Welcome back</p>
            <h2 className="mt-3 font-heading text-4xl font-bold text-white">
              {user?.name}, your campus pulse looks sharp today.
            </h2>
            <p className="mt-3 max-w-2xl text-slate-300/80">
              Track attendance, academic progress, and recent updates from one smooth dashboard.
            </p>
          </div>
          <Link to="/student/face-attendance" className="primary-button">
            <Camera className="h-4 w-4" />
            Mark Today's Attendance
          </Link>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-4 md:grid-cols-2">
        <StatCard
          title="Overall Attendance"
          value={overallAttendance}
          decimals={1}
          suffix="%"
          icon={CheckCircle2}
          helper="Live percentage across subjects"
        />
        <StatCard
          title="Subjects"
          value={summary.length}
          icon={BookOpenText}
          helper="Enrolled modules tracked in the portal"
        />
        <StatCard
          title="Pending Marks"
          value={pendingMarks}
          icon={ClipboardList}
          helper="Subjects still awaiting scores"
        />
        <StatCard
          title="Announcements"
          value={announcements.length}
          icon={BellRing}
          helper="Latest updates from campus admin"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <motion.section
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-2xl font-bold text-white">Subject Attendance</h3>
              <p className="mt-1 text-sm text-slate-300/70">A quick bar view of your subject-wise consistency.</p>
            </div>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="subject_code" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15, 23, 42, 0.95)",
                    border: "1px solid rgba(59,130,246,0.35)",
                    borderRadius: 16
                  }}
                />
                <Bar dataKey="percentage" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        <section className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-2xl font-bold text-white">Recent Announcements</h3>
              <p className="mt-1 text-sm text-slate-300/70">Last three updates pushed to students.</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {announcements.slice(0, 3).map((announcement) => (
              <div key={announcement._id || announcement.title} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-semibold text-white">{announcement.title}</h4>
                  <span className="rounded-full border border-cyan/20 bg-cyan/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan">
                    New
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-300/80">{announcement.message}</p>
              </div>
            ))}
            {!announcements.length ? (
              <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-slate-300/75">
                No announcements available yet.
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
