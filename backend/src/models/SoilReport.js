const mongoose = require('mongoose');

const SoilReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  n: { type: Number, required: true },
  p: { type: Number, required: true },
  k: { type: Number, required: true },
  ph: { type: Number, required: true },
  organicCarbon: { type: Number, required: true },
  crop: { type: String, required: true },
  suitableCrops: [{ type: String }],
  recommendedFertilizer: { type: String },
  quantity: { type: String },
  organicAlternatives: { type: String },
  expectedYield: { type: String },
  soilImprovementTips: [{ type: String }],
  healthScore: { type: Number, required: true },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SoilReport', SoilReportSchema);
