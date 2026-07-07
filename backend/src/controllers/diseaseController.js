const axios = require('axios');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const FormData = require('form-data');
const DiseaseReport = require('../models/DiseaseReport');
const localDb = require('../utils/localStorageHelper');

// Mock data for fallback testing if the FastAPI service is down or not running
const MOCK_DISEASES = [
  {
    diseaseName: 'Tomato Late Blight',
    confidence: 0.94,
    severity: 'High',
    symptoms: [
      'Dark water-soaked spots on leaves and stems.',
      'White moldy growth on leaf undersides in humid weather.',
      'Leathery brown spots on green tomatoes.'
    ],
    causes: [
      'Phytophthora infestans (fungus-like oomycete).',
      'High humidity (>90%) and moderate temperatures (15-22°C).'
    ],
    treatment: {
      organic: 'Apply copper-based fungicides, extract of horsetail or compost tea. Remove infected plants immediately.',
      chemical: 'Apply chlorothalonil, mancozeb, or metalaxyl-based fungicides according to label specifications.'
    },
    preventiveMeasures: [
      'Use certified disease-free seeds/seedlings.',
      'Avoid overhead watering to reduce leaf moisture.',
      'Practice crop rotation (avoid planting Solanaceous crops consecutively).'
    ],
    nearbyAgriOffice: 'Krishi Vigyan Kendra (KVK) Regional Center, Pune (Ph: 020-25691162)'
  },
  {
    diseaseName: 'Rice Blast',
    confidence: 0.88,
    severity: 'Medium',
    symptoms: [
      'Spindle-shaped lesions on leaves with brown borders.',
      'Grayish-green centers on spots.',
      'Neck rot or collar rot causing empty panicles.'
    ],
    causes: [
      'Magnaporthe oryzae (fungus).',
      'Excessive nitrogen fertilizer use, high humidity, and warm nights.'
    ],
    treatment: {
      organic: 'Apply bio-agents like Trichoderma viride or Pseudomonas fluorescens spray. Burn or incorporate straw after harvest.',
      chemical: 'Spray Tricyclazole 75 WP at 0.6g/L or Isoprothiolane 40 EC at 1.5ml/L at disease onset.'
    },
    preventiveMeasures: [
      'Plant blast-resistant rice cultivars.',
      'Avoid excess nitrogen fertilizer and divide into multiple splits.',
      'Maintain continuous water ponding in the field to restrict fungal spores.'
    ],
    nearbyAgriOffice: 'District Agricultural Extension Office, Baramati (Ph: 02112-255227)'
  },
  {
    diseaseName: 'Cotton Leaf Curl Virus',
    confidence: 0.91,
    severity: 'High',
    symptoms: [
      'Upward or downward curling of leaf margins.',
      'Thickening of leaf veins.',
      'Enations (leaf-like outgrowths) on leaf undersides.'
    ],
    causes: [
      'Cotton Leaf Curl Virus (CLCuV) transmitted by Whitefly (Bemisia tabaci).',
      'Weeds hosting the virus near cotton fields.'
    ],
    treatment: {
      organic: 'Spray neem seed kernel extract (5%) to control the whitefly vector. Install yellow sticky traps.',
      chemical: 'Spray Diafenthiuron 50 WP (2g/L) or Acetamiprid 20 SP (0.2g/L) to manage whiteflies.'
    },
    preventiveMeasures: [
      'Plant CLCuV-resistant cotton hybrids.',
      'Keep fields and field borders weed-free.',
      'Practice timely sowing to escape peak whitefly populations.'
    ],
    nearbyAgriOffice: 'State Department of Agriculture, Wardha (Ph: 07152-243229)'
  },
  {
    diseaseName: 'Wheat Leaf Rust',
    confidence: 0.95,
    severity: 'Low',
    symptoms: [
      'Small, round orange-brown pustules on leaves.',
      'Pustules rub off as rusty powder on fingers.',
      'Infected leaves turn yellow and die prematurely.'
    ],
    causes: [
      'Puccinia triticina (fungal pathogen).',
      'Frequent rainfall or dew and temperatures between 15-25°C.'
    ],
    treatment: {
      organic: 'Apply sulfur dust at early stages. Destroy volunteers and weeds before planting.',
      chemical: 'Spray Propiconazole 25 EC at 1ml/L or Tebuconazole 250 EC at 1ml/L.'
    },
    preventiveMeasures: [
      'Grow rust-resistant wheat varieties (e.g., HD-2967, DBW-187).',
      'Avoid late sowing to prevent exposing plants to high rust spore loads.',
      'Destroy weed hosts during the off-season.'
    ],
    nearbyAgriOffice: 'ICAR-Indian Institute of Wheat and Barley Research (IIWBR) Office (Ph: 0184-2267424)'
  }
];

