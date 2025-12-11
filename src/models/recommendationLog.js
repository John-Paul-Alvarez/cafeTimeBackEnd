const mongoose = require('mongoose');

const RecommendationLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  strategy: { type: String, enum: ['popular','recommended','none','error'], required: true },
  requestedCategory: { type: String },
  requestedSubcategory: { type: String },
  orderCount: { type: Number, default: 0 },
  recommendedItemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Item' }],
  error: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model('RecommendationLog', RecommendationLogSchema);
