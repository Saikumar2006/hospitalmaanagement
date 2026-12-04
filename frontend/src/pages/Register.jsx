
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Hospital, User, Mail, Lock } from "lucide-react";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await API.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-icon">
          <Hospital size={32} />
        </div>

        <h1>Create Account</h1>
        <p>Register for Hospital Management System</p>

        {error && <div className="error-message">{error}</div>}

        <label>Full Name</label>
        <div className="auth-input">
          <User size={18} />
          <input
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <label>Email Address</label>
        <div className="auth-input">
          <Mail size={18} />
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <label>Password</label>
        <div className="auth-input">
          <Lock size={18} />
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            autoComplete="new-password"
            required
          />
        </div>

        <button className="auth-button" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;
