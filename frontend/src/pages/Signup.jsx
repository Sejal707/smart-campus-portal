import { motion } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  IdCard,
  ImagePlus,
  Lock,
  Mail,
  RefreshCcw,
  ScanFace,
  ShieldCheck,
  User,
  UserPlus
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


const initialForm = {
  student_id: "",
  name: "",
  email: "",
  password: "",
  department: "",
  semester: ""
};


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to create your account right now.";
}


export default function Signup() {
  const { isAuthenticated, role, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [faceFile, setFaceFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [statusMessage, setStatusMessage] = useState("Capture your face or upload a clear portrait to finish registration.");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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
        setCameraError("Camera access is unavailable. You can still upload a face photo from your device.");
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  if (isAuthenticated) {
    return <Navigate to={role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
  }

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const readPreviewFromFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setFaceFile(file);
    readPreviewFromFile(file);
    setError("");
    setStatusMessage("Face image attached. This will be encoded for future attendance verification.");
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth) {
      setError("Your camera feed is not ready yet. Please wait a moment and try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const capturedPreview = canvas.toDataURL("image/jpeg", 0.92);
    setPreviewUrl(capturedPreview);
    setError("");

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("We could not capture your face image. Please try again.");
          return;
        }

        const filename = `${form.student_id || "student"}-face.jpg`;
        setFaceFile(new File([blob], filename, { type: "image/jpeg" }));
        setStatusMessage("Face captured successfully. Your facial profile is ready for verification.");
      },
      "image/jpeg",
      0.92
    );
  };

  const resetFaceSelection = () => {
    setFaceFile(null);
    setPreviewUrl("");
    setError("");
    setStatusMessage("Capture your face or upload a clear portrait to finish registration.");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!faceFile) {
      setError("Face registration is required. Capture or upload a clear face image to continue.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = new FormData();
      payload.append("student_id", form.student_id);
      payload.append("name", form.name);
      payload.append("email", form.email);
      payload.append("password", form.password);
      payload.append("department", form.department);
      payload.append("semester", form.semester);
      payload.append("face_image", faceFile);

      const user = await signup(payload);
      navigate(user.role === "admin" ? "/admin/dashboard" : "/student/dashboard", { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="glass-card w-full max-w-6xl overflow-hidden p-6 lg:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-[28px] border border-white/10 bg-slate-950/55 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.26em] text-cyan/75">Student Sign Up</p>
                <h1 className="mt-3 font-heading text-4xl font-bold text-white">Create your portal account</h1>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:border-electric/50 hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </Link>
            </div>

            <p className="mt-4 max-w-xl text-slate-300/80">
              Register once, save your face profile, and use it later to mark attendance securely.
            </p>

            <form className="mt-8 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <IdCard className="h-4 w-4" />
                  Student ID
                </span>
                <input
                  type="text"
                  className="input-shell"
                  placeholder="RA2211003010208"
                  value={form.student_id}
                  onChange={(event) => updateForm("student_id", event.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <User className="h-4 w-4" />
                  Full Name
                </span>
                <input
                  type="text"
                  className="input-shell"
                  placeholder="Sejal Sharma"
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <Mail className="h-4 w-4" />
                  Email
                </span>
                <input
                  type="email"
                  className="input-shell"
                  placeholder="student@college.edu"
                  value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <Lock className="h-4 w-4" />
                  Password
                </span>
                <input
                  type="password"
                  className="input-shell"
                  placeholder="Create a secure password"
                  value={form.password}
                  onChange={(event) => updateForm("password", event.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <ShieldCheck className="h-4 w-4" />
                  Department
                </span>
                <input
                  type="text"
                  className="input-shell"
                  placeholder="CSE"
                  value={form.department}
                  onChange={(event) => updateForm("department", event.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <UserPlus className="h-4 w-4" />
                  Semester
                </span>
                <input
                  type="number"
                  min="1"
                  max="8"
                  className="input-shell"
                  placeholder="6"
                  value={form.semester}
                  onChange={(event) => updateForm("semester", event.target.value)}
                  required
                />
              </label>

              <div className="sm:col-span-2 rounded-[28px] border border-cyan/15 bg-cyan/10 p-4 text-sm text-cyan">
                {statusMessage}
              </div>

              {error ? (
                <div className="sm:col-span-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {error}
                </div>
              ) : null}

              <div className="sm:col-span-2 flex flex-wrap gap-3 pt-2">
                <button type="submit" className="primary-button" disabled={submitting}>
                  {submitting ? "Creating account..." : "Create Account"}
                </button>
                <Link to="/login" className="secondary-button">
                  Sign In Instead
                </Link>
              </div>
            </form>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-slate-950/55 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-3xl font-bold text-white">Face Registration</h2>
                <p className="mt-2 text-slate-300/80">
                  Capture a clear front-facing image now so attendance can be verified later.
                </p>
              </div>
              <div className="rounded-2xl border border-cyan/20 bg-cyan/10 p-3 text-cyan">
                <ScanFace className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/70">
              <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-cover" />
            </div>
            <canvas ref={canvasRef} className="hidden" />

            {cameraError ? (
              <div className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
                {cameraError}
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={handleCapture} className="primary-button">
                <Camera className="h-4 w-4" />
                Capture Face
              </button>

              <label className="secondary-button cursor-pointer">
                <ImagePlus className="h-4 w-4" />
                Upload Image
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>

              <button type="button" onClick={resetFaceSelection} className="secondary-button">
                <RefreshCcw className="h-4 w-4" />
                Reset Face
              </button>
            </div>

            <div className="mt-6 rounded-[28px] border border-white/10 bg-white/5 p-4">
              <p className="mb-3 text-sm uppercase tracking-[0.24em] text-slate-300/70">Preview</p>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Registered face preview"
                  className="h-72 w-full rounded-[24px] border border-white/10 object-cover"
                />
              ) : (
                <div className="flex h-72 items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-slate-950/50 text-sm text-slate-400">
                  Capture or upload a face image to continue.
                </div>
              )}
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
