import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import { FiPackage, FiShield, FiCamera, FiMapPin, FiStar, FiArrowRight, FiCheck, FiSmartphone } from "react-icons/fi";

const FEATURES = [
  { icon: FiPackage, title: "Easy Booking", desc: "Book a storage slot in under 2 minutes. Choose dates, upload details, and you're set." },
  { icon: FiCamera,  title: "Photo Record", desc: "Upload photos of your luggage for a complete digital record before storage." },
  { icon: FiShield,  title: "QR Tracking",  desc: "Every booking gets a unique QR code for instant status tracking and retrieval." },
  { icon: FiMapPin,  title: "Multi-Location", desc: "Find storage locations near your campus or transit hubs on the map." },
  { icon: FiStar,    title: "Reward Points",  desc: "Earn points on every booking and redeem them for discounts on future storage." },
  { icon: FiSmartphone, title: "Real-Time Status", desc: "Get instant updates as your luggage status changes from stored to retrieved." },
];

const PLANS = [
  { name: "Day Pass", price: "₹20", period: "/day", desc: "Small bag", features: ["Up to 5kg", "1 item", "QR tracking", "Photo record"], accent: false },
  { name: "Student Plan", price: "₹35", period: "/day", desc: "Standard luggage", features: ["Up to 15kg", "Up to 3 items", "QR tracking", "Priority support", "Reward points"], accent: true, popular: true },
  { name: "Semester Pack", price: "₹55", period: "/day", desc: "Large storage", features: ["Up to 30kg", "Unlimited items", "RFID tracking", "Dedicated slot", "2x reward points", "Email reminders"], accent: false },
];

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />

      {/* Hero */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #0f1a6e 0%, #1a1a2e 50%, #2d47c9 100%)",
        position: "relative", overflow: "hidden", padding: "100px 24px 60px",
      }}>
        {/* Background orbs */}
        <div style={{ position: "absolute", top: "20%", left: "10%", width: 300, height: 300, background: "rgba(79,110,247,0.15)", borderRadius: "50%", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 250, height: 250, background: "rgba(255,113,32,0.12)", borderRadius: "50%", filter: "blur(60px)" }} />

        <div style={{ maxWidth: 800, textAlign: "center", position: "relative", zIndex: 1, animation: "fadeUp 0.7s ease forwards" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 18px", background: "rgba(79,110,247,0.2)", borderRadius: 999, marginBottom: 28, border: "1px solid rgba(79,110,247,0.3)" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4f6ef7", display: "inline-block", animation: "float 2s infinite" }} />
            <span style={{ color: "#a5b4fc", fontSize: 13, fontWeight: 500 }}>Luggage Storage for Students</span>
          </div>

          <h1 style={{ fontSize: "clamp(42px, 6vw, 72px)", fontWeight: 800, color: "white", lineHeight: 1.1, marginBottom: 24, fontFamily: "'Space Grotesk', sans-serif" }}>
            Store Your Bags,<br />
            <span style={{ background: "linear-gradient(135deg, #6b8cff, #ff7120)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Free Your Journey
            </span>
          </h1>

          <p style={{ fontSize: 18, color: "#94a3b8", lineHeight: 1.7, marginBottom: 40, maxWidth: 560, margin: "0 auto 40px" }}>
            EZStorage makes it effortless to store, track, and retrieve your luggage — purpose-built for students on the move.
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/register">
              <button style={{
                background: "linear-gradient(135deg, #4f6ef7, #ff7120)", color: "white", border: "none",
                borderRadius: 14, padding: "16px 36px", fontSize: 16, fontWeight: 700, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s",
                boxShadow: "0 8px 32px rgba(79,110,247,0.4)",
              }}
                onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                Get Started Free <FiArrowRight />
              </button>
            </Link>
            <Link to="/login">
              <button style={{
                background: "transparent", color: "white", border: "2px solid rgba(255,255,255,0.3)",
                borderRadius: 14, padding: "14px 32px", fontSize: 16, fontWeight: 600, cursor: "pointer",
                transition: "all 0.2s", backdropFilter: "blur(10px)",
              }}
                onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.6)"; }}
                onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; }}>
                Sign In
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
            {[["2,400+", "Students Served"], ["98%", "Satisfaction Rate"], ["15+", "Campus Locations"]].map(([val, label]) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "white", fontFamily: "'Space Grotesk', sans-serif" }}>{val}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: "100px 24px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontSize: 40, fontWeight: 800, color: "#1a1a2e", marginBottom: 16 }}>
            Everything You Need
          </h2>
          <p style={{ fontSize: 18, color: "#6b7280", maxWidth: 500, margin: "0 auto" }}>
            Built with students in mind — simple, secure, and stress-free.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card" style={{ padding: 32, transition: "transform 0.2s, box-shadow 0.2s", cursor: "default" }}
              onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 48px rgba(79,110,247,0.15)"; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "var(--shadow)"; }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg, #f0f4ff, #e0eaff)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={24} color="#4f6ef7" />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, color: "#1a1a2e" }}>{title}</h3>
              <p style={{ color: "#6b7280", lineHeight: 1.6, fontSize: 14 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" style={{ padding: "80px 24px", background: "#f0f4ff" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 16 }}>Simple Pricing</h2>
            <p style={{ color: "#6b7280", fontSize: 16 }}>No hidden fees. Pay only for the days you need.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, alignItems: "start" }}>
            {PLANS.map((plan) => (
              <div key={plan.name} style={{
                background: plan.accent ? "linear-gradient(135deg, #1a1a2e, #2d47c9)" : "white",
                borderRadius: 20, padding: 36, border: plan.accent ? "none" : "2px solid #e5eaff",
                position: "relative", transform: plan.popular ? "scale(1.04)" : "scale(1)",
                boxShadow: plan.popular ? "0 20px 60px rgba(79,110,247,0.25)" : "none",
              }}>
                {plan.popular && (
                  <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(135deg, #4f6ef7, #ff7120)", color: "white", fontSize: 11, fontWeight: 700, padding: "4px 16px", borderRadius: 999 }}>
                    MOST POPULAR
                  </div>
                )}
                <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 600, color: plan.accent ? "#a5b4fc" : "#6b7280", textTransform: "uppercase", letterSpacing: 1 }}>{plan.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 6 }}>
                  <span style={{ fontSize: 42, fontWeight: 800, color: plan.accent ? "white" : "#1a1a2e", fontFamily: "'Space Grotesk', sans-serif" }}>{plan.price}</span>
                  <span style={{ fontSize: 14, color: plan.accent ? "#94a3b8" : "#6b7280" }}>{plan.period}</span>
                </div>
                <div style={{ fontSize: 13, color: plan.accent ? "#94a3b8" : "#6b7280", marginBottom: 28 }}>{plan.desc}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 32 }}>
                  {plan.features.map((f) => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 20, height: 20, borderRadius: "50%", background: plan.accent ? "rgba(79,110,247,0.3)" : "#f0f4ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <FiCheck size={11} color={plan.accent ? "#a5b4fc" : "#4f6ef7"} />
                      </div>
                      <span style={{ fontSize: 14, color: plan.accent ? "#e2e8f0" : "#374151" }}>{f}</span>
                    </div>
                  ))}
                </div>
                <Link to="/register">
                  <button style={{
                    width: "100%", padding: "14px", borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: "pointer", border: "none",
                    background: plan.accent ? "linear-gradient(135deg, #4f6ef7, #ff7120)" : "transparent",
                    color: plan.accent ? "white" : "#4f6ef7",
                    border: plan.accent ? "none" : "2px solid #4f6ef7",
                    transition: "all 0.2s",
                  }}>
                    Get Started
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: "48px 24px", background: "#1a1a2e", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
          <FiPackage color="#4f6ef7" size={22} />
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: "white" }}>EZStorage</span>
        </div>
        <p style={{ color: "#6b7280", fontSize: 13 }}>© 2024 EZStorage. Built for students, by students.</p>
      </footer>
    </div>
  );
}
