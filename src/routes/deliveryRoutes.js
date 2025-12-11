// src/routes/deliveryRoutes.js
const express = require("express");
const {
  startDelivery,
  getDelivery,
  listDeliveries,
  pushGPS,
  cancel,
} = require("../controllers/DeliveryController");

const router = express.Router();

router.get("/", listDeliveries);
router.get("/:orderId", getDelivery);
router.post("/start", startDelivery);

module.exports = router;
