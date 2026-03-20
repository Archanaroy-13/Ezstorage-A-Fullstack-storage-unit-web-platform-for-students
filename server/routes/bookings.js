const express = require("express");
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBooking,
  deleteBooking,
  getBookingByQR,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middlewares/auth");

router.post("/create", protect, createBooking);
router.get("/user/:id", protect, getUserBookings);
router.get("/all", protect, adminOnly, getAllBookings);
router.put("/update/:id", protect, updateBooking);
router.delete("/delete/:id", protect, deleteBooking);
router.get("/qr/:data", protect, adminOnly, getBookingByQR);

module.exports = router;
