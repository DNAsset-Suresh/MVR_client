import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  IconMicrophone,
  IconClose,
  IconSpeaker,
  IconSpeakerMute,
  IconTrash,
  IconAlertCircle,
  IconSparkle
} from '../Icons';
import { AudioWaveform } from './AudioWaveform';
import './VoiceAssistant.css';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:5000';

const formatCurrentTime = () => {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const GREETINGS = {
  'ta-IN': 'வணக்கம்! நான் உங்கள் MVR JARVIS தமிழ் குரல் AI உதவியாளர். பேசுங்கள், நான் உங்களுக்கு பதிலளிக்கிறேன்.',
  'en-US': 'Welcome! I am MVR JARVIS, your AI voice assistant. Feel free to speak or ask about speaking topics, availability, or session bookings.'
};

const QUICK_PROMPTS = {
  'ta-IN': [
    { label: '🎤 MVR யார்?', prompt: 'MVR யார்?' },
    { label: '📚 MVR எழுதிய நூல்கள்', prompt: 'அவர் எழுதிய புத்தகங்கள் என்னென்ன?' },
    { label: '🏆 பெற்ற விருதுகள்', prompt: 'அவர் பெற்ற விருதுகள் என்ன?' },
    { label: '🤝 சமூக சேவைகள்', prompt: 'அவருடைய சமூக சேவைகள் என்ன?' },
    { label: '🏠 முகப்புப் பக்கம்', prompt: 'Jarvis, முகப்புப் பக்கத்தைத் திற', section: '#hero' },
    { label: '📚 புத்தகங்கள் வாங்க', prompt: 'Jarvis, ஆன்லைன் புத்தகப் பிரிவைத் திற', section: '#bookstore' },
    { label: '🎯 சேவைகள்', prompt: 'சேவைகள் பிரிவுக்குச் செல்', section: '#services' },
    { label: '📅 நேர அட்டவணை', prompt: 'நேர அட்டவணையைக் காட்டு', section: '#availability' },
    { label: '✍️ அமர்வு முன்பதிவு', prompt: 'முன்பதிவு பக்கத்திற்குச் செல்', section: '#booking' },
    { label: '📞 தொடர்பு விபரம்', prompt: 'தொடர்பு பிரிவைத் திற', section: '#contact' },
    { label: '💡 வலைத்தள விபரம்', prompt: 'இந்த வலைத்தளத்தில் என்னென்ன உள்ளன?' }
  ],
  'en-US': [
    { label: '🎤 Who is MVR?', prompt: 'Who is MVR?' },
    { label: '📚 Books Authored', prompt: 'Which books has he written?' },
    { label: '🏆 Awards Conferred', prompt: 'What awards has he received?' },
    { label: '🤝 Social Service', prompt: 'Tell me about his social service.' },
    { label: '🏠 Open Home', prompt: 'Jarvis, open the home page', section: '#hero' },
    { label: '📚 Buy Books Online', prompt: 'Jarvis, open online book purchase', section: '#bookstore' },
    { label: '🎯 Services', prompt: 'Open services section', section: '#services' },
    { label: '📅 Availability', prompt: 'Show me availability', section: '#availability' },
    { label: '✍️ Booking', prompt: 'Go to the booking page', section: '#booking' },
    { label: '📞 Contact Details', prompt: 'Open the contact page', section: '#contact' },
    { label: '💡 Website Overview', prompt: 'What is available on this website?' }
  ]
};

const VALID_SECTION_ANCHORS = [
  '#hero',
  '#achievements',
  '#services',
  '#bookstore',
  '#events',
  '#availability',
  '#booking',
  '#media',
  '#about',
  '#contact'
];

export const VoiceAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Assistant states: 'idle' | 'listening' | 'processing' | 'speaking' | 'error'
  const [status, setStatus] = useState('idle');
  // Language mode: 'ta-IN' | 'en-US'
  const [language, setLanguage] = useState('ta-IN');
  const [inputText, setInputText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [latestResponse, setLatestResponse] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const [continuousMode, setContinuousMode] = useState(true); // Gemini Live hands-free conversation mode
  const [showHistory, setShowHistory] = useState(false); // Toggle transcript view
  const [bookingDraft, setBookingDraft] = useState(null); // Active dynamic voice booking draft
  const bookingDraftRef = useRef(null);

  // Deriving browser capabilities
  const sttSupported = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ttsSupported = typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined';

  const initialGreeting = {
    id: 1,
    sender: 'assistant',
    text: GREETINGS[language] || GREETINGS['ta-IN'],
    time: 'Now'
  };

  const [messages, setMessages] = useState([initialGreeting]);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const panelRef = useRef(null);
  const activeAudioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const ttsAbortControllerRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const continuousRestartTimerRef = useRef(null);
  const isContinuousActiveRef = useRef(continuousMode);
  // Track navigation history to support "Go back to the previous section"
  const navigationHistoryRef = useRef([]);
  const startListeningRef = useRef(null);

  // Helper to determine the section currently closest to top of viewport
  const getCurrentSectionAnchor = useCallback(() => {
    if (typeof document === 'undefined') return '#hero';
    let bestSection = '#hero';
    let minDistance = Infinity;
    VALID_SECTION_ANCHORS.forEach((id) => {
      const el = document.querySelector(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - 80);
        if (dist < minDistance) {
          minDistance = dist;
          bestSection = id;
        }
      }
    });
    return bestSection;
  }, []);

  // Safe client-side execution of assistant actions (Page navigation & scrolling)
  const performClientAction = useCallback((action) => {
    if (!action || typeof action !== 'object') return false;

    const actionType = action.type || action.name || action.action;

    // Cart and Checkout voice interaction
    if (actionType === 'showCart' || action.action === 'showCart') {
      const el = document.querySelector('#bookstore');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.dispatchEvent(new CustomEvent('mvr_open_cart'));
      return true;
    }

    if (actionType === 'proceedToCheckout' || action.action === 'proceedToCheckout') {
      const el = document.querySelector('#bookstore');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.dispatchEvent(new CustomEvent('mvr_open_checkout'));
      return true;
    }

    // Dynamic Voice Booking Confirmation
    if (actionType === 'bookingConfirmed') {
      const ref = action.referenceCode;
      try {
        const stored = JSON.parse(localStorage.getItem('mvr_booking_inquiries') || '[]');
        const newRecord = {
          referenceCode: ref,
          serviceType: action.booking?.service_type || 'Corporate Workshops',
          eventDate: action.booking?.event_date || '2026-11-20',
          preferredSlot: action.booking?.preferred_slot || 'First Slot',
          eventFormat: action.booking?.event_format || 'In-Person Address',
          audienceSize: action.booking?.audience_size || '100 - 500 Attendees',
          organizerName: action.booking?.organizer_name || 'Coordinator',
          email: action.booking?.email || 'coordinator@event.com',
          phone: action.booking?.phone || '',
          organization: action.booking?.organization || 'Organization',
          city: action.booking?.city || '',
          themeNotes: 'Voice Assistant Booking',
          status: 'Confirmed',
          createdAt: new Date().toISOString()
        };
        const updated = [newRecord, ...stored.filter((i) => i.referenceCode !== ref)].slice(0, 50);
        localStorage.setItem('mvr_booking_inquiries', JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent('mvr-bookings-updated', { detail: updated }));
      } catch (e) {
        console.warn('Could not cache voice booking in localStorage:', e);
      }
      const el = document.querySelector('#booking');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }

    // 1. Safe section navigation
    if (actionType === 'navigate_to_page' || actionType === 'navigate' || action.targetSection) {
      const target = action.targetSection || action.section;
      if (!target || !VALID_SECTION_ANCHORS.includes(target)) {
        console.warn('[Jarvis Navigation]: Invalid or disallowed target section:', target);
        return false;
      }

      // Record current section in history before moving
      const current = getCurrentSectionAnchor();
      if (current && current !== target) {
        navigationHistoryRef.current.push(current);
        if (navigationHistoryRef.current.length > 20) {
          navigationHistoryRef.current.shift();
        }
      }

      const targetEl = document.querySelector(target);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetEl.classList.remove('section-jarvis-nav-focus');
        void targetEl.offsetWidth; // Force reflow for animation restart
        targetEl.classList.add('section-jarvis-nav-focus');
        setTimeout(() => {
          targetEl.classList.remove('section-jarvis-nav-focus');
        }, 2500);
        return true;
      }
      return false;
    }

    // 2. Safe scroll page control
    if (actionType === 'scrollPage' || actionType === 'scroll_page') {
      const direction = action.direction;
      if (direction === 'top') {
        const current = getCurrentSectionAnchor();
        if (current) navigationHistoryRef.current.push(current);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (direction === 'bottom') {
        const current = getCurrentSectionAnchor();
        if (current) navigationHistoryRef.current.push(current);
        window.scrollTo({ top: document.documentElement.scrollHeight || document.body.scrollHeight, behavior: 'smooth' });
        return true;
      }
      if (direction === 'previous' || direction === 'back') {
        const previousTarget = navigationHistoryRef.current.pop();
        if (previousTarget) {
          const prevEl = document.querySelector(previousTarget);
          if (prevEl) {
            prevEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            prevEl.classList.remove('section-jarvis-nav-focus');
            void prevEl.offsetWidth;
            prevEl.classList.add('section-jarvis-nav-focus');
            setTimeout(() => {
              prevEl.classList.remove('section-jarvis-nav-focus');
            }, 2500);
            return true;
          }
        }
        // Fallback: If no section in history, scroll to top safely
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
    }

    return false;
  }, [getCurrentSectionAnchor]);

  // Keep continuous mode ref in sync
  useEffect(() => {
    isContinuousActiveRef.current = continuousMode;
  }, [continuousMode]);

  // Stop all active audio, recognition, recording, and pending timers
  const stopAllAudio = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (continuousRestartTimerRef.current) {
      clearTimeout(continuousRestartTimerRef.current);
      continuousRestartTimerRef.current = null;
    }

    // 1. Abort SpeechRecognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    // 2. Stop MediaRecorder & mic tracks
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // ignore
      }
      mediaStreamRef.current = null;
    }

    // 3. Stop HTML5 Audio playback
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current.src = '';
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }

    // 4. Cancel browser SpeechSynthesis
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    // 5. Abort in-flight network request
    if (ttsAbortControllerRef.current) {
      try {
        ttsAbortControllerRef.current.abort();
      } catch {
        // ignore
      }
      ttsAbortControllerRef.current = null;
    }

    setStatus((prev) => (prev === 'listening' || prev === 'speaking' ? 'idle' : prev));
  }, []);

  const handleClose = useCallback(() => {
    stopAllAudio();
    setIsOpen(false);
  }, [stopAllAudio]);

  const handleOpen = () => {
    setIsOpen(true);
    setErrorMessage(null);
    if (!latestResponse) {
      setLatestResponse(GREETINGS[language] || GREETINGS['ta-IN']);
    }
    // Auto-turn ON Voice Assistant (start listening) when opened
    setTimeout(() => {
      if (startListeningRef.current) {
        startListeningRef.current();
      }
    }, 350);
  };

  // Hero entry point opens Jarvis; microphone starts only through its existing control.
  useEffect(() => {
    const openFromHero = () => { setIsOpen(true); setErrorMessage(null); };
    window.addEventListener('mvr-open-jarvis', openFromHero);
    return () => window.removeEventListener('mvr-open-jarvis', openFromHero);
  }, []);

  // Keyboard accessibility: Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  // Check backend health and voice capabilities
  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/assistant/health`, {
          signal: AbortSignal.timeout(2500)
        });
        if (res.ok && isMounted) {
          const data = await res.json();
          setBackendStatus(data.status === 'initialized' ? 'online' : 'offline');
        } else if (isMounted) {
          setBackendStatus('offline');
        }
      } catch {
        if (isMounted) {
          setBackendStatus('offline');
        }
      }
    };

    checkBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  // Warm up Speech Synthesis Voices if supported
  useEffect(() => {
    if (!ttsSupported || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.getVoices();
  }, [ttsSupported]);



  // Play base64 MP3 synthesized audio safely
  const playAudioContent = useCallback((base64Audio) => {
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    try {
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      activeAudioRef.current = audio;

      audio.onplay = () => {
        setStatus('speaking');
      };

      audio.onended = () => {
        setStatus('idle');
        activeAudioRef.current = null;

        // Gemini Live Continuous Mode: Auto-rearm listening after speech ends
        if (isContinuousActiveRef.current && isOpen) {
          continuousRestartTimerRef.current = setTimeout(() => {
            if (startListeningRef.current) {
              startListeningRef.current();
            }
          }, 600);
        }
      };

      audio.onerror = (e) => {
        console.warn('[Audio playback error]:', e);
        setStatus('idle');
        activeAudioRef.current = null;
      };

      audio.play().catch((err) => {
        console.warn('[Audio play() interrupted]:', err.message);
        setStatus('idle');
        activeAudioRef.current = null;
      });
    } catch (err) {
      console.warn('[Audio initialization failed]:', err);
      setStatus('idle');
    }
  }, [isOpen]);

  // Text-To-Speech Speech Synthesis (Cloud Neural TTS with Web Speech Fallback)
  const speakText = useCallback(async (text, explicitLang = null) => {
    if (!text || typeof text !== 'string' || !text.trim()) {
      return;
    }

    stopAllAudio();
    setStatus('speaking');

    const langToUse = explicitLang || language;

    // 1. Try Google Cloud TTS via Backend endpoint if backend is online
    if (backendStatus === 'online') {
      try {
        const abortCtrl = new AbortController();
        ttsAbortControllerRef.current = abortCtrl;

        const res = await fetch(`${API_BASE_URL}/api/assistant/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: text.slice(0, 950),
            language: langToUse,
            gender: 'FEMALE'
          }),
          signal: abortCtrl.signal
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.audioContent) {
            playAudioContent(data.audioContent);
            return;
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('[Cloud TTS call failed, falling back to Web Speech]:', err.message);
        } else {
          return;
        }
      }
    }

    // 2. Client-side Fallback: Browser Web SpeechSynthesis
    if (ttsSupported && typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();

        if (langToUse === 'en-US') {
          const englishVoice = voices.find(
            (v) => v.lang === 'en-US' || v.lang.startsWith('en')
          );
          if (englishVoice) {
            utterance.voice = englishVoice;
            utterance.lang = 'en-US';
          } else {
            utterance.lang = 'en-US';
          }
        } else {
          utterance.lang = 'ta-IN';
          const tamilVoice = voices.find(
            (v) => v.lang === 'ta-IN' || v.lang.startsWith('ta') || v.name.toLowerCase().includes('tamil')
          );
          if (tamilVoice) {
            utterance.voice = tamilVoice;
          } else {
            const indianVoice = voices.find((v) => v.lang === 'en-IN' || v.lang.includes('IN'));
            if (indianVoice) utterance.voice = indianVoice;
          }
        }

        utterance.rate = 0.95;
        utterance.pitch = 1.0;

        utterance.onstart = () => setStatus('speaking');
        utterance.onend = () => {
          setStatus('idle');
          if (isContinuousActiveRef.current && isOpen) {
            continuousRestartTimerRef.current = setTimeout(() => {
              if (startListeningRef.current) {
                startListeningRef.current();
              }
            }, 600);
          }
        };
        utterance.onerror = () => setStatus('idle');

        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        setStatus('idle');
      }
    }

    setStatus('idle');
  }, [backendStatus, ttsSupported, stopAllAudio, playAudioContent, isOpen, language]);

  // Handle sending message to Backend Gemini AI Orchestrator
  const handleSendMessage = useCallback(async (customText = null) => {
    const textToSend = (customText !== null ? customText : inputText).trim();
    if (!textToSend) return;

    stopAllAudio();
    setLiveTranscript('');
    setInputText('');
    setStatus('processing');
    setErrorMessage(null);

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      time: formatCurrentTime()
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      // Prepare multi-turn history
      const historyToSend = messages
        .filter((m) => m.sender === 'user' || m.sender === 'assistant')
        .slice(-8)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text || ''
        }));

      const response = await fetch(`${API_BASE_URL}/api/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language,
          history: historyToSend,
          bookingDraft: bookingDraftRef.current,
          includeAudio: true
        }),
        signal: AbortSignal.timeout(12000)
      });

      if (response.ok) {
        const data = await response.json();
        const isGemini = data.meta?.provider === 'google_gemini';
        const replyText = data.reply?.text || (language === 'en-US' ? data.reply?.english : data.reply?.tamil) || '';

        // Synchronize booking draft
        if (data.bookingDraft !== undefined) {
          setBookingDraft(data.bookingDraft);
          bookingDraftRef.current = data.bookingDraft;
        } else if (data.action?.type === 'bookingConfirmed' || data.action?.type === 'bookingCancelled') {
          setBookingDraft(null);
          bookingDraftRef.current = null;
        }

        // If backend requested safe navigation or scroll action, trigger client action
        if (data.action) {
          performClientAction(data.action);
        }

        const assistantMsg = {
          id: Date.now() + 1,
          sender: 'assistant',
          text: replyText,
          isGemini,
          geminiModel: data.meta?.model,
          isDevMode: !isGemini,
          time: formatCurrentTime()
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setLatestResponse(replyText);
        setBackendStatus('online');

        // Speech-to-Speech: If server returned base64 audio, play immediately
        if (data.audio?.audioContent) {
          playAudioContent(data.audio.audioContent);
          return;
        }

        // Otherwise synthesize audio via client TTS fallback
        if (replyText) {
          speakText(replyText, language);
        } else {
          setStatus('idle');
        }
        return;
      }
    } catch (err) {
      console.warn('[Gemini AI Voice API Fallback]:', err.message);
      setBackendStatus('offline');
    }

    // Graceful offline fallback in English or Tamil with grounded actions
    setTimeout(() => {
      let replyText = '';
      const lower = textToSend.toLowerCase();

      // Check for navigation & scroll intents offline
      if (lower.includes('home') || lower.includes('முகப்பு') || lower.includes('hero') || lower.includes('top of the page') || lower.includes('scroll to the top') || lower.includes('scroll to top')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#hero' });
        replyText = language === 'en-US'
          ? 'Sure, opening the Home page now.'
          : 'நிச்சயமாக, முகப்புப் பக்கத்தைத் திறக்கிறேன்.';
      } else if (lower.includes('booking') || lower.includes('book') || lower.includes('முன்பதிவு') || lower.includes('appointment')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#booking' });
        replyText = language === 'en-US'
          ? 'Navigating to the booking section now.'
          : 'முன்பதிவு பிரிவுக்கு நகர்கிறேன்.';
      } else if (lower.includes('availability') || lower.includes('available') || lower.includes('அட்டவணை') || lower.includes('slot') || lower.includes('calendar')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#availability' });
        replyText = language === 'en-US'
          ? 'Here is the speaking availability calendar.'
          : 'பேசும் நேர அட்டவணையைக் காட்டுகிறேன்.';
      } else if (lower.includes('service') || lower.includes('சேவை') || lower.includes('சேவைகள்') || lower.includes('workshop')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#services' });
        replyText = language === 'en-US'
          ? 'Opening the services section.'
          : 'சேவைகள் பிரிவைத் திறக்கிறேன்.';
      } else if (lower.includes('achievement') || lower.includes('metric') || lower.includes('stats') || lower.includes('சாதனை')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#achievements' });
        replyText = language === 'en-US'
          ? 'Showing the key achievements and career milestones.'
          : 'முக்கிய சாதனைகள் மற்றும் மைல்கற்களைக் காட்டுகிறேன்.';
      } else if (lower.includes('event') || lower.includes('நிகழ்வு')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#events' });
        replyText = language === 'en-US'
          ? 'Opening the upcoming events and speaking timeline.'
          : 'வரவிருக்கும் நிகழ்வுகள் அட்டவணையைத் திறக்கிறேன்.';
      } else if (lower.includes('ezhuth') || lower.includes('written') || (lower.includes('book') && (lower.includes('mvr') || lower.includes('he') || lower.includes('author')))) {
        replyText = language === 'en-US'
          ? 'According to the supplied profile, MVR has authored: Oru Nimidak Kadhai (Parts 1 & 2), Oru Nimidak Kavithai, Kaathirungal Kaadhalippom, Kadhaippoma, and Vizhumun Ezhumin.'
          : 'MVR அவர்கள் எழுதிய நூல்கள்: ஒரு நிமிடக் கதை (பாகம் 1 & 2), ஒரு நிமிடக் கவிதை, காத்திருங்கள் காதலிப்போம், கதைப்போமா, மற்றும் விழுமுன் எழுமின்.';
      } else if (lower.includes('award') || lower.includes('விருது') || lower.includes('virudhu')) {
        replyText = language === 'en-US'
          ? 'MVR has received numerous prestigious awards: Tamil Maamani (Tamil Development Dept), Comedy King (Vijay TV), Asathal Mannan (Sun TV), Tamil Ilaval, Tamil Thendral, 60 Nodi Arasan, Ilaya Bharathi, Tamil Nadhi, and Tamil Karpagatharu.'
          : 'MVR பெற்ற முக்கிய விருதுகள்: தமிழ்மாமணி (தமிழ் வளர்ச்சித் துறை), காமெடி கிங் (விஜய் டிவி), அசத்தல் மன்னன் (சன் டிவி), தமிழ் இளவல், தமிழ்த் தென்றல், 60 நொடி அரசன், இளைய பாரதி, தமிழ் நதி, மற்றும் தமிழ்க் கற்பகத்தரு.';
      } else if (lower.includes('study') || lower.includes('education') || lower.includes('கல்வி') || lower.includes('bca') || lower.includes('padich')) {
        replyText = language === 'en-US'
          ? 'MVR completed his schooling at Muthu Thevar Mukkulathor Higher Secondary School in Thirupparankundram, and earned his BCA degree from The Madura College, Madurai.'
          : 'MVR அவர்களின் பள்ளிப்படிப்பு திருப்பரங்குன்றம் முத்து தேவர் முக்குலத்தோர் மேல்நிலைப்பள்ளியிலும், கல்லூரிப்படிப்பு மதுரை கல்லூரியில் BCA கணினிப் பயன்பாட்டியல் பட்டமாகவும் அமைந்தது.';
      } else if (lower.includes('social') || lower.includes('service') || lower.includes('ஈதல்') || lower.includes('eedhal') || lower.includes('தூய்மைப்') || lower.includes('temple') || lower.includes('திருக்கோயில்') || lower.includes('கோயில்')) {
        replyText = language === 'en-US'
          ? 'Through Eedhal Foundation, MVR provides daily midday meals to Panchayat union sanitation workers. He is also actively dedicated to ancient temple preservation across Tamil Nadu.'
          : 'ஈதல் அறக்கட்டளை மூலம் தூய்மைப் பணியாளர்களுக்கு தினமும் மதிய உணவு வழங்கி வருகிறார். மேலும் தமிழக பழமையான திருக்கோயில்கள் பாதுகாப்பு மற்றும் மறுசீரமைப்புப் பணிகளில் தீவிரமாக ஈடுபட்டு வருகிறார்.';
      } else if (lower.includes('who is') || lower.includes('யார்') || (lower.includes('mvr') && (lower.includes('about') || lower.includes('pathi') || lower.includes('profile')))) {
        replyText = language === 'en-US'
          ? 'Madurai V. Ramakrishnan (MVR) from Madurai is a leading motivational speaker, life counselor, author, Tamil researcher, film lyricist, and social activist.'
          : 'மதுரை வெ. இராமகிருஷ்ணன் அவர்கள் மதுரையைச் சேர்ந்த முன்னணித் தன்னம்பிக்கைப் பேச்சாளர், வாழ்வியல் ஆலோசகர், எழுத்தாளர், தமிழ் ஆய்வாளர், திரைப்பாடலாசிரியர் மற்றும் சமூகச் செயல்பாட்டாளர் ஆவார்.';
      } else if (lower.includes('open about') || lower.includes('go to about') || lower.includes('about section') || lower.includes('about page') || lower.includes('அபௌட்')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#about' });
        replyText = language === 'en-US'
          ? 'Taking you to the about section.'
          : 'எங்களைப் பற்றிய விவரப் பகுதிக்கு அழைத்துச் செல்கிறேன்.';
      } else if (lower.includes('contact') || lower.includes('தொடர்பு') || lower.includes('phone') || lower.includes('email') || lower.includes('office')) {
        performClientAction({ type: 'navigate_to_page', targetSection: '#contact' });
        replyText = language === 'en-US'
          ? 'Opening the contact page.'
          : 'தொடர்பு பிரிவைத் திறக்கிறேன்.';
      } else if (lower.includes('scroll to the bottom') || lower.includes('scroll to bottom') || lower.includes('bottom') || lower.includes('கீழே')) {
        performClientAction({ type: 'scrollPage', direction: 'bottom' });
        replyText = language === 'en-US'
          ? 'Scrolling to the bottom of the page.'
          : 'பக்கத்தின் கீழே நகர்கிறேன்.';
      } else if (lower.includes('previous section') || lower.includes('go back') || lower.includes('முந்தைய')) {
        performClientAction({ type: 'scrollPage', direction: 'previous' });
        replyText = language === 'en-US'
          ? 'Returning to the previous section.'
          : 'முந்தைய பகுதிக்குத் திரும்புகிறேன்.';
      } else if (lower.includes('what is available') || lower.includes('overview') || lower.includes('என்னென்ன உள்ளன')) {
        replyText = language === 'en-US'
          ? 'On InspireUp, you can explore: 1. Speaking Services & Workshops, 2. Speaking Calendar & Availability, 3. Verified Session Booking, 4. Speaker Bio & Achievements, and 5. Direct Contact Channels.'
          : 'InspireUp தளத்தில் உள்ளவை: 1. முதன்மை உரைச் சேவைகள், 2. பேசும் நேர அட்டவணை, 3. பாதுகாப்பான அமர்வு முன்பதிவு, 4. சாதனைகள் மற்றும் சுயவிவரம், 5. நேரடி தொடர்பு விவரங்கள்.';
      } else if (lower.includes('explain') || lower.includes('content') || lower.includes('விளக்கு')) {
        replyText = language === 'en-US'
          ? 'This website represents MVR InspireUp - offering professional motivational addresses, youth empowerment programs, corporate leadership workshops, live calendar availability, and verified booking inquiries.'
          : 'இந்த வலைத்தளம் MVR InspireUp-ன் அதிகாரப்பூர்வ பக்கமாகும். தலைமைத்துவப் பட்டறைகள், இளைஞர் ஊக்க உரைகள், நேரலை அமர்வு அட்டவணை மற்றும் பாதுகாப்பான முன்பதிவு ஆகியவற்றை வழங்குகிறது.';
      } else {
        replyText = language === 'en-US'
          ? 'I am MVR JARVIS. You can ask me to open pages like home, booking, services, availability, or contact, or ask questions about our speaking programs.'
          : 'வணக்கம்! நான் உங்கள் தமிழ் குரல் AI உதவியாளர். முகப்பு, முன்பதிவு, சேவைகள், நேர அட்டவணை, அல்லது தொடர்பு பிரிவுகளைத் திறக்க என்னிடம் கூறலாம்.';
      }

      const assistantMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: replyText,
        isDevMode: true,
        time: formatCurrentTime()
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setLatestResponse(replyText);
      speakText(replyText, language);
    }, 300);
  }, [inputText, messages, playAudioContent, speakText, stopAllAudio, language, performClientAction]);

  // Cloud Speech-to-Text invocation fallback
  const handleCloudTranscription = useCallback(async (audioBlob, mimeType) => {
    setStatus('processing');
    setErrorMessage(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = reader.result;
        if (!base64Audio || typeof base64Audio !== 'string') {
          setStatus('idle');
          return;
        }

        try {
          const format = mimeType?.includes('ogg') ? 'audio/ogg' : 'audio/webm';
          const res = await fetch(`${API_BASE_URL}/api/assistant/voice`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audio: base64Audio,
              format,
              language
            }),
            signal: AbortSignal.timeout(10000)
          });

          const data = await res.json();
          if (res.ok && data.success && data.transcript) {
            setLiveTranscript(data.transcript);
            // S2S: Automatically trigger Gemini response with transcribed speech
            handleSendMessage(data.transcript);
          } else {
            setStatus('idle');
            if (data.message) {
              setErrorMessage(data.message);
            }
          }
        } catch (err) {
          console.warn('[Cloud STT fetch failed]:', err);
          setStatus('idle');
          setErrorMessage('Voice recognition timed out. Please speak again or type your query.');
        }
      };
      reader.readAsDataURL(audioBlob);
    } catch (err) {
      console.warn('[Audio conversion error]:', err);
      setStatus('idle');
    }
  }, [handleSendMessage, language]);

  // Start Speech Recognition (en-US for English, en-IN for Tanglish, ta-IN for Tamil)
  const startListening = useCallback(async () => {
    stopAllAudio();
    setErrorMessage(null);
    setLiveTranscript('');

    if (!navigator?.mediaDevices?.getUserMedia && !sttSupported) {
      setErrorMessage('Speech recognition is not supported in this browser. Please use the text input below.');
      setStatus('error');
      return;
    }

    let stream = null;
    if (navigator?.mediaDevices?.getUserMedia) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
      } catch (err) {
        console.warn('[Microphone permission error]:', err);
        setStatus('error');
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setErrorMessage('Microphone access was denied. Please allow microphone permissions in your browser.');
        } else {
          setErrorMessage('Microphone could not be accessed. Please type your query below.');
        }
        return;
      }
    }

    if (stream) {
      try {
        let mimeType = 'audio/webm;codecs=opus';
        if (typeof MediaRecorder !== 'undefined') {
          if (!MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
            if (MediaRecorder.isTypeSupported('audio/webm')) {
              mimeType = 'audio/webm';
            } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
              mimeType = 'audio/ogg;codecs=opus';
            } else {
              mimeType = '';
            }
          }
        }

        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          if (mediaStreamRef.current) {
            try {
              mediaStreamRef.current.getTracks().forEach((track) => track.stop());
            } catch {
              // ignore
            }
            mediaStreamRef.current = null;
          }

          const chunks = audioChunksRef.current;
          const audioBlob = chunks.length > 0 ? new Blob(chunks, { type: mimeType || 'audio/webm' }) : null;

          // If browser STT captured transcript, it is already handled. Otherwise send to Cloud STT
          if (!liveTranscript.trim() && audioBlob && audioBlob.size > 1500) {
            await handleCloudTranscription(audioBlob, mimeType);
          }
        };

        recorder.start(250);
        setStatus('listening');
      } catch (recorderErr) {
        console.warn('[MediaRecorder initialization error]:', recorderErr);
      }
    }

    // Start browser Web SpeechRecognition in language-specific acoustic model
    if (sttSupported) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = language === 'en-US' ? 'en-US' : 'ta-IN';

        recognition.onstart = () => {
          setStatus('listening');
          setErrorMessage(null);
        };

        recognition.onresult = (event) => {
          const currentTranscript = Array.from(event.results)
            .map((res) => res[0].transcript)
            .join('');

          setLiveTranscript(currentTranscript);
          setInputText(currentTranscript);

          // Reset silence auto-submit timer on each new speech piece
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
          }

          // Auto-submit on completion or speech pause
          const isFinal = Boolean(event.results[event.results.length - 1]?.isFinal);
          if (isFinal && currentTranscript.trim().length > 1) {
            silenceTimerRef.current = setTimeout(() => {
              if (recognitionRef.current) {
                try {
                  recognitionRef.current.stop();
                } catch {
                  // ignore
                }
              }
              handleSendMessage(currentTranscript.trim());
            }, 800);
          }
        };

        recognition.onerror = (event) => {
          console.warn('[InspireUp SpeechRecognition Error]:', event.error);
          if (event.error === 'not-allowed') {
            setStatus('error');
            setErrorMessage('Microphone access was denied.');
          } else if (event.error === 'no-speech') {
            setStatus('idle');
          } else {
            setStatus('idle');
          }
        };

        recognition.onend = () => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            try {
              mediaRecorderRef.current.stop();
            } catch {
              // ignore
            }
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn('[SpeechRecognition Start Exception]:', err);
      }
    }
  }, [handleCloudTranscription, handleSendMessage, liveTranscript, sttSupported, stopAllAudio, language]);

  // Keep startListening ref updated
  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Microphone toggle button
  const toggleListening = () => {
    if (status === 'listening') {
      // User tapped stop while speaking: finalize immediately
      if (liveTranscript.trim()) {
        handleSendMessage(liveTranscript.trim());
      } else {
        stopAllAudio();
        setStatus('idle');
      }
    } else if (status === 'speaking') {
      // User tapped while speaking: interrupt speech
      stopAllAudio();
      setStatus('idle');
    } else {
      startListening();
    }
  };

  // Language switch handler
  const handleLanguageChange = (newLang) => {
    if (newLang === language) return;
    stopAllAudio();
    setLanguage(newLang);
    setLiveTranscript('');
    setInputText('');
    setErrorMessage(null);

    // If only initial greeting is in messages, switch to new language's greeting
    if (messages.length <= 1) {
      const newGreetingText = GREETINGS[newLang] || GREETINGS['ta-IN'];
      setMessages([{
        id: Date.now(),
        sender: 'assistant',
        text: newGreetingText,
        time: formatCurrentTime()
      }]);
      setLatestResponse(newGreetingText);
    }
  };

  // Auto-scroll transcript to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (isOpen && showHistory) {
      scrollToBottom();
    }
  }, [messages, isOpen, showHistory, scrollToBottom]);

  // Quick Voice Prompts
  const handleQuickPrompt = (promptText, targetSection = null) => {
    if (targetSection) {
      performClientAction({ type: 'navigate_to_page', targetSection });
    }
    handleSendMessage(promptText);
  };

  // Clear conversation
  const handleClearConversation = () => {
    stopAllAudio();
    const resetGreeting = GREETINGS[language] || GREETINGS['ta-IN'];
    setMessages([{
      id: Date.now(),
      sender: 'assistant',
      text: resetGreeting,
      time: formatCurrentTime()
    }]);
    setLatestResponse(resetGreeting);
    setLiveTranscript('');
    setErrorMessage(null);
  };

  const currentChips = QUICK_PROMPTS[language] || QUICK_PROMPTS['ta-IN'];

  return (
    <>
      {/* 1. FLOATING ASSISTANT BUTTON (BOTTOM-RIGHT) */}
      <div className="floating-assistant-wrapper">
        <button
          type="button"
          className={`floating-assistant-btn floating-assistant-jarvis ${isOpen ? 'active-open' : ''} ${status === 'listening' ? 'is-listening' : ''} status-${status}`}
          onClick={isOpen ? handleClose : handleOpen}
          aria-label="Open MVR JARVIS Multilingual AI Voice Assistant"
          aria-expanded={isOpen}
        >
          <div className="assistant-btn-pulse"></div>
          <div className="assistant-btn-particle-ring" aria-hidden="true"></div>
          <div className="assistant-btn-icon">
            {isOpen ? (
              <IconClose size={22} />
            ) : status === 'speaking' ? (
              <IconSpeaker size={22} />
            ) : (
              <IconMicrophone size={22} />
            )}
          </div>
          {status !== 'idle' && !isOpen && (
            <div className="assistant-btn-soundwave" aria-hidden="true">
              <span className="sw-bar bar-1"></span>
              <span className="sw-bar bar-2"></span>
              <span className="sw-bar bar-3"></span>
            </div>
          )}
          <span className="assistant-btn-label-jarvis">
            <span className="jarvis-title">MVR JARVIS</span>
            <span className="jarvis-subtitle">Voice AI • தமிழ் & English</span>
          </span>
        </button>
      </div>

      {/* 2. GEMINI SPEECH-TO-SPEECH ASSISTANT MODAL / PANEL */}
      {isOpen && (
        <aside
          ref={panelRef}
          className="assistant-panel s2s-gemini-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-panel-title"
        >
          {/* Header */}
          <div className="panel-header s2s-header">
            <div className="panel-header-left">
              <div className="assistant-avatar gemini-avatar">
                <IconSparkle size={18} className="avatar-icon gemini-sparkle" />
              </div>
              <div className="assistant-title-group">
                <div className="title-row">
                  <h3 id="assistant-panel-title" className="assistant-name">
                    MVR JARVIS
                  </h3>
                  <span className="gemini-tag">Gemini AI</span>
                  <span className="tamil-voice-pill">
                    {language === 'en-US' ? 'English' : 'தமிழ் குரல்'}
                  </span>
                </div>
              </div>
            </div>

            <div className="panel-header-actions">
              <button
                type="button"
                className={`header-action-btn ${showHistory ? 'active' : ''}`}
                onClick={() => setShowHistory(!showHistory)}
                title={showHistory ? 'Voice Hub' : 'Conversation History'}
                aria-label="Toggle Conversation History"
              >
                {showHistory ? <IconMicrophone size={17} /> : <IconSparkle size={17} />}
              </button>
              <button
                type="button"
                className="header-action-btn"
                onClick={handleClearConversation}
                title="Reset conversation"
                aria-label="Clear conversation"
              >
                <IconTrash size={17} />
              </button>
              <button
                type="button"
                className="header-action-btn"
                onClick={handleClose}
                title="Close (Esc)"
                aria-label="Close Assistant"
              >
                <IconClose size={20} />
              </button>
            </div>
          </div>

          {/* Language Toggle Bar: Tamil and English */}
          <div className="s2s-lang-toggle-bar">
            <span className="lang-bar-label">Language:</span>
            <button
              type="button"
              className={`s2s-lang-chip ${language === 'ta-IN' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('ta-IN')}
              aria-pressed={language === 'ta-IN'}
            >
              தமிழ் (Tamil)
            </button>
            <button
              type="button"
              className={`s2s-lang-chip ${language === 'en-US' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('en-US')}
              aria-pressed={language === 'en-US'}
            >
              English
            </button>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="assistant-error-banner" role="alert">
              <IconAlertCircle size={16} />
              <span>{errorMessage}</span>
              <button
                type="button"
                className="error-dismiss-btn"
                onClick={() => setErrorMessage(null)}
              >
                &times;
              </button>
            </div>
          )}

          {/* MAIN GEMINI LIVE VOICE HUB (SPEECH-TO-SPEECH HERO) */}
          {!showHistory ? (
            <div className="gemini-live-hub">
              {/* Dynamic Gemini Voice Orb */}
              <div className="orb-wrapper">
                <button
                  type="button"
                  className={`gemini-voice-orb state-${status}`}
                  onClick={toggleListening}
                  aria-label={
                    status === 'listening'
                      ? 'Submit speech'
                      : status === 'speaking'
                        ? 'Stop speaking'
                        : language === 'en-US'
                          ? 'Tap to speak in English'
                          : 'தமிழில் பேச தொடங்குங்கள்'
                  }
                >
                  <div className="orb-ambient-glow"></div>
                  <div className="orb-particle-ring" aria-hidden="true">
                    <span className="particle-node node-1"></span>
                    <span className="particle-node node-2"></span>
                    <span className="particle-node node-3"></span>
                    <span className="particle-node node-4"></span>
                  </div>
                  <div className="orb-pulse-ring ring-1"></div>
                  <div className="orb-pulse-ring ring-2"></div>
                  <div className="orb-pulse-ring ring-3"></div>

                  <div className="orb-core">
                    {status === 'listening' ? (
                      <div className="orb-icon-inner listening">
                        <IconMicrophone size={38} className="pulse-icon" />
                      </div>
                    ) : status === 'processing' ? (
                      <div className="orb-icon-inner processing">
                        <IconSparkle size={38} className="spin-icon" />
                      </div>
                    ) : status === 'speaking' ? (
                      <div className="orb-icon-inner speaking">
                        <IconSpeaker size={38} className="wave-icon" />
                      </div>
                    ) : (
                      <div className="orb-icon-inner idle">
                        <IconMicrophone size={38} />
                      </div>
                    )}
                  </div>
                </button>

                {/* Subtitle / Orb Action Hint */}
                <div className="orb-action-caption">
                  {status === 'idle' && (
                    <span className="caption-text">
                      {language === 'en-US'
                        ? 'Tap the orb to speak in English'
                        : 'ஆர்பைத் தொட்டு தமிழில் பேசுங்கள் (Tap to Speak)'}
                    </span>
                  )}
                  {status === 'listening' && (
                    <span className="caption-text caption-listening">
                      {language === 'en-US'
                        ? 'Listening in English... will respond automatically'
                        : 'கேட்கிறது... பேசி முடித்ததும் தானாகப் பதிலளிக்கும்'}
                    </span>
                  )}
                  {status === 'processing' && (
                    <span className="caption-text caption-processing">
                      {language === 'en-US' ? 'Gemini AI is thinking...' : 'Gemini AI பதிலைத் தயாரிக்கிறது...'}
                    </span>
                  )}
                  {status === 'speaking' && (
                    <span className="caption-text caption-speaking">
                      {language === 'en-US'
                        ? 'Speaking in English • Tap orb to stop'
                        : 'தமிழில் பேசுகிறது • நிறுத்த ஆர்பைத் தொடவும்'}
                    </span>
                  )}
                </div>
              </div>

              {/* Dynamic Live AudioWaveform */}
              <div className="s2s-waveform-dock">
                <AudioWaveform
                  isActive={status === 'listening' || status === 'speaking'}
                  mode={status === 'speaking' ? 'speaking' : status === 'listening' ? 'listening' : 'idle'}
                />
              </div>

              {/* Live Speech Recognition & Response Display */}
              <div className="live-speech-display-card">
                {status === 'listening' ? (
                  <div className="display-box user-live-box">
                    <span className="speaker-tag user-tag">
                      {language === 'en-US'
                        ? 'Your Speech (English):'
                        : 'உங்கள் பேச்சு (Tamil):'}
                    </span>
                    <p className="speech-quote">
                      {liveTranscript || (
                        language === 'en-US'
                          ? 'Speak now in English... words will appear here.'
                          : 'பேசுங்கள்... உங்கள் வார்த்தைகள் இங்கு தோன்றும்.'
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="display-box assistant-box">
                    <div className="assistant-box-header">
                      <span className="speaker-tag gemini-tag-sm">
                        {language === 'en-US'
                          ? 'MVR JARVIS (English):'
                          : 'MVR JARVIS (Tamil):'}
                      </span>
                      {status === 'speaking' && (
                        <button
                          type="button"
                          className="btn-stop-audio-sm"
                          onClick={stopAllAudio}
                          title="Stop voice playback"
                        >
                          <IconSpeakerMute size={13} />
                          <span>Stop</span>
                        </button>
                      )}
                    </div>
                    <p className="speech-quote">
                      {latestResponse || (GREETINGS[language] || GREETINGS['ta-IN'])}
                    </p>
                  </div>
                )}

                {/* Active Dynamic Voice Booking Draft Status Pill */}
                {bookingDraft && bookingDraft.eventDate && (
                  <div
                    className="voice-booking-draft-card"
                    style={{
                      margin: '10px 0',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'rgba(245, 184, 0, 0.12)',
                      border: '1px solid rgba(245, 184, 0, 0.4)',
                      fontSize: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      color: '#f8fafc'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: '#f5b800' }}>
                        ✍️ {language === 'en-US' ? 'Voice Booking in Progress' : 'குரல் முன்பதிவு நடைமுறையில்...'}
                      </strong>
                      <span style={{ fontSize: '11px', opacity: 0.8 }}>
                        {bookingDraft.awaitingConfirmation
                          ? (language === 'en-US' ? 'Awaiting Confirmation' : 'உறுதிப்படுத்தல் தேவை')
                          : (language === 'en-US' ? 'Collecting Details' : 'விவரங்கள் பெறப்படுகின்றன')}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '11px', color: '#cbd5e1' }}>
                      <span>📅 <strong>{bookingDraft.displayDate || bookingDraft.eventDate}</strong></span>
                      {bookingDraft.serviceType && <span>• 🎯 {bookingDraft.serviceType}</span>}
                      {bookingDraft.city && <span>• 📍 {bookingDraft.city}</span>}
                      {bookingDraft.organizerName && <span>• 👤 {bookingDraft.organizerName}</span>}
                      {bookingDraft.phone && <span>• 📞 {bookingDraft.phone}</span>}
                    </div>
                  </div>
                )}
              </div>

              {/* Gemini Live Continuous Hands-Free Mode Toggle */}
              <div className="s2s-controls-bar">
                <button
                  type="button"
                  className={`btn-continuous-toggle ${continuousMode ? 'active' : ''}`}
                  onClick={() => setContinuousMode(!continuousMode)}
                  title="Continuous Mode: Automatically listens again after speech playback ends"
                >
                  <span className="toggle-switch-dot"></span>
                  <span>
                    {language === 'en-US'
                      ? 'Continuous Conversation (Gemini Live)'
                      : 'தொடர் உரையாடல் முறை (Gemini Live Mode)'}
                  </span>
                </button>
              </div>

              {/* Voice Quick Actions (Adapts to English & Tamil) */}
              <div className="tamil-quick-chips-wrapper">
                <span className="chips-label">
                  {language === 'en-US'
                    ? 'Quick Prompts (English):'
                    : 'தமிழில் கேட்கலாம்:'}
                </span>
                <div className="tamil-chips-row">
                  {currentChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="tamil-prompt-chip"
                      onClick={() => handleQuickPrompt(chip.prompt, chip.section)}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* CONVERSATION TRANSCRIPT DRAWER */
            <div className="transcript-scroll-area">
              <div className="transcript-header-info">
                <span>
                  Conversation History • {language === 'en-US' ? 'English' : 'தமிழ்'}
                </span>
              </div>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`transcript-message ${msg.sender === 'user' ? 'message-user' : 'message-assistant'}`}
                >
                  {msg.sender === 'assistant' && (
                    <div className="assistant-bubble-avatar">
                      <IconSparkle size={14} />
                    </div>
                  )}

                  <div className="message-bubble-content">
                    <p className="message-text">{msg.text}</p>
                    {msg.isGemini && (
                      <div className="gemini-powered-pill">
                        <IconSparkle size={12} />
                        <span>Google Gemini AI ({language === 'en-US' ? 'English' : 'Tamil'})</span>
                      </div>
                    )}
                    {msg.sender === 'assistant' && ttsSupported && (
                      <div className="message-audio-controls">
                        <button
                          type="button"
                          className="btn-replay-audio"
                          onClick={() => speakText(msg.text, language)}
                          title="Listen again"
                        >
                          <IconSpeaker size={14} />
                          <span>Play</span>
                        </button>
                      </div>
                    )}
                    <span className="message-timestamp">{msg.time}</span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Active speaking stop banner */}
          {status === 'speaking' && (
            <div className="panel-footer-controls">
              <div className="active-speech-banner">
                <span>
                  {language === 'en-US'
                    ? 'Speaking voice response...'
                    : 'தமிழில் குரல் ஒலிக்கிறது...'}
                </span>
                <button
                  type="button"
                  className="btn-stop-speech"
                  onClick={stopAllAudio}
                >
                  <IconSpeakerMute size={14} />
                  <span>Stop Speaking</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
};
