const mongoose = require('mongoose');

const DiseaseReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  diseaseName: {
    type: String,
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  symptoms: [{
    type: String,
  }],
  causes: [{
    type: String,
  }],
  treatment: {
    organic: { type: String },
    chemical: { type: String },
  },
  preventiveMeasures: [{
    type: String,
  }],
  nearbyAgriOffice: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('DiseaseReport', DiseaseReportSchema);
