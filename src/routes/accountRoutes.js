const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/user");

router.use(auth);

// GET address
router.get("/address", async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("deliveryAddress").lean();
    res.json({ success: true, deliveryAddress: user?.deliveryAddress || null });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// SET/UPDATE address
router.post("/address", async (req, res) => {
  try {
    const { displayAddress, extraNotes = "", lat = null, lng = null } = req.body;
    if (!displayAddress)
      return res.status(400).json({ success:false, message:"displayAddress is required" });

    const updated = await User.findByIdAndUpdate(
      req.userId,
      { deliveryAddress: { displayAddress, extraNotes, lat, lng, updatedAt: Date.now() } },
      { new: true }
    ).select("deliveryAddress");

    res.json({ success: true, deliveryAddress: updated.deliveryAddress });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//  NEW: GET current logged-in user email
router.get("/current", async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("email").lean();
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, email: user.email });
  } catch (e) {
    console.error("Error fetching current user:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
