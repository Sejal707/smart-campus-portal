import { motion } from "framer-motion";
import { Lock, Mail, Shield, UserRound } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to sign in. Please try again.";
}


export default function Login() {
  const { isAuthenticated, role, login } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("student");
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to={role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const user = await login(form.email.trim(), form.password, selectedRole);
      navigate(user.role === "admin" ? "/admin/dashboard" : "/student/dashboard", { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-card w-full max-w-md overflow-hidden p-8"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-electric to-cyan text-white shadow-cyan">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="mt-6 font-heading text-4xl font-bold text-white">Portal Login</h1>
          <p className="mt-2 text-slate-300/75">Choose your role and continue to the Smart Campus dashboard.</p>
        </div>

        <div className="mb-8 grid grid-cols-2 rounded-2xl border border-white/10 bg-white/5 p-1">
          {[
            { key: "student", label: "Student" },
            { key: "admin", label: "Admin" }
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setSelectedRole(option.key)}
              className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                selectedRole === option.key
                  ? "bg-gradient-to-r from-electric to-cyan text-white shadow-cyan"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <Mail className="h-4 w-4" />
              Email
            </span>
            <input
              type="email"
              className="input-shell"
              placeholder={selectedRole === "admin" ? "admin@campus.edu" : "student@college.edu"}
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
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
              placeholder="Enter your password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
            />
          </label>

          {error ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button type="submit" className="primary-button w-full" disabled={loading}>
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                Signing in...
              </>
            ) : (
              <>
                <UserRound className="h-4 w-4" />
                Enter Portal
              </>
            )}
          </button>
        </form>

        {selectedRole === "student" ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-center text-sm text-slate-300">
            New student?{" "}
            <Link to="/signup" className="font-medium text-cyan transition hover:text-white">
              Create an account and register your face
            </Link>
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}