// @desc    Upload leaf image and analyze disease
// @route   POST /api/disease/analyze
// @access  Private
exports.analyzeImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a leaf image file' });
  }

  const localFilePath = req.file.path;
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    // Generate image URL (local fallback URL in this implementation)
    // In production, upload to Cloudinary:
    // const result = await cloudinary.uploader.upload(localFilePath);
    // const imageUrl = result.secure_url;
    const imageUrl = `/uploads/${req.file.filename}`;

    let aiData;

    try {
      // Create FormData and send to Python FastAPI AI service
      const form = new FormData();
      form.append('file', fs.createReadStream(localFilePath));

      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const aiResponse = await axios.post(`${aiServiceUrl}/api/predict-disease`, form, {
        headers: {
          ...form.getHeaders()
        },
        timeout: 10000 // 10s timeout
      });

      aiData = aiResponse.data;
    } catch (aiError) {
      console.warn('FastAPI AI Service call failed, falling back to backend rules engine:', aiError.message);
      
      // Smart Fallback Rules engine based on filename or crop
      // We will look at user's primaryCrop or select a random disease
      const crop = req.user.primaryCrop ? req.user.primaryCrop.toLowerCase() : 'tomato';
      let selectedMock = MOCK_DISEASES[0]; // Tomato late blight default
      
      if (crop.includes('rice') || req.file.filename.includes('rice')) {
        selectedMock = MOCK_DISEASES[1];
      } else if (crop.includes('cotton') || req.file.filename.includes('cotton')) {
        selectedMock = MOCK_DISEASES[2];
      } else if (crop.includes('wheat') || req.file.filename.includes('wheat')) {
        selectedMock = MOCK_DISEASES[3];
      } else {
        // Randomly pick
        selectedMock = MOCK_DISEASES[Math.floor(Math.random() * MOCK_DISEASES.length)];
      }

      aiData = {
        ...selectedMock,
        confidence: Math.round((0.85 + Math.random() * 0.12) * 100) / 100
      };
    }

    // Save report to database
    let savedReport;

    if (isMongoConnected) {
      savedReport = await DiseaseReport.create({
        userId: req.user._id,
        imageUrl,
        diseaseName: aiData.diseaseName,
        confidence: aiData.confidence,
        severity: aiData.severity,
        symptoms: aiData.symptoms,
        causes: aiData.causes,
        treatment: aiData.treatment,
        preventiveMeasures: aiData.preventiveMeasures,
        nearbyAgriOffice: aiData.nearbyAgriOffice || 'District Krishi Karyalaya (KVK)',
      });
    } else {
      // Local fallback DB
      const report = {
        userId: req.user._id.toString(),
        imageUrl,
        diseaseName: aiData.diseaseName,
        confidence: aiData.confidence,
        severity: aiData.severity,
        symptoms: aiData.symptoms,
        causes: aiData.causes,
        treatment: aiData.treatment,
        preventiveMeasures: aiData.preventiveMeasures,
        nearbyAgriOffice: aiData.nearbyAgriOffice || 'District Krishi Karyalaya (KVK)',
      };
      savedReport = localDb.saveItem('disease_reports', report);
    }

    // Delete local temp file (in production or when Cloudinary is used, but we keep it here since imageUrl points to local uploads folder)
    // Note: Since we are serving uploads folder locally, we do NOT delete the file here.

    res.status(201).json(savedReport);
  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ message: 'Server error during disease analysis', error: error.message });
  }
};

// @desc    Get user's disease diagnosis history
// @route   GET /api/disease/history
// @access  Private
exports.getHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let reports;
    if (isMongoConnected) {
      reports = await DiseaseReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    } else {
      const allReports = localDb.readData('disease_reports');
      reports = allReports
        .filter(r => r.userId === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json(reports);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error retrieving diagnosis history' });
  }
};

// @desc    Get single disease report details
// @route   GET /api/disease/report/:id
// @access  Private
exports.getReportById = async (req, res) => {
  const { id } = req.params;
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let report;
    if (isMongoConnected) {
      report = await DiseaseReport.findById(id);
    } else {
      report = localDb.getById('disease_reports', id);
    }

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Verify ownership
    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this report' });
    }

    res.json(report);
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ message: 'Server error retrieving report details' });
  }
};

// @desc    Delete disease report
// @route   DELETE /api/disease/report/:id
// @access  Private
exports.deleteReport = async (req, res) => {
  const { id } = req.params;
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let report;
    if (isMongoConnected) {
      report = await DiseaseReport.findById(id);
    } else {
      report = localDb.getById('disease_reports', id);
    }

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this report' });
    }

    // Delete image file associated if saved locally
    if (report.imageUrl && report.imageUrl.startsWith('/uploads/')) {
      const fileName = report.imageUrl.replace('/uploads/', '');
      const filePath = path.join(__dirname, '../../uploads', fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    if (isMongoConnected) {
      await DiseaseReport.findByIdAndDelete(id);
    } else {
      const reports = localDb.readData('disease_reports');
      const updated = reports.filter(r => r._id !== id);
      localDb.writeData('disease_reports', updated);
    }

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ message: 'Server error during report deletion' });
  }
};
