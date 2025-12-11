const { deliveryManager } = require("../services/DeliveryManager");
const User = require("../models/user");
const Order = require("../models/order");

/**
 * Trigger delivery simulation automatically after order creation.
 * @param {Object} orderDoc - The newly created order document (must include orderNumber & userId)
 */
async function startDeliveryAfterPayment(orderDoc) {
  try {
    //  Get customer's delivery address
    const userDoc = await User.findById(orderDoc.userId).select("deliveryAddress").lean();
    const dest = userDoc?.deliveryAddress;

    if (!dest || typeof dest.lat !== "number" || typeof dest.lng !== "number") {
      console.warn(` No delivery address for user ${orderDoc.userId}, skipping delivery.`);
      return;
    }

    //  Café origin (fallback if not in .env)
    const CAFE_LAT = Number(process.env.CAFE_LAT || 43.7758589718507);
    const CAFE_LNG = Number(process.env.CAFE_LNG || -79.43421755936552);
    const start = { lat: CAFE_LAT, lng: CAFE_LNG };

    //  Update the order with delivery info
    await Order.findByIdAndUpdate(orderDoc._id, {
      status: "On the way",
      deliveryStart: start,
      deliveryDestination: { lat: dest.lat, lng: dest.lng },
    });

    //  Kick off the delivery simulation
    await deliveryManager.startDelivery(orderDoc.orderNumber, start, { lat: dest.lat, lng: dest.lng });

    console.log(` Delivery started for order ${orderDoc.orderNumber}`);
  } catch (err) {
    console.error(" Failed to start delivery after payment:", err);
  }
}

module.exports = { startDeliveryAfterPayment };
