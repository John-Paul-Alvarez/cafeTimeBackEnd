const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
  name: String,
  qty: { type: Number, default: 1 },
  price: { type: Number, default: 0 },
}, { _id: false });

const PointSchema = new mongoose.Schema({
  lat: Number,
  lng: Number,
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
  orderNumber: { type: String, required: true, unique: true },
  items: { type: [OrderItemSchema], default: [] },
  total: { type: Number, default: 0 },

  // NEW: delivery + status tracking
  status: {
    type: String,
    enum: ["Placed", "Preparing", "On the way", "Delivered", "Cancelled"],
    default: "Placed"
  },
  deliveryStart: { type: PointSchema, default: null },        // cafe
  deliveryDestination: { type: PointSchema, default: null }, // user address
  deliveredAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model("Order", OrderSchema);
