const axios = require('axios');
const mongoose = require('mongoose');
const MarketPrediction = require('../models/MarketPrediction');
const localDb = require('../utils/localStorageHelper');

// Mock mandi data representing major APMC markets in India
const INDIAN_MANDIS = {
  Sugarcane: [
    { name: 'Pune Mandi (APMC)', distance: 12, currentPrice: 3200, transportCost: 150 }, // per ton
    { name: 'Kolhapur Mandi (APMC)', distance: 230, currentPrice: 3450, transportCost: 1200 },
    { name: 'Mumbai Mandi (Vashi APMC)', distance: 150, currentPrice: 3500, transportCost: 900 }
  ],
  Tomato: [
    { name: 'Pimpalgaon Mandi', distance: 85, currentPrice: 2200, transportCost: 400 }, // per quintal (100kg)
    { name: 'Nashik APMC', distance: 110, currentPrice: 2400, transportCost: 550 },
    { name: 'Pune APMC (Gultekdi)', distance: 15, currentPrice: 2150, transportCost: 100 }
  ],
  Rice: [
    { name: 'Gondia APMC', distance: 750, currentPrice: 4200, transportCost: 2800 },
    { name: 'Raipur APMC', distance: 820, currentPrice: 4350, transportCost: 3100 },
    { name: 'Pune Mandi (APMC)', distance: 10, currentPrice: 4100, transportCost: 80 }
  ],
  Wheat: [
    { name: 'Indore Mandi', distance: 410, currentPrice: 2600, transportCost: 1800 },
    { name: 'Khanna APMC (Punjab)', distance: 1400, currentPrice: 2850, transportCost: 5200 },
    { name: 'Pune APMC', distance: 12, currentPrice: 2500, transportCost: 90 }
  ],
  Cotton: [
    { name: 'Yavatmal APMC', distance: 620, currentPrice: 7100, transportCost: 2600 },
    { name: 'Amravati APMC', distance: 580, currentPrice: 7300, transportCost: 2400 },
    { name: 'Rajkot APMC', distance: 690, currentPrice: 7500, transportCost: 2900 }
  ]
};

// Generates historical prices for the last 6 months
const generateHistoricalPrices = (basePrice) => {
  const data = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = d.toLocaleString('default', { month: 'short' });
    // Add seasonal variations
    const seasonalFactor = 1 + Math.sin((d.getMonth() / 12) * Math.PI * 2) * 0.15;
    const randomVariation = 0.95 + Math.random() * 0.1;
    data.push({
      date: `${monthName} ${d.getFullYear().toString().slice(-2)}`,
      price: Math.round(basePrice * seasonalFactor * randomVariation)
    });
  }
  return data;
};

