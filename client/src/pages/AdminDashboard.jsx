import React, { useEffect, useState } from "react";
import { getDashboard, getAnalytics, getAllBookings, updateBooking, getUsers } from "../services/api";
import Navbar from "../components/common/Navbar";
import StatusBadge from "../components/common/StatusBadge";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { FiPackage, FiUsers, FiDollarSign, FiActivity, FiRefreshCw } from "react-icons/fi";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PIE_COLORS = ["#4f6ef7", "#ff7120", "#10b981", "#f59e0b", "#8b5cf6"];
const TABS = ["Overview", "Bookings", "Users"];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Overview");

  useEffect(() => {
    Promise.all([getDashboard(), getAnalytics(), getAllBookings(), getUsers()])
      .then(([dash, anal, bks, usrs]) => {
        setStats(dash.data.stats);
        setAnalytics(anal.data.analytics);
        setBookings(bks.data.bookings);
        setUsers(usrs.data.users);
      })
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBooking(bookingId, { status: newStatus });
      setBookings((bks) => bks.map((b) => b._id === bookingId ? { ...b, status: newStatus } : b));
      toast.success(`Status updated to ${newStatus}`);
    } catch { toast.error("Failed to update status"); }
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 44, height: 44, border: "3px solid #e5eaff", borderTopColor: "#4f6ef7", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "#6b7280" }}>Loading admin dashboard...</p>
      </div>
    </div>
  );

  const revenueData = analytics?.bookingsByMonth?.map((m) => ({
    name: MONTHS[(m._id.month - 1)],
    bookings: m.count,
    revenue: m.revenue,
  })) || [];

  const pieData = analytics?.luggageTypeStats?.map((s) => ({ name: s._id, value: s.count })) || [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "90px 24px 60px" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: "#1a1a2e", marginBottom: 4 }}>Admin Dashboard</h1>
          <p style={{ color: "#6b7280" }}>Manage bookings, users, and track analytics</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, background: "#f0f4ff", padding: 4, borderRadius: 12, width: "fit-content" }}>
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "8px 20px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: tab === t ? "white" : "transparent",
              color: tab === t ? "#2d47c9" : "#6b7280",
              boxShadow: tab === t ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s",
            }}>{t}</button>
          ))}
        </div>

        {tab === "Overview" && (
          <>
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 32 }}>
              {[
                { label: "Total Bookings", value: stats?.totalBookings, icon: FiPackage, color: "#4f6ef7", bg: "#f0f4ff" },
                { label: "Active Storage", value: stats?.activeBookings, icon: FiActivity, color: "#10b981", bg: "#d1fae5" },
                { label: "Total Revenue", value: `₹${stats?.totalRevenue?.toLocaleString()}`, icon: FiDollarSign, color: "#f59e0b", bg: "#fef3c7" },
                { label: "Total Users", value: stats?.totalUsers, icon: FiUsers, color: "#8b5cf6", bg: "#ede9fe" },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="card" style={{ padding: "24px 20px" }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#1a1a2e", fontFamily: "'Space Grotesk', sans-serif" }}>{value ?? "—"}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4, fontWeight: 500 }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 32 }}>
              <div className="card" style={{ padding: 28 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 24, color: "#1a1a2e" }}>Revenue & Bookings (6 months)</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={revenueData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                    <YAxis axisLine={false} tickLine={false} fontSize={12} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e5eaff", fontSize: 13 }} />
                    <Bar dataKey="revenue" fill="#4f6ef7" radius={[6,6,0,0]} name="Revenue (₹)" />
                    <Bar dataKey="bookings" fill="#dbeafe" radius={[6,6,0,0]} name="Bookings" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 24, color: "#1a1a2e" }}>Luggage Types</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {tab === "Bookings" && (
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "20px 28px", borderBottom: "1px solid #e5eaff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>All Bookings</h2>
              <span style={{ fontSize: 12, color: "#6b7280", background: "#f3f4f6", padding: "4px 10px", borderRadius: 999 }}>{bookings.length} total</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8faff" }}>
                    {["User", "Luggage", "Location", "Dates", "Price", "Status", "Actions"].map((h) => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr key={b._id} style={{ borderBottom: i < bookings.length - 1 ? "1px solid #e5eaff" : "none" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "#1a1a2e" }}>{b.userId?.name}</div>
                        <div style={{ fontSize: 11, color: "#6b7280" }}>{b.userId?.email}</div>
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "#374151", textTransform: "capitalize" }}>{b.luggageDetails?.type} • {b.luggageDetails?.weight}kg</td>
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "#6b7280" }}>{b.storageLocation}</td>
                      <td style={{ padding: "14px 16px", fontSize: 11, color: "#6b7280" }}>
                        {new Date(b.startDate).toLocaleDateString()}<br />{new Date(b.endDate).toLocaleDateString()}
                      </td>
                      <td style={{ padding: "14px 16px", fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>₹{b.price}</td>
                      <td style={{ padding: "14px 16px" }}><StatusBadge status={b.status} /></td>
                      <td style={{ padding: "14px 16px" }}>
                        <select onChange={(e) => handleStatusChange(b._id, e.target.value)} value={b.status}
                          style={{ fontSize: 12, padding: "6px 10px", borderRadius: 8, border: "1px solid #e5eaff", background: "white", cursor: "pointer", color: "#374151" }}>
                          {["pending","confirmed","stored","retrieved","cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "Users" && (
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "20px 28px", borderBottom: "1px solid #e5eaff" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Registered Users</h2>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8faff" }}>
                    {["Name", "Email", "Phone", "Points", "Joined", "Status"].map((h) => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u._id} style={{ borderBottom: i < users.length - 1 ? "1px solid #e5eaff" : "none" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #4f6ef7, #2d47c9)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 13 }}>
                            {u.name[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "#6b7280" }}>{u.email}</td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "#6b7280" }}>{u.phone || "—"}</td>
                      <td style={{ padding: "14px 16px", fontWeight: 600, color: "#8b5cf6" }}>⭐ {u.rewardPoints}</td>
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "#6b7280" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: u.isActive ? "#d1fae5" : "#fee2e2", color: u.isActive ? "#065f46" : "#991b1b" }}>
                          {u.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
