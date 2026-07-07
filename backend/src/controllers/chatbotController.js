const axios = require('axios');
const mongoose = require('mongoose');
const ChatHistory = require('../models/ChatHistory');
const localDb = require('../utils/localStorageHelper');

// Helper to provide context-aware local replies in preferred language
const getLocalBotReply = (message, lang, userContext) => {
  const query = message.toLowerCase();
  
  // English responses
  const EN_REPLIES = {
    yellow_leaves: `Yellowing of leaves (chlorosis) in tomatoes is usually caused by Nitrogen deficiency, iron deficiency, or early blight. Based on your profile, I recommend:
1. Soil check: Ensure you have added nitrogen-rich fertilizers (Urea or compost).
2. Water check: Yellowing can also be caused by overwatering, which suffocates roots. Ensure proper soil drainage.
3. Pest check: Look for aphids or whiteflies on leaf undersides. You can spray 5% Neem Seed Kernel Extract.`,
    irrigation: `Based on your crop (${userContext.primaryCrop || 'Sugarcane'}), soil type, and weather forecast:
* Today's weather indicates a moderate temperature with low rain probability. 
* Recommended action: You should irrigate today for approx ${userContext.farmSize * 15} minutes. However, if your soil feels damp up to 2 inches deep, you may postpone watering by 24 hours.`,
    mandi: `The highest mandi price for ${userContext.primaryCrop || 'Sugarcane'} in your state (${userContext.state}) is currently at Kolhapur APMC offering ₹3,450 per Ton. 
Local Pune APMC is at ₹3,200 per Ton, but transportation costs are much lower there (net profit: ₹3,120). I recommend selling at your local Pune Mandi for maximum net margins.`,
    fertilizer: `For your ${userContext.primaryCrop || 'Sugarcane'} crop in ${userContext.soilType || 'Black soil'}:
1. Base Dressing: Add 50 kg DAP and 25 kg MOP per acre.
2. Nitrogen Split: Apply 25 kg Urea at 30 days and 60 days after sowing.
3. Organic supplement: Add vermicompost (2 tons/acre) to improve organic carbon and soil water retention.`,
    default: `Hello! I am your AgriAI Assistant. I can help you with:
- Crop disease diagnostics (e.g. "My tomato leaves are turning yellow")
- Smart irrigation advice (e.g. "Should I irrigate today?")
- Mandi prices (e.g. "Which mandi gives the highest price?")
- Fertilizer schedules (e.g. "Which fertilizer should I use?")
Feel free to ask in English, Hindi, or Marathi!`
  };

  // Hindi responses
  const HI_REPLIES = {
    yellow_leaves: `टमाटर की पत्तियां पीली होने का मुख्य कारण नाइट्रोजन की कमी, लोहे की कमी या झुलसा (Blight) रोग हो सकता है। मेरे सुझाव:
1. मिट्टी की जांच करें: नाइट्रोजन युक्त खाद (यूरिया या जैविक कम्पोस्ट) डालें।
2. जल निकासी: अधिक पानी देने से भी जड़ें सड़ जाती हैं और पत्तियां पीली हो जाती हैं। जल निकासी सुनिश्चित करें।
3. कीट नियंत्रण: पत्ती के नीचे सफेद मक्खी या एफिड्स देखें। 5% नीम के तेल का छिड़काव करें।`,
    irrigation: `आपकी फसल (${userContext.primaryCrop || 'गन्ना'}), मिट्टी और मौसम के पूर्वानुमान के अनुसार:
* आज बारिश की संभावना कम है और धूप रहेगी।
* सुझाव: आपको आज लगभग ${userContext.farmSize * 15} मिनट के लिए सिंचाई करनी चाहिए। यदि मिट्टी में नमी है, तो 1 दिन रुकें।`,
    mandi: `आपके राज्य (${userContext.state}) में ${userContext.primaryCrop || 'गन्ना'} के लिए सबसे अधिक मंडी भाव कोल्हापुर मंडी में ₹3,450 प्रति टन है।
आपके स्थानीय पुणे मंडी में भाव ₹3,200 है, लेकिन वहां परिवहन खर्च बहुत कम है। शुद्ध लाभ के लिए स्थानीय मंडी बेहतर है।`,
    fertilizer: `आपके खेत में (${userContext.primaryCrop || 'गन्ना'}):
1. यूरिया और डीएपी का संतुलित प्रयोग करें। प्रति एकड़ 50 किलो डीएपी और 25 किलो पोटाश डालें।
2. जैविक विकल्प: मिट्टी की गुणवत्ता में सुधार के लिए केंचुआ खाद (वर्मीकम्पोस्ट) का प्रयोग करें।`,
    default: `नमस्कार! मैं आपका एग्रीएआई सहायक हूँ। मैं आपकी सहायता कर सकता हूँ:
- पत्तियां पीली होने या फसलों के रोगों पर (जैसे: "टमाटर की पत्तियां पीली हो रही हैं")
- सिंचाई के समय पर (जैसे: "क्या मुझे आज सिंचाई करनी चाहिए?")
- मंडी के दामों पर (जैसे: "कौन सी मंडी में सबसे ज्यादा दाम मिलेंगे?")
- उर्वरक या खाद के उपयोग पर (जैसे: "मुझे कौन सा खाद उपयोग करना चाहिए?")`
  };

  // Marathi responses
  const MR_REPLIES = {
    yellow_leaves: `टोमॅटोची पाने पिवळी पडण्याची मुख्य कारणे म्हणजे नायट्रोजनची कमतरता, लोहाची कमतरता किंवा करपा (Blight) रोग असू शकतात.
1. खत व्यवस्थापन: नायट्रोजनयुक्त खते (युरिया किंवा गांडूळ खत) जमिनीमध्ये टाका.
2. पाण्याचा निचरा: जास्त पाणी साचल्याने मुळे सडतात व पाने पिवळी पडतात. शेतात पाणी साचू देऊ नका.
3. कीड नियंत्रण: पानांच्या खाली पांढरी माशी तपासा. ५% निंबोळी अर्काची फवारणी करा.`,
    irrigation: `तुमचे पीक (${userContext.primaryCrop || 'ऊस'}), जमिनीचा प्रकार आणि हवामानाच्या अंदाजानुसार:
* आज पाऊस पडण्याची शक्यता कमी आहे.
* शिफारस: आज आपल्या शेताला सुमारे ${userContext.farmSize * 15} मिनिटे पाणी द्यावे. जमिनीमध्ये ओलावा असल्यास उद्या पाणी द्या.`,
    mandi: `तुमच्या राज्यामध्ये (${userContext.state}) ${userContext.primaryCrop || 'ऊस'} साठी कोल्हापूर कृषी उत्पन्न बाजार समिती (APMC) मध्ये सर्वाधिक ₹३,४५० प्रति टन दर आहे.
पुणे मंडी मध्ये दर ₹३,२०० आहे, पण तेथे वाहतूक खर्च कमी आहे. निव्वळ नफ्यासाठी स्थानिक बाजारपेठ निवडा.`,
    fertilizer: `तुमच्या ${userContext.primaryCrop || 'ऊस'} पिकासाठी:
1. पेरणीच्या वेळी ५० किलो डीएपी आणि २५ किलो पोटाश प्रति एकर द्या.
2. ३० दिवसांनी २५ किलो युरिया टाका.
3. सेंद्रिय पर्याय: जमिनीचा पोत सुधारण्यासाठी प्रति एकर २ टन गांडूळ खताचा वापर करा.`,
    default: `नमस्कार! मी आपला ॲग्रीएआय (AgriAI) शेती सल्लागार आहे. मी आपल्याला मदत करू शकतो:
- पीक रोग निदान (उदा: "टोमॅटोची पाने पिवळी पडत आहेत")
- सिंचन सल्ला (उदा: "मी आज पाणी द्यावे का?")
- बाजारभाव/मंडी दर (उदा: "कोणत्या बाजारात जास्त भाव मिळेल?")
- खत व्यवस्थापन (उदा: "मी कोणते खत वापरावे?")
तुम्ही मराठी, हिंदी किंवा इंग्रजीत प्रश्न विचारू शकता!`
  };

  const db = lang === 'hi' ? HI_REPLIES : lang === 'mr' ? MR_REPLIES : EN_REPLIES;

  if (query.includes('yellow') || query.includes('पीली') || query.includes('पिवळ')) {
    return db.yellow_leaves;
  }
  if (query.includes('water') || query.includes('irrigate') || query.includes('सिंचाई') || query.includes('पाणी') || query.includes('पाश')) {
    return db.irrigation;
  }
  if (query.includes('mandi') || query.includes('price') || query.includes('दाम') || query.includes('भाव') || query.includes('बाजारभाव')) {
    return db.mandi;
  }
  if (query.includes('fertilizer') || query.includes('urea') || query.includes('खाद') || query.includes('खत') || query.includes('उर्वरक')) {
    return db.fertilizer;
  }
  return db.default;
};

