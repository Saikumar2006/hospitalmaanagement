import { useEffect, useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  name: "",
  age: "",
  gender: "Male",
  phone: "",
  address: "",
  bloodGroup: "",
};

function Patients() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPatients = async () => {
    setError("");
    try {
      const { data } = await API.get("/patients");
      setPatients(data.patients || data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load patients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((patient) =>
      [patient.name, patient.phone, patient.address, patient.bloodGroup]
        .some((value) => value?.toLowerCase().includes(term))
    );
  }, [patients, search]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const patientData = {
      ...form,
      age: Number(form.age),
      bloodGroup: form.bloodGroup || null,
    };
    try {
      if (editingId) {
        await API.put(`/patients/${editingId}`, patientData);
      } else {
        await API.post("/patients/register", patientData);
      }
      resetForm();
      await fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save patient");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (patient) => {
    setEditingId(patient._id);
    setForm({
      name: patient.name || "",
      age: String(patient.age ?? ""),
      gender: patient.gender || "Male",
      phone: patient.phone || "",
      address: patient.address || "",
      bloodGroup: patient.bloodGroup || "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletePatient = async (id) => {
    if (!window.confirm("Delete this patient record?")) return;
    setError("");
    try {
      await API.delete(`/patients/${id}`);
      if (editingId === id) resetForm();
      await fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete patient");
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">PATIENT CARE</p>
          <h1>Patients</h1>
          <p>Register and manage patient records.</p>
        </div>
        <button className="secondary-btn" type="button" onClick={fetchPatients}>
          Refresh
        </button>
      </header>

      {error && <div className="error-message" role="alert">{error}</div>}

      <form className="data-form" onSubmit={handleSubmit}>
        <div className="section-heading">
          <h2><Plus size={19} /> {editingId ? "Edit Patient" : "Register New Patient"}</h2>
          {editingId && (
            <button className="text-btn" type="button" onClick={resetForm}>
              <X size={16} /> Cancel edit
            </button>
          )}
        </div>
        <div className="form-grid">
          <label>
            Full name
            <input
              placeholder="e.g. Alex Morgan"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
          </label>
          <label>
            Age
            <input
              type="number"
              min="0"
              max="120"
              placeholder="Age"
              value={form.age}
              onChange={(event) => setForm({ ...form, age: event.target.value })}
              required
            />
          </label>
          <label>
            Gender
            <select
              value={form.gender}
              onChange={(event) => setForm({ ...form, gender: event.target.value })}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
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
            Blood group
            <select
              value={form.bloodGroup}
              onChange={(event) => setForm({ ...form, bloodGroup: event.target.value })}
            >
              <option value="">Not specified</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                <option key={group}>{group}</option>
              ))}
            </select>
          </label>
          <label>
            Address
            <input
              placeholder="Address (optional)"
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
            />
          </label>
        </div>
        <button className="primary-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : editingId ? "Save Changes" : "Add Patient"}
        </button>
      </form>

      <section className="table-panel">
        <div className="table-heading">
          <div>
            <h2>Patient Records</h2>
            <p>{filteredPatients.length} of {patients.length} patients</p>
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, phone, address..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search patients"
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Blood group</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient._id}>
                  <td className="person-cell">
                    <span className="table-avatar">{patient.name?.charAt(0).toUpperCase()}</span>
                    <strong>{patient.name}</strong>
                  </td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  <td>{patient.phone}</td>
                  <td>{patient.bloodGroup || "—"}</td>
                  <td>{patient.address || "—"}</td>
                  <td className="action-cell">
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={`Edit ${patient.name}`}
                      onClick={() => startEditing(patient)}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="icon-btn danger"
                      type="button"
                      aria-label={`Delete ${patient.name}`}
                      onClick={() => deletePatient(patient._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty-text">Loading patient records...</p>}
          {!loading && filteredPatients.length === 0 && (
            <p className="empty-text">
              {search ? "No patients match your search." : "No patient records found."}
            </p>
          )}
        </div>
      </section>
    </section>
  );
}

export default Patients;
