const axios = require('axios');

const BASE_URL = 'http://127.0.0.1:5050/api';

async function runTests() {
  console.log('--- STARTING AGRIAI FULL-STACK ADVISORY API TESTS ---');
  
  let token = '';

  // Test 1: User Registration
  try {
    const signupData = {
      name: 'Ramesh Patel Test',
      mobile: '99999' + Math.floor(10000 + Math.random() * 90000),
      email: 'ramesh_' + Math.floor(Math.random() * 10000) + '@test.com',
      password: 'password',
      state: 'Maharashtra',
      district: 'Pune',
      village: 'Manchar',
      preferredLanguage: 'mr',
      farmSize: 5.5,
      primaryCrop: 'Tomato'
    };
    
    console.log('\n[TEST 1] Registering a new farmer...');
    const registerRes = await axios.post(`${BASE_URL}/auth/register`, signupData);
    console.log('✅ Registration SUCCESS!');
    console.log(`Farmer Registered ID: ${registerRes.data.user.id}`);
    token = registerRes.data.accessToken;
  } catch (err) {
    console.error('❌ Registration FAILED:', err.response?.data || err.message);
    process.exit(1);
  }

  // Set up auth header for subsequent tests
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  // Test 2: User Login
  try {
    console.log('\n[TEST 2] Verifying login endpoint...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'farmer@demo.com',
      password: 'password'
    });
    console.log('✅ Login SUCCESS!');
    console.log(`Access Token acquired: ${loginRes.data.accessToken.substring(0, 20)}...`);
  } catch (err) {
    console.error('❌ Login FAILED:', err.response?.data || err.message);
  }

  // Test 3: Weather Forecast
  try {
    console.log('\n[TEST 3] Fetching weather forecast & AI advisory...');
    const weatherRes = await axios.post(`${BASE_URL}/weather/forecast`, {
      lat: 18.5204,
      lon: 73.8567
    }, config);
    console.log('✅ Weather Advisory SUCCESS!');
    console.log(`Current Temp: ${weatherRes.data.current.temp}°C | Conditions: ${weatherRes.data.current.conditions}`);
    console.log(`AI Sowing recommendation: ${weatherRes.data.recommendations.bestSowingDay}`);
  } catch (err) {
    console.error('❌ Weather Advisory FAILED:', err.response?.data || err.message);
  }

  // Test 4: Irrigation Recommendation
  try {
    console.log('\n[TEST 4] Fetching smart irrigation calculations...');
    const irrRes = await axios.post(`${BASE_URL}/irrigation/calculate`, {
      crop: 'Tomato',
      farmSize: 5.5,
      soilType: 'Loamy',
      soilMoisture: 35,
      temp: 32,
      rainProbability: 15
    }, config);
    console.log('✅ Irrigation Calculation SUCCESS!');
    console.log(`Water Requirement: ${irrRes.data.waterRequirement} Liters`);
    console.log(`Pump duration: ${irrRes.data.pumpRunningTime} | Savings: ${irrRes.data.waterSavingPercentage}%`);
  } catch (err) {
    console.error('❌ Irrigation FAILED:', err.response?.data || err.message);
  }

  // Test 5: Market Price Forecast
  try {
    console.log('\n[TEST 5] Fetching market prices & trend forecasting...');
    const marketRes = await axios.post(`${BASE_URL}/market/predict`, {
      crop: 'Tomato'
    }, config);
    console.log('✅ Market Forecast SUCCESS!');
    console.log(`Predicted Price: Rs. ${marketRes.data.prediction.predictedPrice}`);
    console.log(`Mandi Recommendation: ${marketRes.data.prediction.recommendation} (Market: ${marketRes.data.prediction.bestMarket})`);
  } catch (err) {
    console.error('❌ Market Forecast FAILED:', err.response?.data || err.message);
  }

  // Test 6: Soil Health Analysis
  try {
    console.log('\n[TEST 6] Verifying soil health diagnostic score...');
    const soilRes = await axios.post(`${BASE_URL}/soil/analyze`, {
      n: 65,
      p: 40,
      k: 160,
      ph: 6.8,
      organicCarbon: 0.9,
      crop: 'Tomato'
    }, config);
    console.log('✅ Soil Diagnostics SUCCESS!');
    console.log(`Soil health score: ${soilRes.data.healthScore}/100`);
    console.log(`Recommended fertilizer: ${soilRes.data.recommendedFertilizer}`);
  } catch (err) {
    console.error('❌ Soil Analysis FAILED:', err.response?.data || err.message);
  }

  // Test 7: Chatbot query
  try {
    console.log('\n[TEST 7] Testing multilingual AI chatbot advisor...');
    const chatRes = await axios.post(`${BASE_URL}/chatbot/ask`, {
      message: 'My tomato leaves are turning yellow.',
      language: 'mr'
    }, config);
    console.log('✅ Chatbot SUCCESS!');
    console.log(`Advisor Response: ${chatRes.data.reply.substring(0, 150)}...`);
  } catch (err) {
    console.error('❌ Chatbot FAILED:', err.response?.data || err.message);
  }

  console.log('\n--- ALL AGRIAI FULL-STACK API TESTS COMPLETED ---');
}

runTests();
