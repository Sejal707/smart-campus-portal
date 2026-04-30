import { useEffect, useState } from "react";
import {
  Activity,
  BookOpenText,
  ClipboardList,
  Megaphone,
  UserPlus,
  Users
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../api/axios";
import StatCard from "../components/StatCard";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load the admin dashboard.";
}


export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [studentsResponse, subjectsResponse, attendanceResponse, announcementsResponse] =
          await Promise.all([
            api.get("/api/students"),
            api.get("/api/subjects"),
            api.get("/api/attendance/all"),
            api.get("/api/announcements")
          ]);

        setStudents(studentsResponse.data.data || []);
        setSubjects(subjectsResponse.data.data || []);
        setAttendance(attendanceResponse.data.data || []);
        setAnnouncements(announcementsResponse.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const todaysAttendanceCount = (() => {
    const today = new Date().toISOString().slice(0, 10);
    return attendance.filter((record) => record.date === today).length;
  })();

  const quickActions = [
    {
      title: "Add Student",
      description: "Create a new student record and upload face data.",
      to: "/admin/students",
      icon: UserPlus
    },
    {
      title: "Add Subject",
      description: "Register a new subject and assign faculty ownership.",
      to: "/admin/subjects",
      icon: BookOpenText
    },
    {
      title: "Post Announcement",
      description: "Share timely academic and campus-wide updates.",
      to: "/admin/announcements",
      icon: Megaphone
    },
    {
      title: "View Records",
      description: "Inspect attendance trends and audit recent activity.",
      to: "/admin/attendance-records",
      icon: ClipboardList
    }
  ];

  return (
    <div className="space-y-8">
      <section className="glass-card p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan/75">Admin Control Tower</p>
        <h2 className="mt-3 font-heading text-4xl font-bold text-white">
          Monitor students, academics, and operations from one command center.
        </h2>
        <p className="mt-3 max-w-3xl text-slate-300/80">
          This dashboard combines day-to-day campus management with the visibility needed for a strong cloud and DevOps demo.
        </p>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="glass-card p-8 text-slate-300">Loading admin metrics...</div>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-4 md:grid-cols-2">
            <StatCard title="Total Students" value={students.length} icon={Users} helper="Registered student accounts" />
            <StatCard title="Total Subjects" value={subjects.length} icon={BookOpenText} helper="Subjects in the current catalog" />
            <StatCard
              title="Today's Attendance"
              value={todaysAttendanceCount}
              icon={ClipboardList}
              helper="Face attendance entries captured today"
            />
            <StatCard
              title="Announcements"
              value={announcements.length}
              icon={Megaphone}
              helper="Latest campus notices in the portal"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <section className="glass-card p-6">
              <h3 className="font-heading text-2xl font-bold text-white">Quick Actions</h3>
              <div className="mt-6 grid gap-4">
                {quickActions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-electric/50 hover:bg-white/10"
                    >
                      <div className="flex items-start gap-4">
                        <div className="rounded-2xl bg-electric/10 p-3 text-electric">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{item.title}</h4>
                          <p className="mt-1 text-sm text-slate-300/75">{item.description}</p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section className="glass-card p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-cyan/10 p-3 text-cyan">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl font-bold text-white">Recent Activity</h3>
                  <p className="mt-1 text-sm text-slate-300/75">Most recent attendance events across the portal.</p>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/60">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-white/5 text-slate-300">
                      <tr>
                        <th className="px-5 py-4 font-medium">Student</th>
                        <th className="px-5 py-4 font-medium">Subject</th>
                        <th className="px-5 py-4 font-medium">Date</th>
                        <th className="px-5 py-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.slice(0, 6).map((record) => (
                        <tr key={record._id} className="border-b border-white/5 text-slate-200">
                          <td className="px-5 py-4">{record.student_name}</td>
                          <td className="px-5 py-4">{record.subject_name}</td>
                          <td className="px-5 py-4">{record.date}</td>
                          <td className="px-5 py-4">
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-200">
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {!attendance.length ? (
                        <tr>
                          <td colSpan="4" className="px-5 py-8 text-center text-slate-400">
                            No recent activity found.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
