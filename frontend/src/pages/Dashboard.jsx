import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Clock3,
  Stethoscope,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const [patientResponse, doctorResponse, admissionResponse] = await Promise.all([
          API.get("/patients"),
          API.get("/doctors"),
          API.get("/admissions"),
        ]);
        if (!active) return;
        const patientData = patientResponse.data;
        const doctorData = doctorResponse.data;
        const admissionData = admissionResponse.data;
        setPatients(patientData.patients || patientData);
        setDoctors(doctorData.doctors || doctorData);
        setAdmissions(admissionData.admissions || admissionData);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load dashboard data");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const activeAdmissions = admissions.filter((item) => item.status === "Admitted").length;
  const stats = [
    { title: "Total patients", value: patients.length, icon: Users, tone: "blue", path: "/patients" },
    { title: "Medical team", value: doctors.length, icon: Stethoscope, tone: "green", path: "/doctors" },
    { title: "All admissions", value: admissions.length, icon: ClipboardList, tone: "violet", path: "/admissions" },
    { title: "Currently admitted", value: activeAdmissions, icon: Activity, tone: "amber", path: "/admissions" },
  ];

  const recentPatients = [...patients]
    .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
    .slice(0, 5);
  const recentAdmissions = [...admissions]
    .sort((left, right) => new Date(right.admissionDate || right.createdAt || 0)
      - new Date(left.admissionDate || left.createdAt || 0))
    .slice(0, 4);

  return (
    <section className="dashboard page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Good to see you</h1>
          <p>Here’s what’s happening at your hospital today.</p>
        </div>
        <div className="date-box">
          <CalendarDays size={18} />
          <span>{new Date().toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}</span>
        </div>
      </header>

      <div className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-tag"><Activity size={15} /> CAREPOINT OVERVIEW</span>
          <h2>Better care starts with a clear picture.</h2>
          <p>Keep track of patient care, your team, and hospital admissions in one place.</p>
          <Link className="welcome-link" to="/admissions">
            View admissions <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
          <Activity size={82} strokeWidth={1.3} />
        </div>
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}

      <div className="section-title-row">
        <div>
          <h2>Hospital overview</h2>
          <p>Live totals from your records</p>
        </div>
        <span className="live-indicator"><span /> MongoDB data</span>
      </div>

      <div className="stats-grid">
        {stats.map(({ title, value, icon: Icon, tone, path }) => (
          <Link className="stat-card" to={path} key={title}>
            <div className={`stat-icon ${tone}`}><Icon size={21} /></div>
            <div className="stat-copy">
              <p>{title}</p>
              <strong>{loading ? "—" : value}</strong>
            </div>
            <ArrowUpRight className="stat-arrow" size={18} />
          </Link>
        ))}
      </div>

      <div className="dashboard-panels">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent patients</h2>
              <p>Your latest patient records</p>
            </div>
            <Link to="/patients" className="subtle-link">All patients <ArrowUpRight size={15} /></Link>
          </div>
          {loading ? (
            <p className="empty-text">Loading patient records...</p>
          ) : recentPatients.length ? (
            <div className="recent-list">
              {recentPatients.map((patient) => (
                <div className="recent-row" key={patient._id}>
                  <span className="table-avatar">{patient.name?.charAt(0).toUpperCase()}</span>
                  <div className="recent-person">
                    <strong>{patient.name}</strong>
                    <span>{patient.phone || "Phone not provided"}</span>
                  </div>
                  <span className="recent-meta">{patient.age} yrs</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-text">No patients registered yet.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent admissions</h2>
              <p>Patient stays and current status</p>
            </div>
            <Link to="/admissions" className="subtle-link">View all <ArrowUpRight size={15} /></Link>
          </div>
          {loading ? (
            <p className="empty-text">Loading admissions...</p>
          ) : recentAdmissions.length ? (
            <div className="recent-list">
              {recentAdmissions.map((admission) => (
                <div className="recent-row" key={admission._id}>
                  <span className="recent-icon"><Clock3 size={17} /></span>
                  <div className="recent-person">
                    <strong>{admission.patient?.name || "Patient record"}</strong>
                    <span>{admission.department} · Room {admission.roomNumber}</span>
                  </div>
                  <span className={`status-pill ${admission.status === "Admitted" ? "is-active" : "is-done"}`}>
                    {admission.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-text">No admissions recorded yet.</p>
          )}
        </section>
      </div>
    </section>
  );
}

export default Dashboard;
