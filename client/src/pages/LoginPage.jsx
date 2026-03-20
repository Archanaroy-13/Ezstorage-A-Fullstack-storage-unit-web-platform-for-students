import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiPackage, FiMail, FiLock, FiArrowRight } from "react-icons/fi";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form);
      loginUser(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name.split(" ")[0]}!`);
      navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Left panel */}
      <div style={{
        flex: 1, background: "linear-gradient(135deg, #0f1a6e, #2d47c9)",
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
        padding: 60, position: "relative", overflow: "hidden",
      }} className="hide-on-mobile">
        <div style={{ position: "absolute", top: "15%", left: "20%", width: 200, height: 200, background: "rgba(255,113,32,0.15)", borderRadius: "50%", filter: "blur(50px)" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "15%", width: 160, height: 160, background: "rgba(107,140,255,0.2)", borderRadius: "50%", filter: "blur(40px)" }} />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <div style={{ width: 70, height: 70, borderRadius: 20, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px", backdropFilter: "blur(10px)" }}>
            <FiPackage color="white" size={34} />
          </div>
          <h2 style={{ color: "white", fontSize: 32, fontWeight: 800, marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>EZStorage</h2>
          <p style={{ color: "#94a3b8", fontSize: 16, lineHeight: 1.6, maxWidth: 280 }}>
            Your smart luggage companion — secure, trackable, and always ready when you need it.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ marginBottom: 40 }}>
            <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, marginBottom: 40 }}>
              <FiPackage color="#4f6ef7" size={22} />
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: "#1a1a2e" }}>EZStorage</span>
            </Link>
            <h1 style={{ fontSize: 30, fontWeight: 800, color: "#1a1a2e", marginBottom: 8 }}>Welcome back</h1>
            <p style={{ color: "#6b7280", fontSize: 15 }}>Sign in to manage your storage bookings</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Email</label>
              <div style={{ position: "relative" }}>
                <FiMail size={16} color="#9ca3af" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
                <input className="input-field" type="email" placeholder="you@university.edu" style={{ paddingLeft: 42 }}
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Password</label>
              <div style={{ position: "relative" }}>
                <FiLock size={16} color="#9ca3af" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
                <input className="input-field" type="password" placeholder="••••••••" style={{ paddingLeft: 42 }}
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: 16, marginTop: 4 }}>
              {loading ? <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} /> Signing in...</span>
                : <><span>Sign In</span> <FiArrowRight /></>}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 32, color: "#6b7280", fontSize: 14 }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "#4f6ef7", fontWeight: 600, textDecoration: "none" }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
