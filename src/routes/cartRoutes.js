const express = require("express");
const router = express.Router();
const CartItem = require("../models/cart");
const Item = require("../models/items");
const auth = require("../middleware/auth");

// All cart endpoints require a valid JWT
router.use(auth);

/**
 * POST /api/cart/add
 * Body: { itemId, size?, milk?, sugar?, heat? }
 * Behavior:
 *  - Looks up the Item price
 *  - If the exact same item+customizations exists, increment qty
 *  - Else create a new CartItem
 */
router.post("/add", async (req, res) => {
  try {
    const { itemId, size = null, milk = null, sugar = null, heat = null } = req.body;
    const userId = req.userId;

    if (!itemId) return res.status(400).json({ success: false, message: "itemId is required" });

    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    const unitPrice = item.price;

    // Try to find an existing cart line with same customizations
    const existing = await CartItem.findOne({
      userId,
      itemId,
      "customizations.size": size,
      "customizations.milk": milk,
      "customizations.sugar": sugar,
      "customizations.heat": heat,
    });

    if (existing) {
      existing.quantity += 1;
      existing.totalPrice = existing.quantity * existing.unitPrice;
      await existing.save();
      return res.json({ success: true, item: existing });
    }

    // Create new line
    const cartItem = await CartItem.create({
      userId,
      itemId,
      name: item.name,
      quantity: 1,
      unitPrice,
      totalPrice: unitPrice,
      customizations: { size, milk, sugar, heat },
    });

    res.status(201).json({ success: true, item: cartItem });
  } catch (err) {
    console.error("POST /api/cart/add error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * GET /api/cart/summary
 * Returns: { items: [...], total: number }
 */
router.get("/summary", async (req, res) => {
  try {
    const userId = req.userId;
    const items = await CartItem.find({ userId }).sort({ createdAt: -1 });

    const total = items.reduce((sum, it) => sum + it.totalPrice, 0);
    res.json({ success: true, items, total: Number(total.toFixed(2)) });
  } catch (err) {
    console.error("GET /api/cart/summary error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * PATCH /api/cart/:id
 * Body: { action: "increase" | "decrease" }
 */
router.patch("/:id", async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { action } = req.body;

    const item = await CartItem.findOne({ _id: id, userId });
    if (!item) return res.status(404).json({ success: false, message: "Cart item not found" });

    if (action === "increase") {
      item.quantity += 1;
    } else if (action === "decrease") {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        await item.deleteOne();
        return res.json({ success: true, removed: true });
      }
    } else {
      return res.status(400).json({ success: false, message: "Invalid action" });
    }

    item.totalPrice = item.quantity * item.unitPrice;
    await item.save();
    res.json({ success: true, item });
  } catch (err) {
    console.error("PATCH /api/cart/:id error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * DELETE /api/cart/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const item = await CartItem.findOne({ _id: id, userId });
    if (!item) return res.status(404).json({ success: false, message: "Cart item not found" });

    await item.deleteOne();
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/cart/:id error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
