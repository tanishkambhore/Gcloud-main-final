import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSpeech } from '../hooks/useSpeech';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Trash2,
  Play,
  CheckCircle,
  HelpCircle,
  Volume
} from 'lucide-react';

const ChatbotAdvisor = () => {
  const { user } = useAuth();
  const { isListening, transcript, startListening, stopListening, speak, isSupported } = useSpeech();
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle live transcript updating input text
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const fetchHistory = async () => {
    try {
      const res = await API.get('/chatbot/history');
      if (res.data.length === 0) {
        // Add welcome message
        const welcome = getWelcomeMessage(user?.preferredLanguage || 'en');
        setMessages([{ sender: 'assistant', message: welcome, createdAt: new Date().toISOString() }]);
      } else {
        setMessages(res.data);
      }
    } catch (err) {
      console.warn('Failed to load chat history:', err.message);
    }
  };

  const getWelcomeMessage = (lang) => {
    if (lang === 'hi') {
      return `नमस्कार! मैं आपका एग्रीएआई शेती सहायक हूँ। मैं आपकी फसल की देखभाल, सिंचन, उर्वरक (खाद) और मंडी के दामों से जुड़े प्रश्नों का उत्तर दे सकता हूँ। पूछने के लिए माइक बटन दबाएं या टाइप करें!`;
    }
    if (lang === 'mr') {
      return `नमस्कार! मी आपला ॲग्रीएआय शेती सल्लागार आहे. मी आपल्या पिकाची काळजी, सिंचन, खते आणि बाजारभावांशी संबंधित प्रश्नांची उत्तरे देऊ शकतो. विचारण्यासाठी खालील माइक बटन दाबा किंवा टाईप करा!`;
    }
    return `Hello! I am your AgriAI Advisor. I can help you with crop diseases, irrigation volumes, fertilizer dosages, or mandi prices. Click the microphone button or type below to ask!`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    setInputText('');
    const userMsg = { sender: 'user', message: text, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await API.post('/chatbot/ask', {
        message: text,
        language: user?.preferredLanguage || 'en'
      });

      const replyMsg = { sender: 'assistant', message: res.data.reply, createdAt: new Date().toISOString() };
      setMessages((prev) => [...prev, replyMsg]);
      
      // Auto-read response aloud if enabled
      if (autoSpeak) {
        speak(res.data.reply, user?.preferredLanguage || 'en');
      }
    } catch (err) {
      console.error(err);
      const errorMsg = { sender: 'assistant', message: 'Failed to process chat query.', createdAt: new Date().toISOString() };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!confirm('Are you sure you want to clear chat history?')) return;
    try {
      await API.delete('/chatbot/history');
      setMessages([{ sender: 'assistant', message: getWelcomeMessage(user?.preferredLanguage || 'en'), createdAt: new Date().toISOString() }]);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(user?.preferredLanguage || 'en');
    }
  };

  const handleSpeak = (text) => {
    speak(text, user?.preferredLanguage || 'en');
  };

  const sampleQuestions = {
    en: [
      'My tomato leaves are turning yellow.',
      'Should I irrigate today?',
      'Which mandi gives the highest price?'
    ],
    hi: [
      'टमाटर की पत्तियां पीली हो रही हैं।',
      'क्या मुझे आज सिंचाई करनी चाहिए?',
      'मंडी में सबसे ज्यादा दाम कहां मिलेंगे?'
    ],
    mr: [
      'टोमॅटोची पाने पिवळी पडत आहेत.',
      'मी आज पाणी द्यावे का?',
      'कोणत्या बाजारात जास्त भाव मिळेल?'
    ]
  };

  const activeSamples = sampleQuestions[user?.preferredLanguage || 'en'] || sampleQuestions.en;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
            <MessageSquare className="w-7 h-7 mr-2 text-primary-500" />
            AI Farming Advisor Chatbot
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Talk to our AI bot for real-time agricultural advisories in English, Hindi, and Marathi.
          </p>
        </div>
        <div className="flex space-x-3 mt-3 sm:mt-0">
          <button
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`flex items-center space-x-1.5 px-3 py-2 border rounded-xl text-xs font-semibold transition-all ${
              autoSpeak
                ? 'bg-primary-100 text-primary-700 border-primary-500/20'
                : 'text-gray-500 border-gray-500/10 hover:bg-gray-100'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>Auto Read Aloud: {autoSpeak ? 'On' : 'Off'}</span>
          </button>
          <button
            onClick={handleClear}
            className="flex items-center space-x-1.5 px-3 py-2 border border-red-500/20 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-500/5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left sidebar: sample questions template cards */}
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <HelpCircle className="w-4 h-4 mr-1.5 text-primary-500" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {activeSamples.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-3 border border-primary-500/10 hover:border-primary-500/35 rounded-xl bg-white/20 hover:bg-primary-500/5 text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-semibold transition-all hover:-translate-y-0.5 duration-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right chat interface */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          <div className="glass-card bg-white/50 dark:bg-[#07190f]/50 h-[65vh] flex flex-col justify-between overflow-hidden">
            {/* Messages box */}
            <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4">
              {messages.map((m, idx) => {
                const isUser = m.sender === 'user';
                return (
                  <div
                    key={idx}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-4 rounded-2xl relative group ${
                        isUser
                          ? 'bg-gradient-to-r from-primary-600 to-emerald-500 text-white rounded-tr-none'
                          : 'bg-white dark:bg-black/20 border border-primary-500/10 text-gray-800 dark:text-gray-200 rounded-tl-none'
                      }`}
                    >
                      <p className="text-xs md:text-sm whitespace-pre-line leading-relaxed font-medium">{m.message}</p>
                      
                      {/* Speaker controls next to AI text */}
                      {!isUser && (
                        <button
                          onClick={() => handleSpeak(m.message)}
                          className="absolute bottom-2 right-2 p-1 bg-primary-100 hover:bg-primary-200 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 rounded-md transition-opacity"
                        >
                          <Volume className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-black/20 border border-primary-500/10 p-4 rounded-2xl rounded-tl-none flex space-x-2 items-center">
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full animate-bounce"></div>
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="p-4 border-t border-primary-500/10 bg-primary-50/10">
              <div className="flex items-center space-x-2">
                {/* Speech to text microphone button */}
                {isSupported && (
                  <button
                    onClick={toggleMic}
                    className={`p-3 rounded-xl border text-white transition-all shadow-md active:scale-95 ${
                      isListening
                        ? 'bg-red-500 border-red-600 listening-pulse'
                        : 'bg-primary-600 border-primary-700 hover:bg-primary-700'
                    }`}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isListening ? 'Listening... Speak now...' : 'Type your question here...'}
                  className="flex-1 px-4 py-3 bg-white dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                />

                <button
                  onClick={() => handleSend()}
                  className="p-3 bg-gradient-to-r from-primary-600 to-emerald-500 hover:shadow text-white rounded-xl active:scale-95 transition-all outline-none"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotAdvisor;
