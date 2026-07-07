const axios = require('axios');
const mongoose = require('mongoose');
const SoilReport = require('../models/SoilReport');
const localDb = require('../utils/localStorageHelper');

// @desc    Analyze soil data and recommend adjustments
// @route   POST /api/soil/analyze
// @access  Private
exports.analyzeSoil = async (req, res) => {
  const { n, p, k, ph, organicCarbon, crop } = req.body;

  if (n === undefined || p === undefined || k === undefined || ph === undefined || organicCarbon === undefined || !crop) {
    return res.status(400).json({ message: 'N, P, K, pH, Organic Carbon, and current crop are required parameters' });
  }

  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let responseData;

    try {
      // Hit Python AI Service
      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const aiResponse = await axios.post(`${aiServiceUrl}/api/recommend-soil`, {
        n: Number(n),
        p: Number(p),
        k: Number(k),
        ph: Number(ph),
        organic_carbon: Number(organicCarbon),
        crop
      }, { timeout: 3000 });

      responseData = aiResponse.data;
    } catch (aiError) {
      console.warn('FastAPI soil analysis failed, falling back to local expert rules:', aiError.message);
      
      // Calculate Soil Health Score
      // Optimal ranges: N (50-100), P (30-80), K (120-250), pH (6.0-7.5), OC (0.5-1.5)
      let scorePoints = 100;
      const tips = [];
      const deficiencies = [];

      // Check Nitrogen
      if (n < 50) {
        scorePoints -= 15;
        deficiencies.push('Nitrogen (N)');
        tips.push('Incorporate legumes (e.g., peas, beans) in crop rotation to fix nitrogen naturally.');
        tips.push('Apply well-decomposed farmyard manure or vermicompost (5 tons/acre).');
      }
      // Check Phosphorus
      if (p < 30) {
        scorePoints -= 15;
        deficiencies.push('Phosphorus (P)');
        tips.push('Apply rock phosphate or bone meal as organic phosphorus sources.');
      }
      // Check Potassium
      if (k < 120) {
        scorePoints -= 10;
        deficiencies.push('Potassium (K)');
        tips.push('Incorporate wood ash or green sand into the soil to boost potash.');
      }
      // Check pH
      if (ph < 6.0) {
        scorePoints -= 20;
        tips.push('Soil is acidic. Apply agricultural lime (calcium carbonate) to increase pH.');
      } else if (ph > 7.8) {
        scorePoints -= 20;
        tips.push('Soil is alkaline. Apply agricultural sulfur or gypsum to reduce pH.');
      }
      // Check Organic Carbon
      if (organicCarbon < 0.5) {
        scorePoints -= 20;
        tips.push('Extremely low organic carbon. Add cover crops (like clover) and avoid deep tilling.');
      }

      const healthScore = Math.max(10, Math.min(100, scorePoints));

      // Recommending fertilizer based on deficiencies
      let recommendedFertilizer = 'Urea & Single Super Phosphate (SSP)';
      let quantity = '50 kg Urea + 75 kg SSP per acre';
      let organicAlternatives = 'Vermicompost (2 tons) + Neem Cake (100 kg)';

      if (deficiencies.includes('Nitrogen (N)') && deficiencies.includes('Phosphorus (P)')) {
        recommendedFertilizer = 'DAP (Diammonium Phosphate)';
        quantity = '100 kg DAP per acre';
        organicAlternatives = 'Poultry manure (1 ton) + Mustard oil cake (150 kg)';
      } else if (deficiencies.length === 0) {
        recommendedFertilizer = 'NPK Complex (19:19:19)';
        quantity = '25 kg per acre';
        organicAlternatives = 'Maintain soil health with regular compost additions';
      }

      // Crop suitability
      let suitableCrops = ['Wheat', 'Sugarcane', 'Cotton'];
      if (ph >= 6.0 && ph <= 7.0) {
        suitableCrops = ['Tomato', 'Potato', 'Maize', 'Soybean'];
      } else if (ph > 7.0 && ph <= 7.8) {
        suitableCrops = ['Wheat', 'Barley', 'Cotton', 'Mustard'];
      }

      const expectedYield = deficiencies.length === 0 ? 'Optimal (100% of average crop yield)' : 'Reduced (75-80% due to nutrient imbalances)';

      responseData = {
        suitableCrops,
        recommendedFertilizer,
        quantity,
        organicAlternatives,
        expectedYield,
        soilImprovementTips: tips.length > 0 ? tips : ['Maintain cover crops during off-seasons.', 'Conduct soil tests annually.'],
        healthScore
      };
    }

    // Save report
    let savedReport;
    if (isMongoConnected) {
      savedReport = await SoilReport.create({
        userId: req.user._id,
        n,
        p,
        k,
        ph,
        organicCarbon,
        crop,
        suitableCrops: responseData.suitableCrops,
        recommendedFertilizer: responseData.recommendedFertilizer,
        quantity: responseData.quantity,
        organicAlternatives: responseData.organicAlternatives,
        expectedYield: responseData.expectedYield,
        soilImprovementTips: responseData.soilImprovementTips,
        healthScore: responseData.healthScore
      });
    } else {
      const report = {
        userId: req.user._id.toString(),
        n,
        p,
        k,
        ph,
        organicCarbon,
        crop,
        suitableCrops: responseData.suitableCrops,
        recommendedFertilizer: responseData.recommendedFertilizer,
        quantity: responseData.quantity,
        organicAlternatives: responseData.organicAlternatives,
        expectedYield: responseData.expectedYield,
        soilImprovementTips: responseData.soilImprovementTips,
        healthScore: responseData.healthScore
      };
      savedReport = localDb.saveItem('soil_reports', report);
    }

    res.status(201).json(savedReport);
  } catch (error) {
    console.error('Soil analyzer error:', error);
    res.status(500).json({ message: 'Server error analyzing soil parameters', error: error.message });
  }
};

// @desc    Get user's soil report history
// @route   GET /api/soil/history
// @access  Private
exports.getSoilHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let history;
    if (isMongoConnected) {
      history = await SoilReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    } else {
      const allHistory = localDb.readData('soil_reports');
      history = allHistory
        .filter(s => s.userId === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json(history);
  } catch (error) {
    console.error('Get soil history error:', error);
    res.status(500).json({ message: 'Server error retrieving soil reports' });
  }
};
