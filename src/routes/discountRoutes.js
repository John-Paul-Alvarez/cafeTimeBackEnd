// src/routes/discountRoutes.js
const express = require("express");
const router = express.Router();
const { discountCodes } = require("../data/discountCodes");

// GET /api/discount/:code
// Returns discount meta if valid and not expired
router.get("/:code", (req, res) => {
  const { code } = req.params;
  if (!code) {
    return res.status(400).json({ error: "Code is required" });
  }

  const key = code.toUpperCase();
  const disc = discountCodes[key];

  if (!disc) {
    return res.status(404).json({ error: "Invalid discount code" });
  }

  // check expiry
  if (disc.expiresAt) {
    const now = new Date();
    const exp = new Date(disc.expiresAt);
    if (now > exp) {
      return res.status(400).json({ error: "This code has expired" });
    }
  }

  return res.json(disc);
});

module.exports = router;
