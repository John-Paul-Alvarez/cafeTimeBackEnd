// Back-end/src/controllers/paymentController.js

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const User = require("../models/user");
const Order = require("../models/order");
const CartItem = require("../models/cart");
const { sendReceiptEmail } = require("../utils/emailService");
const { startDeliveryAfterPayment } = require("../helpers/startDeliveryAfterPayment");

function genOrderNumber() {
  const ts = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  const rnd = Math.floor(Math.random() * 900) + 100;
  return `ORD-${ts}-${rnd}`;
}

exports.processPayment = async (req, res) => {
  try {
    const {
      amount,
      token,
      orderItems = [],
      subtotal = 0,
      discount = 0,
      tax = 0,
    } = req.body;

    // Validate amount & token
    if (typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }
    if (!token) {
      return res.status(400).json({ success: false, message: "Missing Stripe token" });
    }

    // Authenticated user
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthenticated" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    /* ------------------------------------------------------
       CREATE STRIPE CHARGE WITH METADATA
    ------------------------------------------------------ */
    const charge = await stripe.charges.create({
      amount: Math.round(amount * 100),
      currency: "cad",
      source: token,
      description: `Cafe Order by ${user.email}`,
      receipt_email: user.email,

      // 👇 **THIS FIXES YOUR EMAIL RECEIPT**
      metadata: {
        subtotal: Number(subtotal).toFixed(2),
        discount: Number(discount).toFixed(2),
        tax: Number(tax).toFixed(2),
      }
    });

    if (charge.status !== "succeeded") {
      return res.status(500).json({ success: false, message: "Payment failed" });
    }

    /* ------------------------------------------------------
       SEND RECEIPT EMAIL WITH ITEM LIST
    ------------------------------------------------------ */
    try {
      await sendReceiptEmail(
        user.email,
        charge,
        orderItems // 👈 SEND REAL CART ITEMS
      );
    } catch (emailError) {
      console.error("Email failed after payment success:", emailError);
    }

    /* ------------------------------------------------------
       CREATE ORDER IN DATABASE
    ------------------------------------------------------ */
    let orderDoc = null;

    try {
      const cartItems = await CartItem.find({ userId: String(userId) }).lean();

      if (cartItems.length) {
        const finalOrderItems = cartItems.map(ci => ({
          itemId: ci.itemId,
          name: ci.name,
          quantity: ci.quantity,
          unitPrice: ci.unitPrice,
          totalPrice: ci.totalPrice,
        }));

        const total = cartItems.reduce((s, ci) => s + Number(ci.totalPrice || 0), 0);

        orderDoc = await Order.create({
          userId,
          orderNumber: genOrderNumber(),
          items: finalOrderItems,
          total,
          status: "Placed",
        });

        await CartItem.deleteMany({ userId: String(userId) });
        startDeliveryAfterPayment(orderDoc);
      }
    } catch (orderErr) {
      console.error("[payment] Order creation failed:", orderErr);
    }

    return res.json({
      success: true,
      message: "Payment successful",
      charge,
      orderId: orderDoc ? orderDoc.orderNumber : null,
    });

  } catch (err) {
    console.error("Stripe Payment Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
