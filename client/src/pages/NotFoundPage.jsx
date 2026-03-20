import React from "react";
import { Link } from "react-router-dom";
import { FiPackage, FiArrowLeft } from "react-icons/fi";

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg)", textAlign: "center", padding: 24 }}>
      <div style={{ fontSize: 80, marginBottom: 16, animation: "float 3s ease-in-out infinite" }}>📦</div>
      <h1 style={{ fontSize: 72, fontWeight: 900, color: "#e5eaff", marginBottom: 0, lineHeight: 1, fontFamily: "'Space Grotesk', sans-serif" }}>404</h1>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: "#1a1a2e", marginBottom: 12, marginTop: 8 }}>Page Not Found</h2>
      <p style={{ color: "#6b7280", marginBottom: 36, maxWidth: 400, lineHeight: 1.6 }}>
        Looks like this page got lost in storage. Let's get you back on track.
      </p>
      <Link to="/">
        <button className="btn-primary">
          <FiArrowLeft /> Back to Home
        </button>
      </Link>
    </div>
  );
}
