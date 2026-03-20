import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserBookings, updateBooking, createOrder, verifyPayment } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/common/Navbar";
import StatusBadge from "../components/common/StatusBadge";
import toast from "react-hot-toast";
import { FiCalendar, FiMapPin, FiPackage, FiArrowLeft, FiRefreshCw, FiCreditCard } from "react-icons/fi";

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [extending, setExtending] = useState(false);
  const [newEndDate, setNewEndDate] = useState("");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    getUserBookings(user._id)
      .then((res) => {
        const found = res.data.bookings.find((b) => b._id === id);
        if (!found) { toast.error("Booking not found"); navigate("/dashboard"); return; }
        setBooking(found);
      })
      .catch(() => toast.error("Failed to load booking"))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleExtend = async () => {
    if (!newEndDate) { toast.error("Select a new end date"); return; }
    try {
      const res = await updateBooking(id, { endDate: newEndDate });
      setBooking(res.data.booking);
      setExtending(false);
      toast.success("Booking extended!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Extension failed");
    }
  };

  const handlePayment = async () => {
    setPaying(true);
    try {
      const orderRes = await createOrder({ bookingId: id });
      const { order, key, amount } = orderRes.data;

      const options = {
        key,
        amount: amount * 100,
        currency: "INR",
        name: "EZStorage",
        description: "Luggage Storage Payment",
        order_id: order.id,
        handler: async (response) => {
          try {
            await verifyPayment({ ...response, bookingId: id });
            toast.success("Payment successful! 🎉");
            setBooking((b) => ({ ...b, paymentStatus: "paid", status: "confirmed" }));
          } catch { toast.error("Payment verification failed"); }
        },
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: "#4f6ef7" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment initiation failed");
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 40, height: 40, border: "3px solid #e5eaff", borderTopColor: "#4f6ef7", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /></div>;
  if (!booking) return null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "90px 24px 60px" }}>
        <button onClick={() => navigate("/dashboard")} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", color: "#6b7280", fontSize: 14, marginBottom: 28, padding: 0 }}>
          <FiArrowLeft size={16} /> Back to Dashboard
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1a1a2e" }}>Booking Details</h1>
          <StatusBadge status={booking.status} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Main details */}
          <div className="card" style={{ padding: 28, gridColumn: "1 / -1" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "#374151" }}>Luggage Details</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 20 }}>
              {[
                ["Type", booking.luggageDetails?.type, "🧳"],
                ["Weight", `${booking.luggageDetails?.weight} kg`, "⚖️"],
                ["Quantity", booking.luggageDetails?.quantity, "📦"],
                ["Location", booking.storageLocation, "📍"],
                ["Start", new Date(booking.startDate).toLocaleDateString(), "📅"],
                ["End", new Date(booking.endDate).toLocaleDateString(), "📅"],
              ].map(([label, val, emoji]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{emoji} {val}</div>
                </div>
              ))}
            </div>

            {booking.luggageDetails?.description && (
              <div style={{ marginTop: 20, padding: "12px 16px", background: "#f8faff", borderRadius: 10, fontSize: 13, color: "#374151" }}>
                <strong>Note:</strong> {booking.luggageDetails.description}
              </div>
            )}

            {/* Images */}
            {booking.luggageDetails?.images?.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 10 }}>PHOTOS</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {booking.luggageDetails.images.map((url, i) => (
                    <img key={i} src={url} alt={`luggage ${i + 1}`} style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 10, border: "2px solid #e5eaff" }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* QR Code */}
          {booking.qrCode && (
            <div className="card" style={{ padding: 28, textAlign: "center" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#374151" }}>Your QR Code</h3>
              <img src={booking.qrCode} alt="QR Code" style={{ width: 160, height: 160, borderRadius: 12, border: "2px solid #e5eaff" }} />
              <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 10 }}>Show to staff for retrieval</p>
            </div>
          )}

          {/* Payment */}
          <div className="card" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#374151" }}>Payment</h3>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#1a1a2e", marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>₹{booking.price}</div>
            <StatusBadge status={booking.paymentStatus === "paid" ? "paid" : "pending"} />
            {booking.paymentStatus !== "paid" && (
              <button className="btn-primary" onClick={handlePayment} disabled={paying}
                style={{ marginTop: 20, width: "100%", justifyContent: "center" }}>
                <FiCreditCard size={15} /> {paying ? "Processing..." : "Pay Now"}
              </button>
            )}
          </div>
        </div>

        {/* Extend booking */}
        {["confirmed", "stored"].includes(booking.status) && (
          <div className="card" style={{ padding: 28, marginTop: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: extending ? 20 : 0 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e", marginBottom: 4 }}>Extend Booking</h3>
                {!extending && <p style={{ fontSize: 13, color: "#6b7280" }}>Need more time? Extend your storage period.</p>}
              </div>
              {!extending && (
                <button className="btn-secondary" onClick={() => setExtending(true)} style={{ padding: "8px 20px", fontSize: 13 }}>
                  <FiRefreshCw size={13} /> Extend
                </button>
              )}
            </div>
            {extending && (
              <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>New End Date</label>
                  <input className="input-field" type="date" min={booking.endDate?.split("T")[0]}
                    value={newEndDate} onChange={(e) => setNewEndDate(e.target.value)} />
                </div>
                <button className="btn-primary" onClick={handleExtend}>Confirm Extension</button>
                <button className="btn-secondary" onClick={() => setExtending(false)}>Cancel</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
