import { motion } from "framer-motion";
import { Camera, CheckCircle2, MapPinned, RefreshCcw, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  const distance = error?.response?.data?.data?.distance_meters;
  const limit = error?.response?.data?.data?.allowed_radius_meters;
  if (distance !== undefined && limit !== undefined) {
    return `${error?.response?.data?.message} Current distance: ${distance}m, allowed: ${limit}m.`;
  }

  return error?.response?.data?.message || "Unable to complete face attendance right now.";
}


export default function FaceAttendance() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [locationStatus, setLocationStatus] = useState(
    "Location will be requested when you mark attendance."
  );
  const [result, setResult] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setCameraError("Camera access is blocked. Allow webcam permissions to use face attendance.");
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!user?.student_id) {
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const [subjectsResponse, attendanceResponse] = await Promise.all([
          api.get("/api/subjects"),
          api.get(`/api/attendance/${user.student_id}`)
        ]);
        const subjectList = subjectsResponse.data.data || [];
        setSubjects(subjectList);
        setAttendanceRecords(attendanceResponse.data.data || []);
        if (subjectList.length && !selectedSubject) {
          setSelectedSubject(subjectList[0].subject_code);
        }
      } catch (loadError) {
        setResult({ type: "error", message: getErrorMessage(loadError) });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user?.student_id]);

  const today = new Date().toISOString().slice(0, 10);
  const selectedSubjectDetails = subjects.find((subject) => subject.subject_code === selectedSubject);
  const todaysStatusMap = attendanceRecords
    .filter((record) => record.date === today)
    .reduce((accumulator, record) => {
      accumulator[record.subject_code] = record.status;
      return accumulator;
    }, {});

  const getCurrentLocation = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Location services are not available in this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        (locationError) => reject(locationError),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    });

  const captureAndSubmit = async () => {
    if (!selectedSubject) {
      setResult({ type: "error", message: "Please select a subject before capturing." });
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setResult({ type: "error", message: "Live camera feed is not ready yet." });
      return;
    }

    setSubmitting(true);
    setResult(null);

    try {
      setLocationStatus("Fetching your live location for classroom verification...");
      const position = await getCurrentLocation();

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL("image/jpeg", 0.92);

      const response = await api.post("/api/attendance/mark-face", {
        base64_image: base64Image,
        subject_code: selectedSubject,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy_meters: position.coords.accuracy
      });

      setLocationStatus(
        `Location verified for ${selectedSubjectDetails?.location_name || "the configured class zone"}.`
      );
      setResult({ type: "success", message: response.data.message });
      const updatedAttendance = await api.get(`/api/attendance/${user.student_id}`);
      setAttendanceRecords(updatedAttendance.data.data || []);
    } catch (submitError) {
      if (!submitError?.response) {
        setLocationStatus(
          window.isSecureContext
            ? "Location request failed or was denied."
            : "Location verification needs HTTPS or localhost. Plain HTTP deployments will block browser geolocation."
        );
      }

      setResult({ type: "error", message: getErrorMessage(submitError) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="glass-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="section-title">Face Attendance</h2>
            <p className="mt-2 text-slate-300/75">
              Select a subject, capture a live frame, and let the portal verify both your identity and classroom location.
            </p>
          </div>
          <button type="button" onClick={() => setResult(null)} className="secondary-button">
            <RefreshCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        <div className="mt-6">
          <label className="mb-2 block text-sm text-slate-300">Select Subject</label>
          <select
            value={selectedSubject}
            onChange={(event) => setSelectedSubject(event.target.value)}
            className="input-shell"
            disabled={loading || !subjects.length}
          >
            {subjects.map((subject) => (
              <option key={subject.subject_code} value={subject.subject_code} className="bg-slate-900">
                {subject.subject_code} - {subject.subject_name}
              </option>
            ))}
          </select>
        </div>

        {selectedSubjectDetails ? (
          <div className="mt-4 rounded-2xl border border-cyan/15 bg-cyan/10 px-4 py-3 text-sm text-cyan">
            <div className="flex items-center gap-2">
              <MapPinned className="h-4 w-4" />
              Required zone: {selectedSubjectDetails.location_name || "Not configured"}
            </div>
            <p className="mt-2 text-cyan/90">
              Allowed radius: {selectedSubjectDetails.allowed_radius_meters || "--"} meters
            </p>
          </div>
        ) : null}

        <div className="mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/70">
          <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-cover" />
        </div>
        <canvas ref={canvasRef} className="hidden" />

        {cameraError ? (
          <div className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            {cameraError}
          </div>
        ) : null}

        <button
          type="button"
          onClick={captureAndSubmit}
          disabled={submitting || loading || Boolean(cameraError)}
          className="primary-button mt-6 w-full"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
              Verifying face, location, and marking attendance...
            </>
          ) : (
            <>
              <Camera className="h-4 w-4" />
              Capture & Mark Attendance
            </>
          )}
        </button>

        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm ${
              result.type === "success"
                ? "border border-emerald-400/20 bg-emerald-500/10 text-emerald-100"
                : "border border-rose-400/20 bg-rose-500/10 text-rose-100"
            }`}
          >
            {result.type === "success" ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <XCircle className="h-5 w-5" />
            )}
            {result.message}
          </motion.div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          {locationStatus}
        </div>
      </section>

      <section className="glass-card p-6">
        <h3 className="font-heading text-2xl font-bold text-white">Today's Subject Status</h3>
        <p className="mt-2 text-sm text-slate-300/75">Track which subjects have already been marked today.</p>

        <div className="mt-6 space-y-4">
          {subjects.map((subject) => {
            const status = todaysStatusMap[subject.subject_code];
            return (
              <div key={subject.subject_code} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-300/70">{subject.subject_code}</p>
                    <p className="font-semibold text-white">{subject.subject_name}</p>
                    <p className="mt-1 text-xs text-cyan/80">{subject.location_name || "No class zone set"}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${
                      status === "Present"
                        ? "border border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                        : "border border-white/10 bg-slate-900/70 text-slate-300"
                    }`}
                  >
                    {status || "Pending"}
                  </span>
                </div>
              </div>
            );
          })}

          {!subjects.length && !loading ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-slate-300/75">
              No subjects are available yet.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
