import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { createBooking, uploadImages } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/common/Navbar";
import toast from "react-hot-toast";
import { FiUpload, FiX, FiPackage, FiCalendar, FiMapPin, FiInfo, FiCheckCircle } from "react-icons/fi";

const LUGGAGE_TYPES = [
  { value: "small", label: "Small", desc: "Backpack / hand bag", icon: "🎒", rate: 20 },
  { value: "medium", label: "Medium", desc: "Trolley / suitcase", icon: "🧳", rate: 35 },
  { value: "large", label: "Large", desc: "Large suitcase", icon: "📦", rate: 55 },
  { value: "extra-large", label: "Extra Large", desc: "Multiple items", icon: "🗃️", rate: 80 },
];

const LOCATIONS = ["Central Library", "Main Gate", "Hostel Block A", "Bus Terminal", "Railway Station", "Airport Hub"];

const calcPrice = (type, weight, start, end) => {
  if (!type || !weight || !start || !end) return 0;
  const baseRate = LUGGAGE_TYPES.find((t) => t.value === type)?.rate || 35;
  const days = Math.max(1, Math.ceil((new Date(end) - new Date(start)) / 86400000));
  const wf = weight < 5 ? 1 : weight <= 15 ? 1.2 : weight <= 30 ? 1.5 : 2;
  return Math.round(baseRate * days * wf);
};

const STEPS = ["Luggage Details", "Schedule & Location", "Review & Confirm"];

