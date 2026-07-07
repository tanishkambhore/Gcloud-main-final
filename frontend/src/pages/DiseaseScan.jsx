import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { generateDiseaseReportPDF } from '../utils/pdfGenerator';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  FileImage,
  Sparkles,
  AlertOctagon,
  Download,
  Trash2,
  Phone,
  RefreshCw,
  X
} from 'lucide-react';

const DiseaseScan = () => {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('symptoms');
  
  // Webcam states
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    fetchHistory();
    return () => stopCamera();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await API.get('/disease/history');
      setHistory(res.data);
    } catch (err) {
      console.warn('Failed to load history:', err.message);
    }
  };

  // Start HTML5 Webcam stream
  const startCamera = async () => {
    setShowCamera(true);
    setPreviewUrl(null);
    setSelectedFile(null);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Prefer rear camera on mobile
      });
      videoRef.current.srcObject = stream;
      streamRef.current = stream;
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Could not access camera. Please check browser permissions.');
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const file = new File([blob], 'captured_leaf.jpg', { type: 'image/jpeg' });
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(blob));
        stopCamera();
      }, 'image/jpeg');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      stopCamera();
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;

    setIsScanning(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await API.post('/disease/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      fetchHistory(); // refresh sidebar listing
    } catch (err) {
      console.error(err);
      alert('Scanning failed. Using offline simulation parameters.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await API.delete(`/disease/report/${id}`);
      fetchHistory();
      if (result?._id === id || result?.id === id) {
        setResult(null);
        setPreviewUrl(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadHistoryItem = async (report) => {
    setResult(report);
    // Point image to absolute backend url
    const backendUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5050';
    setPreviewUrl(`${backendUrl}${report.imageUrl}`);
    stopCamera();
  };

  const getSeverityColor = (sev) => {
    if (sev === 'High') return 'bg-red-500/10 text-red-500 border border-red-500/20';
    if (sev === 'Medium') return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
    return 'bg-green-500/10 text-green-500 border border-green-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-primary-500" />
          AI Crop Disease Detection
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Upload leaf images or take live photos to identify crop infections and treatments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Capture / Upload Panels */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Foliage Input</h2>
            
            {showCamera ? (
              /* Live Camera Stream */
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-black mb-4">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-3">
                  <button
                    onClick={capturePhoto}
                    className="p-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg transition-transform active:scale-95"
                  >
                    <Camera className="w-6 h-6" />
                  </button>
                  <button
                    onClick={stopCamera}
                    className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-transform active:scale-95"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ) : previewUrl ? (
              /* Photo Preview with horizontal scanning lines */
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-gray-100 dark:bg-black/40 border border-primary-500/10 mb-4 group">
                <img src={previewUrl} alt="Leaf Preview" className="w-full h-full object-contain" />
                
                {isScanning && (
                  /* Animated laser scan lines */
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/30 to-transparent w-full h-1 bg-primary-400 animate-[bounce_2s_infinite]"></div>
                )}
                
                {!isScanning && (
                  <button
                    onClick={() => { setPreviewUrl(null); setSelectedFile(null); setResult(null); }}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              /* Upload Placeholders */
              <div className="grid grid-cols-2 gap-3 mb-4">
                <button
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-primary-500/25 dark:border-primary-500/15 rounded-2xl hover:bg-primary-500/5 transition-colors group"
                >
                  <Camera className="w-8 h-8 text-primary-500 mb-2 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Open Camera</span>
                </button>

                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-primary-500/25 dark:border-primary-500/15 rounded-2xl hover:bg-primary-500/5 transition-colors cursor-pointer group">
                  <Upload className="w-8 h-8 text-primary-500 mb-2 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Upload Image</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
            )}

            {/* Hidden canvas for capturing webcam bytes */}
            <canvas ref={canvasRef} className="hidden" />

            <button
              onClick={handleScan}
              disabled={!selectedFile || isScanning}
              className="w-full py-3 bg-gradient-to-r from-primary-600 to-emerald-500 hover:shadow-lg text-white font-semibold rounded-xl transition-all outline-none flex items-center justify-center space-x-2 disabled:opacity-50 glow-btn"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>AI Diagnostics processing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Diagnose Foliage</span>
                </>
              )}
            </button>
          </div>

          {/* Diagnosis History list */}
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-md font-bold text-gray-800 dark:text-gray-100 mb-4">Diagnosis History</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">No previous scans found.</p>
              ) : (
                history.map((h) => (
                  <div
                    key={h._id || h.id}
                    onClick={() => loadHistoryItem(h)}
                    className="p-3 border border-primary-500/10 hover:border-primary-500/30 rounded-xl bg-white/30 dark:bg-black/10 cursor-pointer flex justify-between items-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-bold truncate text-gray-800 dark:text-gray-200">{h.diseaseName}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {new Date(h.createdAt).toLocaleDateString('en-IN')} • {Math.round(h.confidence * 100)}% Match
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDelete(h._id || h.id, e)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right column: Results display */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 space-y-6"
              >
                {/* Header title/actions */}
                <div className="flex justify-between items-start border-b border-primary-500/10 pb-4">
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-2 ${getSeverityColor(result.severity)}`}>
                      {result.severity} Severity
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">{result.diseaseName}</h2>
                    <p className="text-xs text-gray-400 mt-1">Diagnosis Confidence: {Math.round(result.confidence * 100)}%</p>
                  </div>
                  <button
                    onClick={() => generateDiseaseReportPDF(user, result)}
                    className="flex items-center space-x-1.5 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold hover:shadow transition-colors"
                  >
                    <Download className="w-4.5 h-4.5" />
                    <span className="hidden sm:inline">Download Report</span>
                  </button>
                </div>

                {/* Tabs selection */}
                <div className="flex border-b border-primary-500/10 text-sm">
                  {['symptoms', 'treatments', 'prevention'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 border-b-2 font-medium capitalize transition-all ${
                        activeTab === tab
                          ? 'border-primary-500 text-primary-600 dark:text-primary-400 font-bold'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="min-h-48">
                  {activeTab === 'symptoms' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200 mb-2 flex items-center">
                          <AlertOctagon className="w-4.5 h-4.5 text-primary-500 mr-1.5" />
                          Key Symptoms
                        </h4>
                        <ul className="list-disc pl-5 space-y-1.5 text-xs md:text-sm text-gray-600 dark:text-gray-300">
                          {result.symptoms.map((s, idx) => <li key={idx}>{s}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200 mb-2">Likely Pathogens & Causes</h4>
                        <ul className="list-disc pl-5 space-y-1.5 text-xs md:text-sm text-gray-600 dark:text-gray-300">
                          {result.causes.map((c, idx) => <li key={idx}>{c}</li>)}
                        </ul>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'treatments' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-primary-100/10 dark:bg-primary-950/20 rounded-2xl border border-primary-500/15">
                        <h4 className="font-bold text-sm text-primary-700 dark:text-primary-400 mb-2">Organic & Cultural Remediation</h4>
                        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                          {result.treatment.organic}
                        </p>
                      </div>
                      <div className="p-4 bg-red-100/10 dark:bg-red-950/10 rounded-2xl border border-red-500/15">
                        <h4 className="font-bold text-sm text-red-700 dark:text-red-400 mb-2">Chemical Fungicides / Pesticides</h4>
                        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                          {result.treatment.chemical}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'prevention' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200 mb-2">Long-term Preventive Measures</h4>
                      <ul className="list-decimal pl-5 space-y-2 text-xs md:text-sm text-gray-600 dark:text-gray-300">
                        {result.preventiveMeasures.map((p, idx) => <li key={idx}>{p}</li>)}
                      </ul>
                    </motion.div>
                  )}
                </div>

                {/* Local Office Advisory */}
                <div className="p-4 bg-gray-100/30 dark:bg-black/10 rounded-2xl border border-primary-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div className="mb-2 sm:mb-0">
                    <h5 className="font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider">Need On-field inspection?</h5>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{result.nearbyAgriOffice}</p>
                  </div>
                  <a
                    href="tel:02025691162"
                    className="flex items-center space-x-1 px-3 py-1.5 bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400 text-xs font-semibold rounded-lg hover:bg-primary-200/50"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Office</span>
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card p-12 bg-white/50 dark:bg-[#07190f]/50 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <FileImage className="w-16 h-16 text-primary-500/30 mb-4" />
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">No Leaf Selected</h3>
                <p className="text-xs text-gray-400 max-w-sm mt-1">
                  Please open your camera or choose a leaf image in the foliage panel and click Diagnose to begin processing.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default DiseaseScan;
