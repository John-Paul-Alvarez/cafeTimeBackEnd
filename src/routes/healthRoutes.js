const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

// Health check endpoint
router.get("/", async (req, res) => {
  let dbStatus = "Disconnected"; // Default status

  // Check MongoDB connection state
  switch (mongoose.connection.readyState) {
    case 0:
      dbStatus = "Disconnected"; // Not connected
      break;
    case 1:
      dbStatus = "Connected"; // Fully connected
      break;
    case 2:
      dbStatus = "Connecting"; // Connecting
      break;
    case 3:
      dbStatus = "Disconnecting"; // Closing connection
      break;
  }

  res.json({
    status: "OK", // API is running
    timestamp: new Date().toISOString(), // Current time
    database: dbStatus, // MongoDB connection status
  });
});

module.exports = router;
