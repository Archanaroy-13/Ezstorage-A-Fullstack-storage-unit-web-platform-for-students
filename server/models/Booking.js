const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    luggageDetails: {
      type: { type: String, enum: ["small", "medium", "large", "extra-large"], required: true },
      weight: { type: Number, required: true },
      quantity: { type: Number, required: true, default: 1 },
      description: { type: String },
      images: [{ type: String }],
    },
    storageLocation: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "stored", "retrieved", "cancelled"],
      default: "pending",
    },
    price: { type: Number, required: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "refunded"], default: "pending" },
    qrCode: { type: String },
    qrCodeData: { type: String },
    agreementSigned: { type: Boolean, default: false },
    reminderSent: { type: Boolean, default: false },
    notes: { type: String },
    assignedSlot: { type: String },
  },
  { timestamps: true }
);

// Virtual for duration in days
bookingSchema.virtual("durationDays").get(function () {
  return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model("Booking", bookingSchema);
