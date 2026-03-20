import React from "react";

const STATUS_CONFIG = {
  pending:   { label: "Pending",   bg: "#fef3c7", color: "#92400e", dot: "#f59e0b" },
  confirmed: { label: "Confirmed", bg: "#d1fae5", color: "#065f46", dot: "#10b981" },
  stored:    { label: "Stored",    bg: "#dbeafe", color: "#1e40af", dot: "#3b82f6" },
  retrieved: { label: "Retrieved", bg: "#f3f4f6", color: "#374151", dot: "#9ca3af" },
  cancelled: { label: "Cancelled", bg: "#fee2e2", color: "#991b1b", dot: "#ef4444" },
  paid:      { label: "Paid",      bg: "#d1fae5", color: "#065f46", dot: "#10b981" },
  unpaid:    { label: "Unpaid",    bg: "#fef3c7", color: "#92400e", dot: "#f59e0b" },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "4px 12px", borderRadius: 999,
      background: config.bg, color: config.color,
      fontSize: 12, fontWeight: 600,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: config.dot, display: "inline-block" }} />
      {config.label}
    </span>
  );
}
