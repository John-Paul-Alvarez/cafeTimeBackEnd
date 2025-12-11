const DeliveryPerson = require("../models/DeliveryPerson");
const { getRouteCoordinates } = require("./RouteService");
const { computeETASeconds, formatETA, remainingDistance } = require("./ETACalculator");
const { route } = require("../routes/orderRoutes");

class DeliveryManager {
  constructor() {
    /** @type {Map<string, DeliveryPerson>} */
    this.deliveries = new Map();
    // Defaults you may tune:
    this.avgSpeedMps = 10; // ~36 km/h
  }

  /**
   * Create/start a new delivery simulation
   * @param {string} orderId
   * @param {{lat:number,lng:number}} cafe
   * @param {{lat:number,lng:number}} customer
   */
  async startDelivery(orderId, cafe, customer) {
    if (this.deliveries.has(orderId)) return; 

    const routeCoords = await getRouteCoordinates(cafe, customer);
    // console.log(routeCoords)
    const delivery = new DeliveryPerson(orderId, cafe, customer, routeCoords);
    this.deliveries.set(orderId, delivery);
  }
s
  getDelivery(orderId) {
    return this.deliveries.get(orderId);
  }

  listDeliveries() {
    const now = Date.now();
    return Array.from(this.deliveries.values()).map((d) => {
      const etaSec =
        d.status === "On the way"
          ? computeETASeconds(d.routeCoords, d.progress, this.avgSpeedMps)
          : 0;

      return d.getState({
        etaSeconds: etaSec,
        etaText: d.status === "On the way" ? formatETA(etaSec) : "—",
        ageSeconds: Math.floor((now - d.createdAt) / 1000),
      });
    });
  }

  /** Advance all “On the way” deliveries */
  tick() {
    for (const d of this.deliveries.values()) {
      if (d.status === "On the way") {
        d.moveNext();
      }
    }
  }

  /** Future endpoint: manual GPS update from driver app */
  updateFromGPS(orderId, gpsCoord) {
    const d = this.deliveries.get(orderId);
    if (!d) return;
    d.updateFromGPS(gpsCoord);
  }

  /** Optional: cancel */
  cancel(orderId) {
    const d = this.deliveries.get(orderId);
    if (d) d.cancel();
  }
}

const deliveryManager = new DeliveryManager();
module.exports = { deliveryManager };
