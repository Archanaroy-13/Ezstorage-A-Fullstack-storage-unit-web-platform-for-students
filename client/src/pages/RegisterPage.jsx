import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiPackage, FiMail, FiLock, FiUser, FiPhone, FiArrowRight } from "react-icons/fi";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      const res = await register(form);
      loginUser(res.data.token, res.data.user);
      toast.success("Account created! Welcome to EZStorage 🎉");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Left decorative */}
      <div style={{ flex: 1, background: "linear-gradient(135deg, #1a1a2e, #2d47c9)", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 60, position: "relative", overflow: "hidden" }} className="hide-on-mobile">
        <div style={{ position: "absolute", top: "10%", right: "20%", width: 180, height: 180, background: "rgba(255,113,32,0.2)", borderRadius: "50%", filter: "blur(50px)" }} />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "white" }}>
          <FiPackage size={48} style={{ marginBottom: 24 }} />
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Join EZStorage</h2>
          {[["📦", "Book in 2 minutes"], ["🔳", "QR code tracking"], ["⭐", "Earn reward points"], ["📸", "Photo documentation"]].map(([emoji, text]) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, textAlign: "left" }}>
              <span style={{ fontSize: 20 }}>{emoji}</span>
              <span style={{ color: "#cbd5e1", fontSize: 14 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, marginBottom: 36 }}>
            <FiPackage color="#4f6ef7" size={22} />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: "#1a1a2e" }}>EZStorage</span>
          </Link>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1a1a2e", marginBottom: 6 }}>Create your account</h1>
          <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 32 }}>Start storing smarter today</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <InputRow icon={FiUser} label="Full Name" type="text" placeholder="Alex Johnson" value={form.name} onChange={(v) => update("name", v)} />
            <InputRow icon={FiMail} label="Email" type="email" placeholder="you@university.edu" value={form.email} onChange={(v) => update("email", v)} />
            <InputRow icon={FiPhone} label="Phone (optional)" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(v) => update("phone", v)} required={false} />
            <InputRow icon={FiLock} label="Password" type="password" placeholder="At least 6 characters" value={form.password} onChange={(v) => update("password", v)} />

            <div style={{ padding: "12px 16px", background: "#f0f4ff", borderRadius: 10, fontSize: 13, color: "#4f6ef7", display: "flex", gap: 8, alignItems: "flex-start", marginTop: 4 }}>
              <span>✓</span>
              <span>By creating an account, you agree to our Terms of Service and Privacy Policy.</span>
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: 16 }}>
              {loading
                ? <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} /> Creating account...</span>
                : <><span>Create Account</span><FiArrowRight /></>}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, color: "#6b7280", fontSize: 14 }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#4f6ef7", fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function InputRow({ icon: Icon, label, type, placeholder, value, onChange, required = true }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 7 }}>{label}</label>
      <div style={{ position: "relative" }}>
        <Icon size={16} color="#9ca3af" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
        <input className="input-field" type={type} placeholder={placeholder} style={{ paddingLeft: 42 }}
          value={value} onChange={(e) => onChange(e.target.value)} required={required} />
      </div>
    </div>
  );
}
