import { useState, useEffect, useRef } from 'react';

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize Web Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsListening(true);
        setTranscript('');
      };

      rec.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      console.warn('Web Speech API Recognition is not supported in this browser.');
    }
  }, []);

  const startListening = (lang = 'en-IN') => {
    if (!recognitionRef.current) return;
    
    // Map languages
    let langCode = 'en-IN';
    if (lang === 'hi') langCode = 'hi-IN';
    if (lang === 'mr') langCode = 'mr-IN';

    recognitionRef.current.lang = langCode;
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.warn('Already listening:', e.message);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const speak = (text, lang = 'en') => {
    if (!window.speechSynthesis) return;

    // Cancel any active speech first
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    let langCode = 'en-IN';
    if (lang === 'hi') langCode = 'hi-IN';
    if (lang === 'mr') langCode = 'mr-IN';

    utterance.lang = langCode;
    
    // Adjust rate and pitch for clarity
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  };

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    speak,
    isSupported: !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  };
};
