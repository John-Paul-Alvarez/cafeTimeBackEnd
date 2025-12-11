const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: false },
    username: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true },
    category: { type: String, default: "general" }
  },
  { timestamps: true } // adds createdAt / updatedAt
);

module.exports = mongoose.model("Review", ReviewSchema);
