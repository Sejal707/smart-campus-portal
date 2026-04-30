import { useEffect, useState } from "react";
import { Megaphone, Trash2 } from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load announcements.";
}


export default function AnnouncementsPage() {
  const { role } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", message: "" });

  const loadAnnouncements = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/announcements");
      setAnnouncements(response.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.post("/api/announcements", form);
      setForm({ title: "", message: "" });
      await loadAnnouncements();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (announcementId) => {
    try {
      await api.delete(`/api/announcements/${announcementId}`);
      await loadAnnouncements();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric/20 to-cyan/20 text-cyan">
            <Megaphone className="h-6 w-6" />
          </div>
          <div>
            <h2 className="section-title">Campus Announcements</h2>
            <p className="mt-1 text-slate-300/75">
              Follow the latest notices, events, deadlines, and academic alerts.
            </p>
          </div>
        </div>
      </section>

      {role === "admin" ? (
        <section className="glass-card p-6">
          <h3 className="font-heading text-2xl font-bold text-white">Post a New Announcement</h3>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              className="input-shell"
              placeholder="Announcement title"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              required
            />
            <textarea
              className="input-shell min-h-[140px]"
              placeholder="Write the update for students and faculty"
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
              required
            />
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? "Posting..." : "Post Announcement"}
            </button>
          </form>
        </section>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="glass-card p-8 text-slate-300">Loading announcements...</div>
      ) : (
        <div className="space-y-5">
          {announcements.map((announcement) => (
            <div key={announcement._id || announcement.title} className="glass-card relative overflow-hidden p-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-electric to-cyan" />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="inline-flex rounded-full border border-cyan/20 bg-cyan/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-cyan">
                    {dateFormatter.format(new Date(announcement.created_at))}
                  </span>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-white">{announcement.title}</h3>
                  <p className="mt-3 max-w-3xl text-slate-300/85">{announcement.message}</p>
                </div>

                {role === "admin" ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(announcement._id)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          ))}

          {!announcements.length ? (
            <div className="glass-card p-8 text-sm text-slate-300/75">No announcements have been posted yet.</div>
          ) : null}
        </div>
      )}
    </div>
  );
}
