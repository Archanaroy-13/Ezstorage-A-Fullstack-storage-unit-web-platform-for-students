const Razorpay = require("razorpay");
const crypto = require("crypto");
const Payment = require("../models/Payment");
const Booking = require("../models/Booking");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payment/create-order
const createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    const options = {
      amount: booking.price * 100, // paise
      currency: "INR",
      receipt: `receipt_${bookingId}`,
      notes: { bookingId, userId: req.user._id.toString() },
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    await Payment.create({
      userId: req.user._id,
      bookingId,
      amount: booking.price,
      orderId: order.id,
      paymentGateway: "razorpay",
      status: "created",
    });

    res.json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
      amount: booking.price,
      booking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payment/verify
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature)
      return res.status(400).json({ success: false, message: "Payment verification failed" });

    // Update payment and booking
    await Payment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      { status: "paid", razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature }
    );

    await Booking.findByIdAndUpdate(bookingId, {
      paymentStatus: "paid",
      status: "confirmed",
    });

    res.json({ success: true, message: "Payment verified successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, verifyPayment };
