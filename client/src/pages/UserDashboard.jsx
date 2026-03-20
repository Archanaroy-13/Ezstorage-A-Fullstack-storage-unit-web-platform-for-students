import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUserBookings, deleteBooking } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/common/Navbar";
import StatusBadge from "../components/common/StatusBadge";
import toast from "react-hot-toast";
import { FiPackage, FiPlusCircle, FiCalendar, FiMapPin, FiTrash2, FiEye, FiStar, FiClock } from "react-icons/fi";

export default function UserDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      getUserBookings(user._id)
        .then((res) => setBookings(res.data.bookings))
        .catch(() => toast.error("Failed to load bookings"))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await deleteBooking(id);
      setBookings((b) => b.filter((bk) => bk._id !== id));
      toast.success("Booking cancelled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not cancel booking");
    }
  };

  const activeCount = bookings.filter((b) => ["confirmed", "stored"].includes(b.status)).length;
  const totalSpent = bookings.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.price, 0);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "90px 24px 60px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 30, fontWeight: 800, color: "#1a1a2e", marginBottom: 4 }}>
              Hey, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p style={{ color: "#6b7280" }}>Manage your luggage storage bookings</p>
          </div>
          <Link to="/book">
            <button className="btn-primary">
              <FiPlusCircle size={16} /> New Booking
            </button>
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 20, marginBottom: 36 }}>
          {[
            { label: "Total Bookings", value: bookings.length, icon: FiPackage, color: "#4f6ef7", bg: "#f0f4ff" },
            { label: "Active Storage", value: activeCount, icon: FiClock, color: "#10b981", bg: "#d1fae5" },
            { label: "Total Spent", value: `₹${totalSpent}`, icon: FiCalendar, color: "#f59e0b", bg: "#fef3c7" },
            { label: "Reward Points", value: user?.rewardPoints || 0, icon: FiStar, color: "#8b5cf6", bg: "#ede9fe" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card" style={{ padding: "24px 20px" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <Icon size={20} color={color} />
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#1a1a2e", fontFamily: "'Space Grotesk', sans-serif" }}>{value}</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4, fontWeight: 500 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Bookings list */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "24px 28px", borderBottom: "1px solid #e5eaff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1a1a2e" }}>My Bookings</h2>
            <span style={{ fontSize: 12, color: "#6b7280", background: "#f3f4f6", padding: "4px 10px", borderRadius: 999 }}>{bookings.length} total</span>
          </div>

          {loading ? (
            <div style={{ padding: 60, textAlign: "center" }}>
              <div style={{ width: 36, height: 36, border: "3px solid #e5eaff", borderTopColor: "#4f6ef7", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
              <p style={{ color: "#6b7280" }}>Loading your bookings...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div style={{ padding: 80, textAlign: "center" }}>
              <FiPackage size={48} color="#d1d5db" style={{ marginBottom: 16 }} />
              <h3 style={{ color: "#374151", marginBottom: 8 }}>No bookings yet</h3>
              <p style={{ color: "#6b7280", marginBottom: 24, fontSize: 14 }}>Create your first storage booking to get started.</p>
              <Link to="/book"><button className="btn-primary">Book Storage</button></Link>
            </div>
          ) : (
            <div>
              {bookings.map((booking, i) => (
                <div key={booking._id} style={{
                  padding: "20px 28px", borderBottom: i < bookings.length - 1 ? "1px solid #e5eaff" : "none",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  transition: "background 0.15s", flexWrap: "wrap", gap: 12,
                }}
                  onMouseOver={(e) => e.currentTarget.style.background = "#f8faff"}
                  onMouseOut={(e) => e.currentTarget.style.background = "transparent"}>
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg, #f0f4ff, #e0eaff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                      {booking.luggageDetails?.type === "small" ? "🎒" : booking.luggageDetails?.type === "medium" ? "🧳" : "📦"}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#1a1a2e", fontSize: 15, textTransform: "capitalize", marginBottom: 4 }}>
                        {booking.luggageDetails?.type} bag • {booking.luggageDetails?.quantity} item(s)
                      </div>
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 12, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}>
                          <FiMapPin size={11} /> {booking.storageLocation}
                        </span>
                        <span style={{ fontSize: 12, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}>
                          <FiCalendar size={11} /> {new Date(booking.startDate).toLocaleDateString()} – {new Date(booking.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <StatusBadge status={booking.status} />
                    <span style={{ fontWeight: 700, color: "#1a1a2e", fontSize: 15 }}>₹{booking.price}</span>
                    <button onClick={() => navigate(`/booking/${booking._id}`)}
                      style={{ width: 34, height: 34, borderRadius: 8, background: "#f0f4ff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}
                      title="View details"
                      onMouseOver={(e) => e.currentTarget.style.background = "#dbeafe"}
                      onMouseOut={(e) => e.currentTarget.style.background = "#f0f4ff"}>
                      <FiEye size={15} color="#4f6ef7" />
                    </button>
                    {["pending", "confirmed"].includes(booking.status) && (
                      <button onClick={() => handleDelete(booking._id)}
                        style={{ width: 34, height: 34, borderRadius: 8, background: "#fff5f5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}
                        title="Cancel booking"
                        onMouseOver={(e) => e.currentTarget.style.background = "#fee2e2"}
                        onMouseOut={(e) => e.currentTarget.style.background = "#fff5f5"}>
                        <FiTrash2 size={15} color="#ef4444" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
