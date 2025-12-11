const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Order = require("../models/order");
const Item = require("../models/items");

router.use(auth);

// GET /api/orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ success: true, orders });
  } catch (e) {
    console.error("GET /api/orders error:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// FIXED: POST /api/orders/:id/reorder
router.post("/:id/reorder", async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.userId }).lean();
    if (!order)
      return res.status(404).json({ success: false, message: "Order not found" });

    const items = [];
    for (const it of order.items || []) {
      let found = null;

      // Try to match by ID first, then fallback to name
      if (it.itemId) {
        found = await Item.findById(it.itemId).lean().catch(() => null);
      }
      if (!found && it.name) {
        found = await Item.findOne({ name: it.name }).lean().catch(() => null);
      }

      if (found) {
        items.push({
          itemId: found._id.toString(),
          qty: it.qty || 1,
        });
      }
    }

    if (!items.length) {
      return res.status(404).json({
        success: false,
        message: "No valid items found for reorder",
      });
    }

    res.json({ success: true, items });
  } catch (e) {
    console.error("POST /api/orders/:id/reorder error:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


//  PATCH /api/orders/:orderNumber/delivered
router.patch("/:orderNumber/delivered", async (req, res) => {
  try {
    const { orderNumber } = req.params;

    // find the user's order by orderNumber
    const order = await Order.findOne({ userId: req.userId, orderNumber });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // only update if not already delivered
    if (order.status !== "Delivered") {
      order.status = "Delivered";
      order.deliveredAt = new Date();
      await order.save();
    }

    res.json({
      success: true,
      message: "Order marked as delivered",
      order
    });
  } catch (e) {
    console.error("PATCH /api/orders/:orderNumber/delivered error:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


module.exports = router;
