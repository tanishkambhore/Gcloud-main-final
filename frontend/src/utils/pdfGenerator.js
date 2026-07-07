import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Helper to draw common document header and styling borders
const drawReportFrame = (doc, title, user) => {
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  // Outer border
  doc.setDrawColor(22, 163, 74); // Forest green
  doc.setLineWidth(1);
  doc.rect(5, 5, pageWidth - 10, pageHeight - 10);
  doc.rect(6, 6, pageWidth - 12, pageHeight - 12);

  // Header Banner
  doc.setFillColor(22, 163, 74);
  doc.rect(6, 6, pageWidth - 12, 28, 'F');

  // Title branding
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('AgriAI - Smart Farming Assistant', 12, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Production-Grade Agricultural Diagnostic Advisory Report', 12, 28);

  // Divider line
  doc.setDrawColor(180, 180, 180);
  doc.line(6, 34, pageWidth - 6, 34);

  // Metadata block
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('FARMER DETAILS:', 12, 43);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${user?.name || 'Farmer'}`, 12, 49);
  doc.text(`Crop: ${user?.primaryCrop || 'N/A'}`, 12, 54);
  doc.text(`Location: ${user?.village}, ${user?.district}, ${user?.state}`, 12, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('REPORT DETAILS:', 115, 43);
  doc.setFont('helvetica', 'normal');
  doc.text(`Report Type: ${title}`, 115, 49);
  doc.text(`Date Generated: ${new Date().toLocaleDateString('en-IN')}`, 115, 54);
  doc.text(`Status: Verified AI Diagnostic`, 115, 59);

  doc.setDrawColor(22, 163, 74);
  doc.setLineWidth(0.5);
  doc.line(6, 64, pageWidth - 6, 64);
};

export const generateDiseaseReportPDF = (user, report) => {
  const doc = new jsPDF();
  drawReportFrame(doc, 'AI Crop Leaf Disease Diagnosis', user);

  let y = 72;

  // Disease name
  doc.setTextColor(153, 27, 27); // Dark red
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`Diagnosis: ${report.diseaseName}`, 12, y);
  
  y += 6;
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Confidence Score: ${Math.round(report.confidence * 100)}% | Severity Level: ${report.severity}`, 12, y);

  // Symptoms Table
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(22, 163, 74);
  doc.text('1. Observed Symptoms', 12, y);
  
  const symptomsData = report.symptoms.map(s => [s]);
  doc.autoTable({
    startY: y + 2,
    head: [['Clinical Symptoms Description']],
    body: symptomsData,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Treatment table
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. Treatment & Remediation Guidelines', 12, y);

  const treatments = [
    ['Organic / Biological', report.treatment.organic],
    ['Chemical / Fungicide', report.treatment.chemical],
  ];
  doc.autoTable({
    startY: y + 2,
    head: [['Treatment Type', 'Actionable Recommendation']],
    body: treatments,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold' } },
    margin: { left: 12, right: 12 },
  });

  // Preventive actions
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Preventive Measures for Future Cycles', 12, y);

  const prevData = report.preventiveMeasures.map(p => [p]);
  doc.autoTable({
    startY: y + 2,
    head: [['Preventive Action Checklist']],
    body: prevData,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Advisory footer
  y = doc.lastAutoTable.finalY + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  doc.text('RECOMMENDED CONTACT OFFICE FOR ON-FIELD INSPECTION:', 12, y);
  doc.setFont('helvetica', 'normal');
  doc.text(report.nearbyAgriOffice || 'District Agricultural Extension Office (Krishi Office)', 12, y + 5);

  // Save PDF file
  doc.save(`Disease_Report_${report.diseaseName.replace(/\s+/g, '_')}.pdf`);
};

export const generateSoilReportPDF = (user, report) => {
  const doc = new jsPDF();
  drawReportFrame(doc, 'AI Soil Health Diagnostics & Fertilizer Plan', user);

  let y = 72;

  doc.setTextColor(22, 163, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Soil Diagnostic Score: ${report.healthScore} / 100`, 12, y);
  
  y += 6;
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Target crop selected for analysis: ${report.crop}`, 12, y);

  // Nutrient measurements table
  y += 8;
  doc.autoTable({
    startY: y,
    head: [['Nutrient Parameter', 'Observed Value', 'Diagnostic Range Indicator']],
    body: [
      ['Nitrogen (N)', `${report.n} ppm`, report.n < 50 ? 'Deficient' : 'Optimal'],
      ['Phosphorus (P)', `${report.p} ppm`, report.p < 30 ? 'Deficient' : 'Optimal'],
      ['Potassium (K)', `${report.k} ppm`, report.k < 120 ? 'Deficient' : 'Optimal'],
      ['Soil pH', `${report.ph}`, report.ph < 6.0 ? 'Acidic' : report.ph > 7.8 ? 'Alkaline' : 'Optimal Neutral'],
      ['Organic Carbon (OC)', `${report.organicCarbon}%`, report.organicCarbon < 0.5 ? 'Very Low' : 'Optimal'],
    ],
    theme: 'striped',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Fertilizer recommendations
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(22, 163, 74);
  doc.text('Nutrient Correction & Fertilizer Schedule', 12, y);

  doc.autoTable({
    startY: y + 2,
    head: [['Fertilizer Type', 'Dosage per Acre', 'Organic Alternative Substitute']],
    body: [
      [report.recommendedFertilizer, report.quantity, report.organicAlternatives],
    ],
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Crops & improvement tips
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Soil Improvement Advisory Tips', 12, y);

  const tipsData = report.soilImprovementTips.map(t => [t]);
  doc.autoTable({
    startY: y + 2,
    head: [['Actionable Steps for Soil Improvement']],
    body: tipsData,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Suitable Crops
  y = doc.lastAutoTable.finalY + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  doc.text('SUITABLE ALTERNATE CROPS FOR ROTATION:', 12, y);
  doc.setFont('helvetica', 'normal');
  doc.text(report.suitableCrops ? report.suitableCrops.join(', ') : 'Wheat, Gram, Mustard', 12, y + 5);

  doc.save(`Soil_Report_${report.crop}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const generateMarketReportPDF = (user, prediction, mandis) => {
  const doc = new jsPDF();
  drawReportFrame(doc, 'AI Market Price Forecast & Selling Plan', user);

  let y = 72;

  doc.setTextColor(22, 163, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Market Forecast for ${prediction.crop}`, 12, y);
  
  y += 6;
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AI Recommendation: ${prediction.recommendation} | Expected Best selling Date: ${prediction.bestSellingDate}`, 12, y);

  // Predictions Details
  y += 6;
  doc.autoTable({
    startY: y,
    head: [['Predicted Peak Price', 'Best Market Selected', 'Transportation Logistics Cost', 'Estimated Net Profit']],
    body: [
      [`Rs. ${prediction.predictedPrice} / ton`, prediction.bestMarket, `Rs. ${prediction.transportationCost} / ton`, `Rs. ${prediction.expectedProfit}`]
    ],
    theme: 'striped',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Mandi pricing table
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(22, 163, 74);
  doc.text('Mandi Price Comparison (APMCs)', 12, y);

  const mandiRows = mandis.map(m => [m.name, `${m.distance} km`, `Rs. ${m.currentPrice}`, `Rs. ${m.transportCost}`, `Rs. ${m.netPrice}`]);
  doc.autoTable({
    startY: y + 2,
    head: [['Mandi Name', 'Distance', 'Current Price', 'Transport Cost', 'Net Price (Deducted)']],
    body: mandiRows,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  // Future weekly forecast prices
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('AI 4-Week Future Price Trends', 12, y);

  const forecastRows = prediction.futureForecast.map(f => [f.date, `Rs. ${f.price} / unit`]);
  doc.autoTable({
    startY: y + 2,
    head: [['Forecast Target Week', 'Expected Mandi Price']],
    body: forecastRows,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74] },
    margin: { left: 12, right: 12 },
  });

  doc.save(`Market_Report_${prediction.crop}.pdf`);
};
