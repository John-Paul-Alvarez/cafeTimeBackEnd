const mongoose = require('mongoose');

const ModifierOptionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  priceDelta: { type: Number, default: 0 }
}, { _id: false });

const ModifierSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['single','multi'], required: true },
  required: { type: Boolean, default: false },
  maxSelect: { type: Number, default: 0 },
  options: { type: [ModifierOptionSchema], default: [] }
}, { _id: false });

const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  category: { type: String, required: true, index: true },
  description: { type: String, default: '' },
  basePrice: { type: Number, required: true },
  tags: { type: [String], default: [] },
  popular: { type: Boolean, default: false },
  seasonal: { type: Boolean, default: false },
  orderCountLast60d: { type: Number, default: 0 },
  modifiers: { type: [ModifierSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', MenuItemSchema);
