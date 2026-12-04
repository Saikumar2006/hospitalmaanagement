import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  patient: "",
  doctor: "",
  reason: "",
  department: "",
  roomNumber: "",
};

function Admissions() {
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dischargingId, setDischargingId] = useState(null);

  const fetchData = async () => {
    setError("");
    try {
      const [admissionResponse, patientResponse, doctorResponse] = await Promise.all([
        API.get("/admissions"),
        API.get("/patients"),
        API.get("/doctors"),
      ]);
      setAdmissions(admissionResponse.data.admissions || admissionResponse.data);
      setPatients(patientResponse.data.patients || patientResponse.data);
      setDoctors(doctorResponse.data.doctors || doctorResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admission data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await API.post("/admissions/admit", form);
      setForm(emptyForm);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not admit patient");
    } finally {
      setSaving(false);
    }
  };

  const dischargePatient = async (id) => {
    if (!window.confirm("Discharge this patient?")) return;
    setError("");
    setDischargingId(id);
    try {
      await API.put(`/admissions/discharge/${id}`, {
        dischargeSummary: "Discharged successfully",
      });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not discharge patient");
    } finally {
      setDischargingId(null);
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">INPATIENT CARE</p>
          <h1>Admissions</h1>
          <p>Manage patient admissions and discharges.</p>
        </div>
        <button className="secondary-btn" type="button" onClick={fetchData}>
          Refresh
        </button>
      </header>

      {error && <div className="error-message" role="alert">{error}</div>}

      <form className="data-form" onSubmit={handleSubmit}>
        <div className="section-heading">
          <h2><Plus size={19} /> Admit New Patient</h2>
        </div>
        <div className="form-grid">
          <label>
            Patient
            <select
              required
              value={form.patient}
              onChange={(event) => setForm({ ...form, patient: event.target.value })}
            >
              <option value="">Select a patient</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>{patient.name}</option>
              ))}
            </select>
          </label>
          <label>
            Attending doctor
            <select
              required
              value={form.doctor}
              onChange={(event) => setForm({ ...form, doctor: event.target.value })}
            >
              <option value="">Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>{doctor.name}</option>
              ))}
            </select>
          </label>
          <label>
            Reason for admission
            <input
              placeholder="Reason"
              value={form.reason}
              onChange={(event) => setForm({ ...form, reason: event.target.value })}
              required
            />
          </label>
          <label>
            Department
            <input
              placeholder="Department"
              value={form.department}
              onChange={(event) => setForm({ ...form, department: event.target.value })}
              required
            />
          </label>
          <label>
            Room number
            <input
              placeholder="Room"
              value={form.roomNumber}
              onChange={(event) => setForm({ ...form, roomNumber: event.target.value })}
              required
            />
          </label>
        </div>
        <button className="primary-btn" type="submit" disabled={saving || !patients.length || !doctors.length}>
          {saving ? "Admitting..." : "Admit Patient"}
        </button>
        {(!patients.length || !doctors.length) && !loading && (
          <p className="form-hint">Add at least one patient and one doctor before creating an admission.</p>
        )}
      </form>

      <section className="table-panel">
        <div className="table-heading">
          <div>
            <h2>Admission Records</h2>
            <p>{admissions.length} total admissions</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Room</th>
                <th>Admission date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {admissions.map((admission) => (
                <tr key={admission._id}>
                  <td>{admission.patient?.name || "Patient record"}</td>
                  <td>{admission.doctor?.name || "Doctor record"}</td>
                  <td>{admission.department}</td>
                  <td>{admission.roomNumber}</td>
                  <td>{admission.admissionDate
                    ? new Date(admission.admissionDate).toLocaleDateString()
                    : "—"}</td>
                  <td>
                    <span className={admission.status === "Admitted" ? "admitted" : "discharged"}>
                      {admission.status}
                    </span>
                  </td>
                  <td>
                    {admission.status === "Admitted" && (
                      <button
                        className="secondary-btn"
                        type="button"
                        disabled={dischargingId === admission._id}
                        onClick={() => dischargePatient(admission._id)}
                      >
                        {dischargingId === admission._id ? "Discharging..." : "Discharge"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty-text">Loading admission records...</p>}
          {!loading && admissions.length === 0 && (
            <p className="empty-text">No admission records found.</p>
          )}
        </div>
      </section>
    </section>
  );
}

export default Admissions;
