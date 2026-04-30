import { useEffect, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to load your profile.";
}


export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => {
    if (!user?.student_id) {
      return;
    }

    const loadProfile = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/api/students/${user.student_id}`);
        setProfile(response.data.data);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user?.student_id]);

  const detailRows = [
    { label: "Student ID", value: profile?.student_id },
    { label: "Email", value: profile?.email },
    { label: "Department", value: profile?.department },
    { label: "Semester", value: profile?.semester }
  ];
  const faceImageSource = profile?.face_image_view_url || profile?.face_image_url;

  if (loading) {
    return <div className="glass-card p-8 text-slate-300">Loading profile...</div>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <section className="glass-card p-8 text-center">
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-[32px] bg-gradient-to-br from-electric to-cyan font-heading text-4xl font-bold text-white shadow-cyan">
          {profile?.name?.charAt(0)?.toUpperCase() || "S"}
        </div>
        <h2 className="mt-6 font-heading text-3xl font-bold text-white">{profile?.name}</h2>
        <p className="mt-2 text-sm uppercase tracking-[0.24em] text-cyan/80">{profile?.department}</p>

        {faceImageSource && !imageBroken ? (
          <img
            src={faceImageSource}
            alt={`${profile.name} face`}
            className="mt-8 h-64 w-full rounded-[28px] border border-white/10 object-cover"
            onError={() => setImageBroken(true)}
          />
        ) : (
          <div className="mt-8 rounded-[28px] border border-dashed border-white/10 bg-white/5 px-6 py-16 text-sm text-slate-300/75">
            {profile?.face_image_url
              ? "Face image is stored, but the temporary viewing link could not be generated right now."
              : "No face image has been uploaded yet."}
          </div>
        )}
      </section>

      <section className="glass-card p-8">
        <h3 className="section-title">Student Profile</h3>
        <p className="mt-2 text-slate-300/75">
          Review your registered details as stored in the Smart Campus system.
        </p>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {detailRows.map((item) => (
            <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-slate-300/70">{item.label}</p>
              <p className="mt-2 text-lg font-semibold text-white">{item.value || "Not available"}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
