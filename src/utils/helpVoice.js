// Free browser voice APIs for the Help Assistant — no AI, no cost.
// Speech recognition (mic input) + speech synthesis (spoken answer),
// Hindi / English / Hinglish aware, feminine voice preferred.

const HINGLISH_WORDS = [
  'kitne', 'kitna', 'kaise', 'kaisa', 'hai', 'hain', 'mujhe', 'mera', 'meri',
  'chahiye', 'karo', 'karu', 'karna', 'batao', 'bataiye', 'kya', 'kab', 'kahan',
  'nahi', 'nahin', 'dost', 'paise', 'paisa', 'muft', 'padhai', 'aayega', 'hoga',
  'dena', 'lena', 'milega', 'wala', 'wali', 'bhai', 'sir', 'madam', 'ji',
];

/** 'hi' for Devanagari or Hinglish questions, otherwise 'en'. */
export function detectQuestionLang(text) {
  const t = String(text || '');
  if (/[\u0900-\u097F]/.test(t)) return 'hi';
  const words = t.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const hits = words.filter((w) => HINGLISH_WORDS.includes(w)).length;
  return hits >= 1 && hits >= Math.max(1, Math.floor(words.length / 4)) ? 'hi' : hits >= 2 ? 'hi' : 'en';
}

export function isVoiceInputSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isVoiceOutputSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Start mic recognition. hi-IN understands Hindi, Hinglish and most
 * English exam terms, so it is the default for this audience.
 * Returns a stop function, or null when unsupported.
 */
export function startHelpListening({ onInterim, onFinal, onError, onEnd } = {}) {
  if (!isVoiceInputSupported()) {
    onError?.('unsupported');
    onEnd?.();
    return null;
  }
  try {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = 'hi-IN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    let finalSent = false;
    rec.onresult = (event) => {
      let interim = '';
      let finalStr = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalStr += transcript;
        else interim += transcript;
      }
      if (interim) onInterim?.(interim.trim());
      if (finalStr && !finalSent) {
        finalSent = true;
        onFinal?.(finalStr.trim());
      }
    };
    rec.onerror = (ev) => {
      if (ev?.error === 'aborted') return;
      onError?.(ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed' ? 'denied' : 'no-speech');
    };
    rec.onend = () => onEnd?.();
    rec.start();
    return () => { try { rec.stop(); } catch {} };
  } catch {
    onError?.('no-speech');
    onEnd?.();
    return null;
  }
}

const FEMALE_HINTS = [
  'swara', 'kalpana', 'veena', 'heera', 'priya', 'female', 'zira', 'samantha',
  'google हिन्दी', 'google hindi', 'microsoft swara', 'kajal', 'ananya',
];

function pickFeminineVoice(lang) {
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (!voices.length) return null;
  const prefix = lang === 'hi' ? 'hi' : 'en';
  const inLang = voices.filter((v) => v.lang?.toLowerCase().startsWith(prefix));
  const pool = inLang.length ? inLang : voices;
  const female = pool.find((v) => FEMALE_HINTS.some((h) => v.name.toLowerCase().includes(h)));
  if (female) return female;
  // Prefer Indian-English / Hindi local voices over generic defaults.
  const local = pool.find((v) => /in$/i.test(v.lang || '') || v.lang?.toLowerCase().includes('-in'));
  return local || pool[0] || null;
}

let speakSeq = 0;

export function stopHelpSpeech() {
  speakSeq += 1;
  try {
    if (isVoiceOutputSupported()) window.speechSynthesis.cancel();
  } catch {}
}

/** Speak text in a soft feminine voice. Returns false when unsupported. */
export function speakHelpText(text, lang = 'en', { onStart, onEnd } = {}) {
  if (!isVoiceOutputSupported() || !String(text || '').trim()) {
    onEnd?.();
    return false;
  }
  try {
    stopHelpSpeech();
    const token = speakSeq;
    const utter = new SpeechSynthesisUtterance(String(text).trim());
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.98;
    utter.pitch = 1.12; // softer, feminine delivery
    const voice = pickFeminineVoice(lang);
    if (voice) utter.voice = voice;
    utter.onstart = () => { if (token === speakSeq) onStart?.(); };
    utter.onend = () => { if (token === speakSeq) onEnd?.(); };
    utter.onerror = () => { if (token === speakSeq) onEnd?.(); };
    // Voices sometimes load late; retry pick once if list was empty.
    if (!voice && window.speechSynthesis.getVoices?.().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        const late = pickFeminineVoice(lang);
        if (late) utter.voice = late;
      };
    }
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}
