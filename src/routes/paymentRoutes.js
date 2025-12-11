const express = require("express");
const router = express.Router();
const { processPayment } = require("../controllers/paymentController");

const auth = require("../middleware/auth"); 
const User = require("../models/user");

// Process Stripe payment
router.post("/process", auth, processPayment);

// Get saved card
router.get("/saved", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("paymentCard").lean();
    res.json({ success: true, paymentCard: user?.paymentCard || null });
  } catch (e) {
    console.error("Error in /saved route:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Save new card details
router.post("/save", auth, async (req, res) => {
  try {
    const { brand, last4, expMonth, expYear } = req.body;
    if (!last4)
      return res.status(400).json({ success: false, message: "last4 required" });

    const updated = await User.findByIdAndUpdate(
      req.userId,
      { paymentCard: { brand, last4, expMonth, expYear, updatedAt: new Date() } },
      { new: true }
    ).select("paymentCard");

    res.json({ success: true, paymentCard: updated.paymentCard });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
