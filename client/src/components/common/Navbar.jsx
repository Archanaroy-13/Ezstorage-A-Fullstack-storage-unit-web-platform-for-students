import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiPackage, FiMenu, FiX, FiUser, FiLogOut, FiGrid, FiPlusCircle } from "react-icons/fi";

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => { logoutUser(); navigate("/"); };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid #e5eaff" : "none",
      transition: "all 0.3s ease",
      padding: "0 24px",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg, #4f6ef7, #2d47c9)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FiPackage color="white" size={20} />
          </div>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20, color: "#1a1a2e" }}>
            EZ<span style={{ color: "#4f6ef7" }}>Storage</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }} className="hidden-mobile">
          {!user && (
            <>
              <NavLink to="/#features" label="Features" active={false} />
              <NavLink to="/#pricing" label="Pricing" active={false} />
            </>
          )}
          {user && user.role === "user" && (
            <>
              <NavLink to="/dashboard" label="Dashboard" active={isActive("/dashboard")} />
              <NavLink to="/book" label="Book Storage" active={isActive("/book")} />
            </>
          )}
          {user && user.role === "admin" && (
            <NavLink to="/admin" label="Admin Panel" active={isActive("/admin")} />
          )}
        </div>

        {/* Auth Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {!user ? (
            <>
              <Link to="/login"><button className="btn-secondary" style={{ padding: "8px 20px", fontSize: 14 }}>Login</button></Link>
              <Link to="/register"><button className="btn-primary" style={{ padding: "8px 20px", fontSize: 14 }}>Get Started</button></Link>
            </>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "#f0f4ff", borderRadius: 999 }}>
                <FiUser size={14} color="#4f6ef7" />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#2d47c9" }}>{user.name.split(" ")[0]}</span>
              </div>
              <button onClick={handleLogout} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280", display: "flex", alignItems: "center", gap: 4, fontSize: 13, padding: "6px 10px", borderRadius: 8, transition: "background 0.2s" }}
                onMouseOver={(e) => e.currentTarget.style.background = "#fee2e2"}
                onMouseOut={(e) => e.currentTarget.style.background = "none"}>
                <FiLogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const NavLink = ({ to, label, active }) => (
  <Link to={to} style={{
    textDecoration: "none", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 500,
    color: active ? "#4f6ef7" : "#4b5563", background: active ? "#f0f4ff" : "transparent", transition: "all 0.2s"
  }}>{label}</Link>
);