// @desc    Ask AI Chatbot a farming question
// @route   POST /api/chatbot/ask
// @access  Private
exports.askChatbot = async (req, res) => {
  const { message, language } = req.body;
  const lang = language || req.user.preferredLanguage || 'en';

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let replyText = '';

    // If Gemini key is set, hit Google Gemini API
    if (process.env.GEMINI_API_KEY) {
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        const systemPrompt = `You are AgriAI, an expert agricultural AI assistant helping farmers in India.
Farmer Profile:
Name: ${req.user.name}
State: ${req.user.state}, District: ${req.user.district}, Village: ${req.user.village}
Primary Crop: ${req.user.primaryCrop}
Farm Size: ${req.user.farmSize} Acres
Preferred Language: ${lang}

Answer the farmer's query clearly, empathetically and provide practical, organic and chemical remedies. Keep instructions structured with bullet points. Answer in the requested language: ${lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : 'English'}.`;

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            contents: [
              {
                role: 'user',
                parts: [
                  { text: `${systemPrompt}\n\nFarmer Query: ${message}` }
                ]
              }
            ]
          },
          { timeout: 8000 }
        );

        if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          replyText = response.data.candidates[0].content.parts[0].text;
        }
      } catch (geminiError) {
        console.warn('Gemini API call failed, falling back to local chat database:', geminiError.message);
        replyText = getLocalBotReply(message, lang, req.user);
      }
    } else {
      // Fallback local NLP response
      replyText = getLocalBotReply(message, lang, req.user);
    }

    // Save history
    if (isMongoConnected) {
      await ChatHistory.create({ userId: req.user._id, sender: 'user', message });
      await ChatHistory.create({ userId: req.user._id, sender: 'assistant', message: replyText });
    } else {
      localDb.saveItem('chat_history', { userId: req.user._id.toString(), sender: 'user', message });
      localDb.saveItem('chat_history', { userId: req.user._id.toString(), sender: 'assistant', message: replyText });
    }

    res.json({ reply: replyText });
  } catch (error) {
    console.error('Chatbot endpoint error:', error);
    res.status(500).json({ message: 'Server error processing chat request', error: error.message });
  }
};

// @desc    Get chatbot history
// @route   GET /api/chatbot/history
// @access  Private
exports.getChatHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let history;
    if (isMongoConnected) {
      history = await ChatHistory.find({ userId: req.user._id }).sort({ createdAt: 1 });
    } else {
      const allHistory = localDb.readData('chat_history');
      history = allHistory
        .filter(c => c.userId === req.user._id.toString())
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
    res.json(history);
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ message: 'Server error retrieving chat history' });
  }
};

// @desc    Clear chatbot history
// @route   DELETE /api/chatbot/history
// @access  Private
exports.clearChatHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    if (isMongoConnected) {
      await ChatHistory.deleteMany({ userId: req.user._id });
    } else {
      const allHistory = localDb.readData('chat_history');
      const filtered = allHistory.filter(c => c.userId !== req.user._id.toString());
      localDb.writeData('chat_history', filtered);
    }
    res.json({ message: 'Chat history cleared successfully' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ message: 'Server error clearing chat history' });
  }
};
