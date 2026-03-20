const Booking = require("../models/Booking");
const AdminLog = require("../models/AdminLog");
const { calculatePrice } = require("../utils/pricing");
const { generateQRCode } = require("../utils/qrcode");

// POST /api/bookings/create
const createBooking = async (req, res) => {
  try {
    const { luggageDetails, storageLocation, startDate, endDate, agreementSigned } = req.body;

    if (!agreementSigned)
      return res.status(400).json({ success: false, message: "Agreement must be signed" });

    const { price, days, breakdown } = calculatePrice(
      luggageDetails.type,
      luggageDetails.weight,
      startDate,
      endDate
    );

    const booking = await Booking.create({
      userId: req.user._id,
      luggageDetails,
      storageLocation,
      startDate,
      endDate,
      price,
      agreementSigned,
      status: "pending",
      paymentStatus: "pending",
    });

    // Generate QR code
    const { qrCode, qrCodeData } = await generateQRCode(booking._id.toString());
    booking.qrCode = qrCode;
    booking.qrCodeData = qrCodeData;
    await booking.save();

    // Award reward points (1 point per ₹10)
    const User = require("../models/User");
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { rewardPoints: Math.floor(price / 10) },
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
      priceBreakdown: breakdown,
      days,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/user/:id
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/all (admin)
const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const bookings = await Booking.find(filter)
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Booking.countDocuments(filter);
    res.json({ success: true, bookings, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/bookings/update/:id
const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    // Users can only extend their own bookings
    if (req.user.role !== "admin" && booking.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized" });

    // Handle extension
    if (req.body.endDate && req.user.role === "user") {
      const newEnd = new Date(req.body.endDate);
      if (newEnd <= booking.endDate)
        return res.status(400).json({ success: false, message: "New end date must be after current end date" });

      const { price } = calculatePrice(
        booking.luggageDetails.type,
        booking.luggageDetails.weight,
        booking.endDate,
        newEnd
      );
      booking.price += price;
      booking.endDate = newEnd;
      booking.paymentStatus = "pending";
      await booking.save();
      return res.json({ success: true, message: "Booking extended", booking });
    }

    const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // Log admin action
    if (req.user.role === "admin") {
      await AdminLog.create({
        action: `Updated booking status to ${req.body.status || "modified"}`,
        adminId: req.user._id,
        bookingId: booking._id,
      });
    }

    res.json({ success: true, message: "Booking updated", booking: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/bookings/delete/:id
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    if (req.user.role !== "admin" && booking.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized" });

    if (booking.status === "stored")
      return res.status(400).json({ success: false, message: "Cannot cancel a booking with stored luggage" });

    await booking.deleteOne();
    res.json({ success: true, message: "Booking deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/qr/:data (admin scan)
const getBookingByQR = async (req, res) => {
  try {
    const { bookingId } = JSON.parse(decodeURIComponent(req.params.data));
    const booking = await Booking.findById(bookingId).populate("userId", "name email phone");
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createBooking, getUserBookings, getAllBookings, updateBooking, deleteBooking, getBookingByQR };
