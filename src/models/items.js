const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: { type: String, index: true },
  subcategoryId: { type: String, index: true },
  subcategory: { type: String, index: true },

  image: String,
  popular: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);