// @desc    Predict market prices for a crop
// @route   POST /api/market/predict
// @access  Private
exports.predictMarketPrices = async (req, res) => {
  const { crop } = req.body;

  if (!crop) {
    return res.status(400).json({ message: 'Crop selection is required' });
  }

  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    const cleanCrop = crop.charAt(0).toUpperCase() + crop.slice(1).toLowerCase();
    const mandis = INDIAN_MANDIS[cleanCrop] || [
      { name: 'Local District Mandi', distance: 15, currentPrice: 3000, transportCost: 150 },
      { name: 'State Capital Mandi', distance: 120, currentPrice: 3250, transportCost: 750 }
    ];

    const basePrice = mandis[0].currentPrice;
    const historical = generateHistoricalPrices(basePrice);
    
    let aiData;

    try {
      // Hit Python AI Service
      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const aiResponse = await axios.post(`${aiServiceUrl}/api/predict-market-prices`, {
        crop: cleanCrop,
        base_price: basePrice,
        historical_data: historical
      }, { timeout: 3000 });

      aiData = aiResponse.data;
    } catch (aiError) {
      console.warn('FastAPI price forecasting failed, using backend linear simulator:', aiError.message);
      
      // Calculate future 30-day forecast points (next 4 weeks)
      const futureForecast = [];
      const now = new Date();
      let lastPrice = basePrice;
      const trendDirection = Math.random() > 0.4 ? 1.02 : 0.97; // 60% chance of upward trend

      for (let i = 1; i <= 4; i++) {
        const nextDate = new Date(now.getTime() + i * 7 * 24 * 60 * 60 * 1000);
        lastPrice = Math.round(lastPrice * trendDirection * (0.98 + Math.random() * 0.04));
        futureForecast.push({
          date: nextDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          price: lastPrice
        });
      }

      // Recommending the best selling date based on highest forecasted price
      let highestPriceIndex = 0;
      let maxVal = basePrice;
      futureForecast.forEach((point, idx) => {
        if (point.price > maxVal) {
          maxVal = point.price;
          highestPriceIndex = idx + 1;
        }
      });

      let recommendation = 'Sell Today';
      let bestSellingDate = 'Today';
      if (highestPriceIndex > 0) {
        recommendation = highestPriceIndex >= 3 ? 'Sell Next Week' : 'Wait';
        bestSellingDate = futureForecast[highestPriceIndex - 1].date;
      }

      // Find the best market (highest price after deducting transport costs)
      let bestMandi = mandis[0];
      let maxNet = basePrice - mandis[0].transportCost;
      
      mandis.forEach((m) => {
        const net = m.currentPrice - m.transportCost;
        if (net > maxNet) {
          maxNet = net;
          bestMandi = m;
        }
      });

      const expectedProfit = Math.round(maxNet * (req.user.farmSize || 5) * 2.5); // ton estimation
      const confidence = Math.round((0.80 + Math.random() * 0.14) * 100) / 100;

      aiData = {
        predictedPrice: maxVal,
        bestSellingDate,
        bestMarket: bestMandi.name,
        expectedProfit,
        confidenceScore: confidence,
        transportationCost: bestMandi.transportCost,
        netProfit: maxNet,
        recommendation,
        futureForecast
      };
    }

    // Save prediction record to history
    let savedRecord;
    if (isMongoConnected) {
      savedRecord = await MarketPrediction.create({
        userId: req.user._id,
        crop: cleanCrop,
        predictedPrice: aiData.predictedPrice,
        bestSellingDate: aiData.bestSellingDate,
        bestMarket: aiData.bestMarket,
        expectedProfit: aiData.expectedProfit,
        confidenceScore: aiData.confidenceScore,
        transportationCost: aiData.transportationCost,
        netProfit: aiData.netProfit,
        recommendation: aiData.recommendation,
        historicalPrices: historical,
        futureForecast: aiData.futureForecast
      });
    } else {
      const record = {
        userId: req.user._id.toString(),
        crop: cleanCrop,
        predictedPrice: aiData.predictedPrice,
        bestSellingDate: aiData.bestSellingDate,
        bestMarket: aiData.bestMarket,
        expectedProfit: aiData.expectedProfit,
        confidenceScore: aiData.confidenceScore,
        transportationCost: aiData.transportationCost,
        netProfit: aiData.netProfit,
        recommendation: aiData.recommendation,
        historicalPrices: historical,
        futureForecast: aiData.futureForecast
      };
      savedRecord = localDb.saveItem('market_predictions', record);
    }

    res.status(200).json({
      prediction: savedRecord,
      mandis: mandis.map(m => ({
        ...m,
        netPrice: m.currentPrice - m.transportCost
      }))
    });
  } catch (error) {
    console.error('Market predictions error:', error);
    res.status(500).json({ message: 'Server error generating market advisory', error: error.message });
  }
};

// @desc    Get prediction history
// @route   GET /api/market/history
// @access  Private
exports.getMarketHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let history;
    if (isMongoConnected) {
      history = await MarketPrediction.find({ userId: req.user._id }).sort({ createdAt: -1 });
    } else {
      const allHistory = localDb.readData('market_predictions');
      history = allHistory
        .filter(m => m.userId === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json(history);
  } catch (error) {
    console.error('Get market history error:', error);
    res.status(500).json({ message: 'Server error retrieving market history' });
  }
};
