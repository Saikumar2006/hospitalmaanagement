import { useEffect, useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  name: "",
  specialization: "",
  phone: "",
  email: "",
  experience: "",
  consultationFee: "",
};

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchDoctors = async () => {
    setError("");
    try {
      const { data } = await API.get("/doctors");
      setDoctors(data.doctors || data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return doctors;
    return doctors.filter((doctor) =>
      [doctor.name, doctor.specialization, doctor.phone, doctor.email]
        .some((value) => value?.toLowerCase().includes(term))
    );
  }, [doctors, search]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const doctorData = {
      ...form,
      experience: Number(form.experience),
      consultationFee: Number(form.consultationFee || 0),
    };
    try {
      if (editingId) {
        await API.put(`/doctors/${editingId}`, doctorData);
      } else {
        await API.post("/doctors/add", doctorData);
      }
      resetForm();
      await fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save doctor");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (doctor) => {
    setEditingId(doctor._id);
    setForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
      experience: String(doctor.experience ?? ""),
      consultationFee: String(doctor.consultationFee ?? 0),
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteDoctor = async (id) => {
    if (!window.confirm("Delete this doctor record?")) return;
    setError("");
    try {
      await API.delete(`/doctors/${id}`);
      if (editingId === id) resetForm();
      await fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete doctor");
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">MEDICAL TEAM</p>
          <h1>Doctors</h1>
          <p>Manage hospital doctors and their details.</p>
        </div>
        <button className="secondary-btn" type="button" onClick={fetchDoctors}>
          Refresh
        </button>
      </header>

      {error && <div className="error-message" role="alert">{error}</div>}

      <form className="data-form" onSubmit={handleSubmit}>
        <div className="section-heading">
          <h2><Plus size={19} /> {editingId ? "Edit Doctor" : "Add New Doctor"}</h2>
          {editingId && (
            <button className="text-btn" type="button" onClick={resetForm}>
              <X size={16} /> Cancel edit
            </button>
          )}
        </div>
        <div className="form-grid">
          <label>
            Doctor name
            <input
              placeholder="Full name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
          </label>
          <label>
            Specialization
            <input
              placeholder="e.g. Cardiology"
              value={form.specialization}
              onChange={(event) => setForm({ ...form, specialization: event.target.value })}
              required
            />
          </label>
          <label>
            Phone
            <input
              type="tel"
              placeholder="Phone number"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Experience (years)
            <input
              type="number"
              min="0"
              placeholder="Years"
              value={form.experience}
              onChange={(event) => setForm({ ...form, experience: event.target.value })}
              required
            />
          </label>
          <label>
            Consultation fee
            <input
              type="number"
              min="0"
              placeholder="Fee"
              value={form.consultationFee}
              onChange={(event) => setForm({ ...form, consultationFee: event.target.value })}
            />
          </label>
        </div>
        <button className="primary-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : editingId ? "Save Changes" : "Add Doctor"}
        </button>
      </form>

      <section className="table-panel">
        <div className="table-heading">
          <div>
            <h2>Doctor Records</h2>
            <p>{filteredDoctors.length} of {doctors.length} doctors</p>
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, specialty, phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search doctors"
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Experience</th>
                <th>Fee</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((doctor) => (
                <tr key={doctor._id}>
                  <td className="person-cell">
                    <span className="table-avatar doctor-avatar">
                      {doctor.name?.charAt(0).toUpperCase()}
                    </span>
                    <strong>{doctor.name}</strong>
                  </td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.phone}</td>
                  <td>{doctor.email}</td>
                  <td>{doctor.experience} years</td>
                  <td>₹{doctor.consultationFee}</td>
                  <td className="action-cell">
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={`Edit ${doctor.name}`}
                      onClick={() => startEditing(doctor)}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="icon-btn danger"
                      type="button"
                      aria-label={`Delete ${doctor.name}`}
                      onClick={() => deleteDoctor(doctor._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty-text">Loading doctor records...</p>}
          {!loading && filteredDoctors.length === 0 && (
            <p className="empty-text">
              {search ? "No doctors match your search." : "No doctor records found."}
            </p>
          )}
        </div>
      </section>
    </section>
  );
}

export default Doctors;
