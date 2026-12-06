import { supabase } from '../lib/supabaseClient';
import { notifyStudyStateChanged } from './studySyncEvents';
import { trackEvent } from './googleServices';

export const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';

export function cleanTextForSpeech(text = '') {
  return String(text || '')
    .replace(/\*\*/g, '')
    .replace(/[`#>*]/g, ' ')
    .replace(/[^\p{L}\p{N}\p{P}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

export function stopAiSpeech() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}

export function speakAiText(text, lang = 'hi', onEnd = null) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (typeof onEnd === 'function') onEnd();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const cleaned = cleanTextForSpeech(text);
    if (!cleaned) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
    utter.rate = 0.96;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const targetPrefix = lang === 'en' ? 'en-IN' : 'hi';
    const match = voices.find((v) => v.lang?.toLowerCase().startsWith(targetPrefix.toLowerCase()));
    if (match) utter.voice = match;
    utter.onend = () => {
      if (typeof onEnd === 'function') onEnd();
    };
    utter.onerror = () => {
      if (typeof onEnd === 'function') onEnd();
    };
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (typeof onEnd === 'function') onEnd();
    return false;
  }
}

export async function invokeAiMentor(bodyPayload) {
  const { data, error } = await supabase.functions.invoke('ai-tutor', {
    body: bodyPayload,
  });

  if (error) {
    let msg = error.message || 'AI Mentor service unavailable';
    let limitReached = false;
    try {
      if (error.context && typeof error.context.text === 'function') {
        const raw = await error.context.text();
        try {
          const j = JSON.parse(raw);
          if (j?.limit_reached) limitReached = true;
          if (j?.error) msg = j.error;
        } catch {
          if (raw && raw.trim().length > 0 && raw.length < 300) {
            msg = raw.trim();
          }
        }
      } else if (error.context && typeof error.context.json === 'function') {
        const j = await error.context.json();
        if (j?.limit_reached) limitReached = true;
        if (j?.error) msg = j.error;
      }
    } catch {}
    if (/Failed to send a request to the Edge Function/i.test(msg)) {
      msg = 'AI Server network timeout ya connection drop — kripya 5 sec baad dubara Send dabaye!';
    }
    const err = new Error(msg);
    err.limitReached = limitReached;
    throw err;
  }

  if (data?.limit_reached) {
    const err = new Error(data.error || 'Daily free limit reached. Upgrade to Maha Pack VIP!');
    err.limitReached = true;
    throw err;
  }

  return data;
}

export function hashQuestionFallback(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return `ai_${Math.abs(h).toString(36)}`;
}

export function saveTrickToMistakeNotebook({
  question,
  options = [],
  correctOption = '',
  topic = 'Railway Exam',
  subject = '',
  questionId = '',
  lang = 'hi',
  fallbackHint = '',
  aiText,
}) {
  if (!aiText || !question) return false;
  try {
    const parsed = JSON.parse(localStorage.getItem(MISTAKE_STORAGE_KEY) || '[]');
    const list = Array.isArray(parsed) ? parsed : [];
    const targetId = questionId || hashQuestionFallback(question);
    const normQ = question.trim().toLowerCase().slice(0, 120);

    const idx = list.findIndex((item) => {
      if (item?.id === targetId) return true;
      const iq =
        typeof item?.question === 'object'
          ? item.question?.[lang] || item.question?.en || item.question?.hi || ''
          : String(item?.question || '');
      return iq.trim().toLowerCase().slice(0, 120) === normQ;
    });

    if (idx >= 0) {
      list[idx] = { ...list[idx], aiTrickNote: aiText };
    } else {
      const correctIdx = Math.max(0, options.findIndex((o) => String(o) === String(correctOption)));
      list.push({
        id: targetId,
        subject: subject || topic.split('•')[0]?.trim() || 'Railway Exam',
        topic,
        question,
        options,
        correctIndex: correctIdx,
        solution: fallbackHint || aiText,
        aiTrickNote: aiText,
      });
    }

    localStorage.setItem(MISTAKE_STORAGE_KEY, JSON.stringify(list));
    notifyStudyStateChanged();
    trackEvent('ai_trick_saved_to_notebook', { topic });
    return true;
  } catch {
    return false;
  }
}

export function compressImageToBase64(file, maxWidth = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image selected'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          dataUrl,
          base64: dataUrl.split(',')[1] || '',
          mimeType: 'image/jpeg',
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
