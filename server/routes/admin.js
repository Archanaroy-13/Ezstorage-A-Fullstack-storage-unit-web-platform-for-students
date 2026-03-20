const express = require("express");
const router = express.Router();
const { getDashboard, getAnalytics, getUsers, toggleUserStatus } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middlewares/auth");

router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);
router.get("/analytics", getAnalytics);
router.get("/users", getUsers);
router.put("/users/:id/toggle", toggleUserStatus);

module.exports = router;