export default function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadedUrls, setUploadedUrls] = useState([]);
  const [agreed, setAgreed] = useState(false);

  const [form, setForm] = useState({
    luggageType: "", weight: "", quantity: 1, description: "",
    storageLocation: "", startDate: "", endDate: "",
  });

  const today = new Date().toISOString().split("T")[0];
  const price = calcPrice(form.luggageType, parseFloat(form.weight), form.startDate, form.endDate);
  const days = form.startDate && form.endDate ? Math.max(1, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000)) : 0;

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImageFiles(files);
    const previews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const removeImage = (i) => {
    setImageFiles((f) => f.filter((_, idx) => idx !== i));
    setImagePreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const handleUploadImages = async () => {
    if (!imageFiles.length) return [];
    setUploadingImages(true);
    try {
      const fd = new FormData();
      imageFiles.forEach((f) => fd.append("images", f));
      const res = await uploadImages(fd);
      setUploadedUrls(res.data.urls);
      toast.success("Images uploaded!");
      return res.data.urls;
    } catch {
      toast.error("Image upload failed");
      return [];
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async () => {
    if (!agreed) { toast.error("Please agree to the storage agreement"); return; }
    setLoading(true);
    try {
      let imgUrls = uploadedUrls;
      if (imageFiles.length && !uploadedUrls.length) imgUrls = await handleUploadImages();

      const payload = {
        luggageDetails: {
          type: form.luggageType, weight: parseFloat(form.weight),
          quantity: parseInt(form.quantity), description: form.description, images: imgUrls,
        },
        storageLocation: form.storageLocation,
        startDate: form.startDate, endDate: form.endDate, agreementSigned: agreed,
      };

      const res = await createBooking(payload);
      toast.success("Booking created successfully! 🎉");
      navigate(`/booking/${res.data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.luggageType && form.weight && form.quantity;
    if (step === 1) return form.storageLocation && form.startDate && form.endDate && form.endDate > form.startDate;
    return true;
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "100px 24px 60px" }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: "#1a1a2e", marginBottom: 6 }}>Book Storage</h1>
          <p style={{ color: "#6b7280" }}>Fill in the details to reserve your storage slot</p>
        </div>

        {/* Progress */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 40 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  background: i < step ? "#10b981" : i === step ? "#4f6ef7" : "#e5eaff",
                  color: i <= step ? "white" : "#6b7280", fontWeight: 700, fontSize: 14, transition: "all 0.3s",
                }}>
                  {i < step ? <FiCheckCircle size={18} /> : i + 1}
                </div>
                <span style={{ fontSize: 11, marginTop: 6, color: i === step ? "#4f6ef7" : "#9ca3af", fontWeight: i === step ? 600 : 400, textAlign: "center" }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ height: 2, flex: 1, background: i < step ? "#10b981" : "#e5eaff", margin: "0 8px", marginBottom: 20, transition: "background 0.3s" }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <div className="card" style={{ padding: 36 }}>
          {/* Step 1: Luggage Details */}
          {step === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Luggage Details</h2>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 12 }}>Luggage Type</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {LUGGAGE_TYPES.map((t) => (
                    <button key={t.value} type="button" onClick={() => setForm({ ...form, luggageType: t.value })}
                      style={{
                        padding: "16px", borderRadius: 12, border: `2px solid ${form.luggageType === t.value ? "#4f6ef7" : "#e5eaff"}`,
                        background: form.luggageType === t.value ? "#f0f4ff" : "white", cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                      }}>
                      <div style={{ fontSize: 24, marginBottom: 4 }}>{t.icon}</div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>{t.label}</div>
                      <div style={{ fontSize: 11, color: "#6b7280" }}>{t.desc}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#4f6ef7", marginTop: 4 }}>₹{t.rate}/day</div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Weight (kg)</label>
                  <input className="input-field" type="number" min="0.1" max="100" step="0.1" placeholder="e.g. 8.5"
                    value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Quantity</label>
                  <input className="input-field" type="number" min="1" max="10"
                    value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Description (optional)</label>
                <textarea className="input-field" rows={3} placeholder="e.g. Blue trolley bag with yellow sticker"
                  style={{ resize: "none" }} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              {/* Image upload */}
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Luggage Photos (optional)</label>
                <div onClick={() => fileRef.current.click()} style={{
                  border: "2px dashed #d1d5db", borderRadius: 12, padding: "28px", textAlign: "center",
                  cursor: "pointer", transition: "border-color 0.2s, background 0.2s",
                }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = "#4f6ef7"; e.currentTarget.style.background = "#f8faff"; }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.background = "white"; }}>
                  <FiUpload size={28} color="#9ca3af" style={{ marginBottom: 8 }} />
                  <div style={{ fontSize: 14, color: "#6b7280" }}>Click to upload photos (max 5)</div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>JPG, PNG, WEBP up to 5MB each</div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleImageChange} />
                {imagePreviews.length > 0 && (
                  <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                    {imagePreviews.map((src, i) => (
                      <div key={i} style={{ position: "relative" }}>
                        <img src={src} alt="" style={{ width: 70, height: 70, objectFit: "cover", borderRadius: 8, border: "2px solid #e5eaff" }} />
                        <button type="button" onClick={() => removeImage(i)}
                          style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: "#ef4444", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FiX size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Schedule & Location */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Schedule & Location</h2>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 12 }}>
                  <FiMapPin size={14} style={{ marginRight: 6 }} />Storage Location
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {LOCATIONS.map((loc) => (
                    <button key={loc} type="button" onClick={() => setForm({ ...form, storageLocation: loc })}
                      style={{
                        padding: "12px 16px", borderRadius: 10, border: `2px solid ${form.storageLocation === loc ? "#4f6ef7" : "#e5eaff"}`,
                        background: form.storageLocation === loc ? "#f0f4ff" : "white", cursor: "pointer",
                        fontSize: 13, fontWeight: 500, color: form.storageLocation === loc ? "#2d47c9" : "#374151",
                        transition: "all 0.2s", textAlign: "left",
                      }}>
                      📍 {loc}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
                    <FiCalendar size={13} style={{ marginRight: 4 }} />Start Date
                  </label>
                  <input className="input-field" type="date" min={today}
                    value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
                    <FiCalendar size={13} style={{ marginRight: 4 }} />End Date
                  </label>
                  <input className="input-field" type="date" min={form.startDate || today}
                    value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </div>
              </div>

              {days > 0 && (
                <div style={{ padding: "16px 20px", background: "#f0f4ff", borderRadius: 12, display: "flex", alignItems: "center", gap: 12 }}>
                  <FiInfo color="#4f6ef7" size={18} />
                  <span style={{ fontSize: 14, color: "#2d47c9" }}>{days} day{days > 1 ? "s" : ""} selected</span>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Review & Confirm</h2>

              <div style={{ background: "#f8faff", borderRadius: 14, padding: 24, border: "1px solid #e5eaff" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {[
                    ["Luggage Type", LUGGAGE_TYPES.find(t => t.value === form.luggageType)?.label],
                    ["Weight", `${form.weight} kg`],
                    ["Quantity", form.quantity],
                    ["Location", form.storageLocation],
                    ["Start Date", new Date(form.startDate).toLocaleDateString()],
                    ["End Date", new Date(form.endDate).toLocaleDateString()],
                    ["Duration", `${days} day${days > 1 ? "s" : ""}`],
                    ["Photos", `${imageFiles.length} uploaded`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price card */}
              <div style={{ background: "linear-gradient(135deg, #1a1a2e, #2d47c9)", borderRadius: 14, padding: 24, color: "white" }}>
                <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>Total Amount</div>
                <div style={{ fontSize: 44, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" }}>₹{price}</div>
                <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Payment due at booking confirmation</div>
              </div>

              {/* Agreement */}
              <div style={{ padding: "16px", border: "2px solid #e5eaff", borderRadius: 12, background: agreed ? "#f0f4ff" : "white" }}>
                <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                    style={{ width: 18, height: 18, marginTop: 2, accentColor: "#4f6ef7" }} />
                  <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.6 }}>
                    I confirm that the luggage details are accurate. I agree to the <strong style={{ color: "#4f6ef7" }}>EZStorage Terms of Service</strong> and understand the storage policies. I accept responsibility for the contents declared.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32, paddingTop: 24, borderTop: "1px solid #e5eaff" }}>
            {step > 0
              ? <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary">← Back</button>
              : <div />}
            {step < STEPS.length - 1
              ? <button type="button" className="btn-primary" onClick={() => setStep(step + 1)} disabled={!canNext()}>
                  Next Step →
                </button>
              : <button type="button" className="btn-primary" onClick={handleSubmit} disabled={loading || !agreed}>
                  {loading ? "Creating Booking..." : uploadingImages ? "Uploading..." : "Confirm Booking 🎉"}
                </button>}
          </div>
        </div>
      </div>
    </div>
  );
}
