const mongoose = require('mongoose');

const MarketPredictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  crop: { type: String, required: true },
  predictedPrice: { type: Number, required: true },
  bestSellingDate: { type: String, required: true },
  bestMarket: { type: String, required: true },
  expectedProfit: { type: Number, required: true },
  confidenceScore: { type: Number, required: true },
  transportationCost: { type: Number, default: 0 },
  netProfit: { type: Number, required: true },
  recommendation: {
    type: String,
    enum: ['Wait', 'Sell Today', 'Sell Next Week'],
    required: true,
  },
  historicalPrices: [{
    date: { type: String },
    price: { type: Number },
  }],
  futureForecast: [{
    date: { type: String },
    price: { type: Number },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MarketPrediction', MarketPredictionSchema);
