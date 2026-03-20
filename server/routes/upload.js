const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth");
const { upload } = require("../utils/cloudinary");

// POST /api/upload/image
router.post("/image", protect, upload.array("images", 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ success: false, message: "No files uploaded" });

    const urls = req.files.map((file) => file.path);
    res.json({ success: true, message: "Images uploaded successfully", urls });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
