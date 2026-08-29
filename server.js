// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const mongoose = require("mongoose");
const path = require('path');

// Routes
const authRoutes = require("./src/routes/auth");
const healthRoutes = require("./src/routes/healthRoutes"); 
const menuRoutes = require('./src/routes/menuRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');
const cartRoutes = require("./src/routes/cartRoutes");
const accountRoutes = require("./src/routes/accountRoutes");
const recommendationRoutes = require("./src/routes/recommendationRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const auth = require('./src/middleware/auth');
const deliveryRoutes = require("./src/routes/deliveryRoutes");
const reviewRoutes = require("./src/routes/reviewRoutes");
const discountRoutes = require("./src/routes/discountRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, '../Front-end')));
app.use(express.static(path.join(__dirname, '../Front-end/Pages')));

// API routes
app.use('/api/menu', menuRoutes);
app.use('/api/payment', paymentRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/reviews", reviewRoutes);

// Discount API
app.use("/api/discount", discountRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Cafe Ordering System API!' });
});

async function startServer() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected Successfully!");

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });

  const { deliveryManager } = require("./src/services/DeliveryManager");
  setInterval(() => {
    deliveryManager.tick();
  }, 5000);
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("Server startup error:", err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
