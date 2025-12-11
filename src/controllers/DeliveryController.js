const { deliveryManager } = require("../services/DeliveryManager");
const { computeETASeconds, formatETA } = require("../services/ETACalculator");

async function startDelivery(req, res) {
  try {
    const { orderId, cafe, customer } = req.body || {};
    if (!orderId || !cafe || !customer) {
      return res.status(400).json({ message: "orderId, cafe, and customer are required" });
    }
    await deliveryManager.startDelivery(orderId, cafe, customer);
    return res.json({ message: "Delivery started", orderId });
  } catch (e) {
    return res.status(500).json({ message: "Failed to start delivery" });
  }
}

function getDelivery(req, res) {
  const { orderId } = req.params;
  const d = deliveryManager.getDelivery(orderId);
  if (!d) return res.status(404).json({ message: "Not found" });

  const etaSec = d.status === "On the way" ? computeETASeconds(d.routeCoords, d.progress) : 0;
  return res.json(
    d.getState({
      etaSeconds: etaSec,
      etaText: d.status === "On the way" ? formatETA(etaSec) : "—",
    })
  );
}

function listDeliveries(req, res) {
  return res.json(deliveryManager.listDeliveries());
}

/** Optional: future driver GPS updates */
function pushGPS(req, res) {
  const { orderId } = req.params;
  const { lat, lng } = req.body || {};
  if (typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ message: "lat and lng required (numbers)" });
  }
  deliveryManager.updateFromGPS(orderId, { lat, lng });
  return res.json({ message: "Location updated" });
}

/** Optional cancel */
function cancel(req, res) {
  const { orderId } = req.params;
  deliveryManager.cancel(orderId);
  return res.json({ message: "Cancelled", orderId });
}

module.exports = {
  startDelivery,
  getDelivery,
  listDeliveries,
  pushGPS,
  cancel,
};
