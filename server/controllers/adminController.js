const Booking = require("../models/Booking");
const User = require("../models/User");
const Payment = require("../models/Payment");
const AdminLog = require("../models/AdminLog");

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [totalBookings, activeBookings, totalUsers, payments] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ["confirmed", "stored"] } }),
      User.countDocuments({ role: "user" }),
      Payment.find({ status: "paid" }),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    const pendingBookings = await Booking.countDocuments({ status: "pending" });
    const retrievedBookings = await Booking.countDocuments({ status: "retrieved" });

    const recentBookings = await Booking.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: { totalBookings, activeBookings, totalUsers, totalRevenue, pendingBookings, retrievedBookings },
      recentBookings,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  try {
    // Bookings per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const bookingsByMonth = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
          count: { $sum: 1 },
          revenue: { $sum: "$price" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Luggage type distribution
    const luggageTypeStats = await Booking.aggregate([
      { $group: { _id: "$luggageDetails.type", count: { $sum: 1 } } },
    ]);

    // Status distribution
    const statusStats = await Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Top storage locations
    const locationStats = await Booking.aggregate([
      { $group: { _id: "$storageLocation", count: { $sum: 1 }, revenue: { $sum: "$price" } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      success: true,
      analytics: { bookingsByMonth, luggageTypeStats, statusStats, locationStats },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" }).sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.isActive = !user.isActive;
    await user.save();

    await AdminLog.create({
      action: `${user.isActive ? "Activated" : "Deactivated"} user ${user.email}`,
      adminId: req.user._id,
      userId: user._id,
    });

    res.json({ success: true, message: `User ${user.isActive ? "activated" : "deactivated"}`, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboard, getAnalytics, getUsers, toggleUserStatus };
