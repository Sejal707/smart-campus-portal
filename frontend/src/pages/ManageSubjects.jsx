import { useEffect, useState } from "react";
import { BookOpenText, LoaderCircle, MapPinned, Pencil, Plus, Search, Trash2 } from "lucide-react";

import api from "../api/axios";
import LocationPickerModal from "../components/LocationPickerModal";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to manage subjects.";
}


const emptyForm = {
  subject_code: "",
  subject_name: "",
  faculty: "",
  location_name: "",
  latitude: "",
  longitude: "",
  allowed_radius_meters: "90"
};


export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingSubjectCode, setEditingSubjectCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [locationOptions, setLocationOptions] = useState([]);
  const [searchingLocations, setSearchingLocations] = useState(false);
  const [locationHelper, setLocationHelper] = useState(
    "Type at least 3 characters to search for a classroom or campus location."
  );
  const [locationSelected, setLocationSelected] = useState(false);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);

  const loadSubjects = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/subjects");
      setSubjects(response.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    const query = locationQuery.trim();

    if (!query) {
      setLocationOptions([]);
      setSearchingLocations(false);
      setLocationHelper("Type at least 3 characters to search for a classroom or campus location.");
      return undefined;
    }

    if (locationSelected && query === form.location_name) {
      return undefined;
    }

    if (query.length < 3) {
      setLocationOptions([]);
      setSearchingLocations(false);
      setLocationHelper("Keep typing to see matching locations.");
      return undefined;
    }

    const timeoutId = window.setTimeout(async () => {
      setSearchingLocations(true);
      try {
        const response = await api.get("/api/subjects/location-search", {
          params: { q: query }
        });
        const options = response.data.data || [];
        setLocationOptions(options);
        setLocationHelper(
          options.length
            ? "Select the correct location below to attach coordinates to this subject."
            : "No matching locations were found. Try a broader search."
        );
      } catch (requestError) {
        setLocationOptions([]);
        setLocationHelper(getErrorMessage(requestError));
      } finally {
        setSearchingLocations(false);
      }
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [locationQuery, locationSelected, form.location_name]);

  const resetLocationState = () => {
    setLocationQuery("");
    setLocationOptions([]);
    setSearchingLocations(false);
    setLocationSelected(false);
    setLocationHelper("Type at least 3 characters to search for a classroom or campus location.");
  };

  const handleLocationQueryChange = (event) => {
    const nextValue = event.target.value;
    setLocationQuery(nextValue);
    setLocationSelected(false);
    setForm((current) => ({
      ...current,
      location_name: "",
      latitude: "",
      longitude: ""
    }));
  };

  const handleLocationSelect = (location) => {
    setLocationSelected(true);
    setLocationQuery(location.display_name);
    setLocationOptions([]);
    setLocationHelper("Location selected. Coordinates are locked in for this subject.");
    setForm((current) => ({
      ...current,
      location_name: location.display_name,
      latitude: String(location.latitude),
      longitude: String(location.longitude)
    }));
  };

  const handleMapLocationConfirm = (location) => {
    handleLocationSelect(location);
    setMapPickerOpen(false);
  };

  const handleEdit = (subject) => {
    setEditingSubjectCode(subject.subject_code);
    setForm({
      subject_code: subject.subject_code,
      subject_name: subject.subject_name || "",
      faculty: subject.faculty || "",
      location_name: subject.location_name || "",
      latitude: String(subject.latitude ?? ""),
      longitude: String(subject.longitude ?? ""),
      allowed_radius_meters: String(subject.allowed_radius_meters ?? 90)
    });
    setLocationQuery(subject.location_name || "");
    setLocationOptions([]);
    setLocationSelected(true);
    setLocationHelper("Editing subject. You can keep the location, search again, or pick from the map.");
    setError("");
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingSubjectCode("");
    resetLocationState();
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    if (!form.location_name || !form.latitude || !form.longitude) {
      setError("Search and select a location from the suggestion list before saving the subject.");
      setSubmitting(false);
      return;
    }

    try {
      if (editingSubjectCode) {
        await api.put(`/api/subjects/${editingSubjectCode}`, form);
      } else {
        await api.post("/api/subjects", form);
      }
      resetForm();
      await loadSubjects();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (subjectCode) => {
    if (!window.confirm("Delete this subject and related marks/attendance records?")) {
      return;
    }

    try {
      await api.delete(`/api/subjects/${subjectCode}`);
      await loadSubjects();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <div className="space-y-8">
      <section className="glass-card p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-electric/10 p-3 text-electric">
            <BookOpenText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="section-title">Manage Subjects</h2>
            <p className="mt-1 text-slate-300/75">Create subjects, edit existing ones, and maintain the catalog.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 lg:grid-cols-2">
          <input
            className="input-shell"
            placeholder="Code"
            value={form.subject_code}
            onChange={(event) => setForm((current) => ({ ...current, subject_code: event.target.value }))}
            disabled={Boolean(editingSubjectCode)}
            required
          />
          <input
            className="input-shell"
            placeholder="Subject name"
            value={form.subject_name}
            onChange={(event) => setForm((current) => ({ ...current, subject_name: event.target.value }))}
            required
          />
          <input
            className="input-shell"
            placeholder="Faculty"
            value={form.faculty}
            onChange={(event) => setForm((current) => ({ ...current, faculty: event.target.value }))}
            required
          />

          <div className="lg:col-span-2">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="block text-sm text-slate-300">Search Classroom / Location</label>
              <button
                type="button"
                onClick={() => setMapPickerOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan/20 bg-cyan/10 px-4 py-2 text-sm text-cyan transition hover:bg-cyan/20"
              >
                <MapPinned className="h-4 w-4" />
                Open Map Picker
              </button>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="input-shell pl-11"
                placeholder="Type a classroom, lab, block, or college location"
                value={locationQuery}
                onChange={handleLocationQueryChange}
                required
              />
              {searchingLocations ? (
                <LoaderCircle className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-cyan" />
              ) : null}
            </div>
            <div className="mt-3 rounded-2xl border border-cyan/15 bg-cyan/10 px-4 py-3 text-sm text-cyan">
              {locationHelper}
            </div>

            {locationOptions.length ? (
              <div className="mt-3 space-y-2 rounded-3xl border border-white/10 bg-slate-950/70 p-3">
                {locationOptions.map((location) => (
                  <button
                    key={`${location.display_name}-${location.latitude}-${location.longitude}`}
                    type="button"
                    onClick={() => handleLocationSelect(location)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-electric/50 hover:bg-white/10"
                  >
                    <div className="flex items-start gap-3">
                      <MapPinned className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
                      <div>
                        <p className="text-sm font-medium text-white">{location.display_name}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {location.latitude}, {location.longitude}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-300/70">Selected Latitude</p>
            <p className="mt-2 text-lg font-semibold text-white">{form.latitude || "--"}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-300/70">Selected Longitude</p>
            <p className="mt-2 text-lg font-semibold text-white">{form.longitude || "--"}</p>
          </div>

          <input
            type="number"
            min="10"
            className="input-shell"
            placeholder="Allowed radius (meters)"
            value={form.allowed_radius_meters}
            onChange={(event) =>
              setForm((current) => ({ ...current, allowed_radius_meters: event.target.value }))
            }
            required
          />
          <button type="submit" className="primary-button" disabled={submitting}>
            <Plus className="h-4 w-4" />
            {submitting ? (editingSubjectCode ? "Saving..." : "Adding...") : editingSubjectCode ? "Save Changes" : "Add Subject"}
          </button>
          {editingSubjectCode ? (
            <button type="button" onClick={resetForm} className="secondary-button">
              Cancel Edit
            </button>
          ) : null}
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
                <th className="px-6 py-4 font-medium">Subject Code</th>
                <th className="px-6 py-4 font-medium">Subject Name</th>
                <th className="px-6 py-4 font-medium">Faculty</th>
                <th className="px-6 py-4 font-medium">Class Zone</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                subjects.map((subject) => (
                  <tr key={subject.subject_code} className="border-b border-white/5 text-slate-200">
                    <td className="px-6 py-4 font-medium text-white">{subject.subject_code}</td>
                    <td className="px-6 py-4">{subject.subject_name}</td>
                    <td className="px-6 py-4">{subject.faculty}</td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{subject.location_name || "Not configured"}</p>
                      <p className="text-xs text-slate-400">
                        {subject.latitude}, {subject.longitude}
                      </p>
                      <p className="text-xs uppercase tracking-[0.18em] text-cyan/80">
                        Radius {subject.allowed_radius_meters || "--"} m
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(subject)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-cyan/20 bg-cyan/10 px-4 py-2 text-sm text-cyan transition hover:bg-cyan/20"
                        >
                          <Pencil className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(subject.subject_code)}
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
                    Loading subjects...
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <LocationPickerModal
        open={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialCenter={
          form.latitude && form.longitude
            ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
            : null
        }
        initialLocationName={form.location_name}
        onConfirm={handleMapLocationConfirm}
      />
    </div>
  );
}
