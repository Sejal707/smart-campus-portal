import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2, UserPlus, X } from "lucide-react";

import api from "../api/axios";


const emptyForm = {
  student_id: "",
  name: "",
  email: "",
  password: "",
  department: "",
  semester: "",
  face_image: null
};


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to manage students right now.";
}


export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const loadStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/students");
      setStudents(response.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents = (() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return students;
    }
    return students.filter((student) =>
      [student.name, student.student_id, student.email, student.department]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  })();

  const openCreateModal = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      student_id: student.student_id,
      name: student.name || "",
      email: student.email || "",
      password: "",
      department: student.department || "",
      semester: student.semester || "",
      face_image: null
    });
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingStudent(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = new FormData();
      payload.append("student_id", form.student_id);
      payload.append("name", form.name);
      payload.append("email", form.email);
      payload.append("department", form.department);
      payload.append("semester", form.semester);
      if (form.password) {
        payload.append("password", form.password);
      }
      if (form.face_image) {
        payload.append("face_image", form.face_image);
      }

      if (editingStudent) {
        await api.put(`/api/students/${editingStudent.student_id}`, payload);
      } else {
        await api.post("/api/students", payload);
      }

      closeModal();
      await loadStudents();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm("Delete this student and related records?")) {
      return;
    }

    try {
      await api.delete(`/api/students/${studentId}`);
      await loadStudents();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="section-title">Manage Students</h2>
            <p className="mt-2 text-slate-300/75">
              Add, update, search, and remove student records with face image support.
            </p>
          </div>
          <button type="button" onClick={openCreateModal} className="primary-button">
            <UserPlus className="h-4 w-4" />
            Add Student
          </button>
        </div>

        <div className="mt-6 relative max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-shell pl-11"
            placeholder="Search by name, ID, email, or department"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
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
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Semester</th>
                <th className="px-6 py-4 font-medium">Face Image</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                filteredStudents.map((student) => (
                  <tr key={student.student_id} className="border-b border-white/5 text-slate-200">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{student.name}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{student.student_id}</p>
                      <p className="text-sm text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-6 py-4">{student.department}</td>
                    <td className="px-6 py-4">{student.semester}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${
                          student.face_image_url
                            ? "border border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                            : "border border-white/10 bg-white/5 text-slate-300"
                        }`}
                      >
                        {student.face_image_url ? "Uploaded" : "Missing"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => openEditModal(student)} className="secondary-button px-4 py-2 text-sm">
                          <Pencil className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student.student_id)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-100 transition hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                    Loading students...
                  </td>
                </tr>
              ) : null}

              {!loading && !filteredStudents.length ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                    No students matched your search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="glass-card w-full max-w-2xl p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-heading text-2xl font-bold text-white">
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </h3>
                <p className="mt-1 text-sm text-slate-300/75">
                  {editingStudent
                    ? "Update student details and optionally replace the face image."
                    : "Create a student profile and upload the face image for attendance."}
                </p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
              <input
                className="input-shell"
                placeholder="Student ID"
                value={form.student_id}
                onChange={(event) => setForm((current) => ({ ...current, student_id: event.target.value }))}
                disabled={Boolean(editingStudent)}
                required
              />
              <input
                className="input-shell"
                placeholder="Full name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
              <input
                type="email"
                className="input-shell"
                placeholder="Email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
              <input
                type="text"
                className="input-shell"
                placeholder="Department"
                value={form.department}
                onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))}
                required
              />
              <input
                type="number"
                min="1"
                max="8"
                className="input-shell"
                placeholder="Semester"
                value={form.semester}
                onChange={(event) => setForm((current) => ({ ...current, semester: event.target.value }))}
                required
              />
              <input
                type="password"
                className="input-shell"
                placeholder={editingStudent ? "Leave blank to keep password" : "Password"}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required={!editingStudent}
              />

              <label className="md:col-span-2">
                <span className="mb-2 block text-sm text-slate-300">Face Image Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="input-shell"
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      face_image: event.target.files?.[0] || null
                    }))
                  }
                />
              </label>

              <div className="md:col-span-2 flex flex-wrap gap-3 pt-2">
                <button type="submit" className="primary-button" disabled={submitting}>
                  <Plus className="h-4 w-4" />
                  {submitting ? "Saving..." : editingStudent ? "Update Student" : "Create Student"}
                </button>
                <button type="button" onClick={closeModal} className="secondary-button">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
