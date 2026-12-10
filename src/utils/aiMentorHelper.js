import { SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from '../lib/supabaseClient.js';
import { notifyStudyStateChanged } from './studySyncEvents.js';
import { trackEvent } from './googleServices.js';
import { analyzeWeakTopics, readTopicStats } from './topicPerformance.js';
import { isMistakeDue } from './mistakeSpacedRepetition.js';
import { loadPyqProgress } from './pyqProgress.js';
import { readAllSpeedProfiles } from './speedAnalytics.js';
import { computeExamReadinessScore, normalizeExamKey } from './questionTelemetry.js';

export const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';
export const SAARTHI_HISTORY_STORAGE_KEY = 'railwayprep_saarthi_chat_v1';

let activeTtsAudio = null;
let ttsSessionSeq = 0;
const ttsAudioCache = new Map();

export function cleanTextForSpeech(text = '') {
  return String(text || '')
    .replace(/\[\[ACTION:[^\]]+\]\]/g, ' ')
    .replace(/\\d?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1 by $2')
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, 'square root of $1')
    .replace(/\\times/g, ' times ')
    .replace(/\\div/g, ' divided by ')
    .replace(/\\pm/g, ' plus or minus ')
    .replace(/\\leq?/g, ' less than or equal to ')
    .replace(/\\geq?/g, ' greater than or equal to ')
    .replace(/\\neq/g, ' not equal to ')
    .replace(/\\theta/g, ' theta ')
    .replace(/\\pi/g, ' pi ')
    .replace(/\\circ|\^\\circ/g, ' degrees ')
    .replace(/\^2\b/g, ' square ')
    .replace(/\^3\b/g, ' cube ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/₹/g, 'rupees ')
    .replace(/%/g, ' percent ')
    .replace(/\*\*/g, '')
    .replace(/[`#>*${}\\]/g, ' ')
    .replace(/[^\p{L}\p{N}\p{P}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

export function stopAiSpeech() {
  ttsSessionSeq += 1;
  try {
    if (activeTtsAudio) {
      activeTtsAudio.pause();
      activeTtsAudio.src = '';
      activeTtsAudio = null;
    }
  } catch {}
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}

function speakWithBrowserSynthesis(cleaned, lang = 'hi', onEnd = null, token = ttsSessionSeq) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (typeof onEnd === 'function') onEnd();
    return false;
  }
  try {
    if (token !== ttsSessionSeq) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
    utter.rate = 0.97;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const targetPrefix = lang === 'en' ? 'en-IN' : 'hi';
    const match = voices.find((v) => v.lang?.toLowerCase().startsWith(targetPrefix.toLowerCase()));
    if (match) utter.voice = match;
    utter.onend = () => {
      if (token === ttsSessionSeq && typeof onEnd === 'function') onEnd();
    };
    utter.onerror = () => {
      if (token === ttsSessionSeq && typeof onEnd === 'function') onEnd();
    };
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (typeof onEnd === 'function') onEnd();
    return false;
  }
}

export function speakAiText(text, lang = 'hi', onEnd = null, opts = {}) {
  stopAiSpeech();
  const token = ttsSessionSeq;
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    if (typeof onEnd === 'function') onEnd();
    return false;
  }

  const allowCloudTts = opts?.preferCloud !== false && typeof window !== 'undefined' && typeof Audio !== 'undefined';
  if (!allowCloudTts) {
    return speakWithBrowserSynthesis(cleaned, lang, onEnd, token);
  }

  const cacheKey = `${lang}::${cleaned.slice(0, 400)}`;
  const playBase64Audio = (b64, mime = 'audio/wav') => {
    if (token !== ttsSessionSeq) return;
    try {
      const audio = new Audio(`data:${mime};base64,${b64}`);
      activeTtsAudio = audio;
      audio.onended = () => {
        if (activeTtsAudio === audio) activeTtsAudio = null;
        if (token === ttsSessionSeq && typeof onEnd === 'function') onEnd();
      };
      audio.onerror = () => {
        if (activeTtsAudio === audio) activeTtsAudio = null;
        speakWithBrowserSynthesis(cleaned, lang, onEnd, token);
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => speakWithBrowserSynthesis(cleaned, lang, onEnd, token));
      }
    } catch {
      speakWithBrowserSynthesis(cleaned, lang, onEnd, token);
    }
  };

  if (ttsAudioCache.has(cacheKey)) {
    const cached = ttsAudioCache.get(cacheKey);
    playBase64Audio(cached.audioBase64, cached.mimeType);
    return true;
  }

  // Try natural Indian Hinglish cloud TTS (Sarvam) when logged in; seamlessly fall back to browser TTS
  (async () => {
    try {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess?.session?.access_token || token !== ttsSessionSeq) {
        speakWithBrowserSynthesis(cleaned, lang, onEnd, token);
        return;
      }
      const { data } = await supabase.functions.invoke('ai-tutor', {
        body: { mode: 'tts', text: cleaned.slice(0, 900), lang },
      });
      if (token !== ttsSessionSeq) return;
      if (data?.available && data?.audioBase64) {
        if (ttsAudioCache.size > 15) {
          const oldestKey = ttsAudioCache.keys().next().value;
          if (oldestKey) ttsAudioCache.delete(oldestKey);
        }
        ttsAudioCache.set(cacheKey, {
          audioBase64: data.audioBase64,
          mimeType: data.mimeType || 'audio/wav',
        });
        playBase64Audio(data.audioBase64, data.mimeType || 'audio/wav');
        return;
      }
    } catch {}
    if (token === ttsSessionSeq) {
      speakWithBrowserSynthesis(cleaned, lang, onEnd, token);
    }
  })();

  return true;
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
      msg = 'The AI server connection timed out. Please wait a few seconds and try sending again.';
    }
    const err = new Error(msg);
    err.limitReached = limitReached;
    throw err;
  }

  if (data?.limit_reached) {
    const err = new Error(data.error || 'You have reached the daily free limit. Please upgrade to Pass Pro to continue.');
    err.limitReached = true;
    throw err;
  }

  return data;
}

export async function invokeAiMentorStream(bodyPayload, { onDelta = null } = {}) {
  try {
    const { data: sessData } = await supabase.auth.getSession();
    const token = sessData?.session?.access_token || '';
    if (!token) {
      throw new Error('Login required to use AI Doubt Tutor');
    }

    const resp = await fetch(`${SUPABASE_URL}/functions/v1/ai-tutor`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...bodyPayload, stream: true }),
    });

    const contentType = resp.headers.get('content-type') || '';
    if (!resp.ok) {
      const errJson = await resp.json().catch(() => ({}));
      const err = new Error(errJson?.error || `AI stream HTTP ${resp.status}`);
      err.limitReached = Boolean(errJson?.limit_reached || resp.status === 429);
      throw err;
    }

    if (!contentType.includes('text/event-stream') || !resp.body) {
      const jsonData = await resp.json();
      if (jsonData?.limit_reached) {
        const err = new Error(jsonData.error || 'Daily free limit reached.');
        err.limitReached = true;
        throw err;
      }
      if (jsonData?.explanation && typeof onDelta === 'function') {
        onDelta(jsonData.explanation, jsonData.explanation);
      }
      return jsonData;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';
    let donePayload = null;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;
        try {
          const ev = JSON.parse(jsonStr);
          if (ev?.type === 'delta' && typeof ev.text === 'string') {
            accumulated += ev.text;
            const visible = accumulated.replace(/\[\[ACTION:[^\]]*(?:\]\])?/g, '').trimEnd();
            if (typeof onDelta === 'function') onDelta(ev.text, visible);
          } else if (ev?.type === 'done') {
            donePayload = ev;
          } else if (ev?.type === 'error') {
            const err = new Error(ev.error || 'AI stream error');
            err.limitReached = Boolean(ev.limit_reached);
            throw err;
          }
        } catch (parseOrStreamErr) {
          if (parseOrStreamErr?.message && !/JSON/.test(parseOrStreamErr.message)) {
            throw parseOrStreamErr;
          }
        }
      }
    }

    if (donePayload) return donePayload;
    if (accumulated) {
      return { ok: true, configured: true, explanation: accumulated };
    }
    return await invokeAiMentor(bodyPayload);
  } catch (err) {
    if (err?.limitReached || /Login required/i.test(String(err?.message || ''))) {
      throw err;
    }
    // Safe fallback to standard Supabase invoke if streaming fetch hits browser/network issues
    const res = await invokeAiMentor(bodyPayload);
    if (res?.explanation && typeof onDelta === 'function') {
      onDelta(res.explanation, res.explanation);
    }
    return res;
  }
}

export async function submitAiFeedback(cacheKey, vote, reason = '') {
  if (!cacheKey) return { ok: false };
  try {
    const { data, error } = await supabase.functions.invoke('ai-tutor', {
      body: { mode: 'feedback', cacheKey, vote, reason },
    });
    if (error) return { ok: false };
    trackEvent('ai_feedback_vote', { vote });
    return data || { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function fetchAiQuota() {
  try {
    const { data, error } = await supabase.functions.invoke('ai-tutor', {
      body: { mode: 'quota' },
    });
    if (error || !data?.ok) return null;
    return data;
  } catch {
    return null;
  }
}

export function getSaarthiTelemetryContext(extra = {}) {
  const ctx = { ...extra };
  if (typeof window === 'undefined') return ctx;
  try {
    const mistakes = JSON.parse(localStorage.getItem(MISTAKE_STORAGE_KEY) || '[]');
    const safeMistakes = Array.isArray(mistakes) ? mistakes : [];
    const streakRaw = JSON.parse(localStorage.getItem('railwayprep_study_streak_v1') || '{}');
    const topicStats = readTopicStats();
    const pyqProgress = loadPyqProgress();
    const speedProfiles = readAllSpeedProfiles();
    const report = analyzeWeakTopics({
      testAttempts: [],
      topicStats,
      pyqProgress,
      mistakes: safeMistakes,
    });
    const targetExam = normalizeExamKey(extra.targetExam || localStorage.getItem('railwayprep_target_exam') || 'all');
    const readiness = computeExamReadinessScore({
      weakTopicsReport: report,
      speedProfiles,
      mistakes: safeMistakes,
      pyqProgress,
      targetExam,
    });
    ctx.dueMistakesCount = safeMistakes.filter((m) => isMistakeDue(m)).length;
    ctx.streakDays = Number(streakRaw?.currentStreak || 0);
    ctx.targetExam = targetExam;
    ctx.readinessPct = readiness.readinessPct;
    ctx.recommendedGear = readiness.recommendedGear;
    ctx.speedTrapRate = readiness.speedTrapRate;
    ctx.weakTopics = (report?.weakTopics || []).slice(0, 4).map((w) => ({
      subject: w.subject,
      topic: w.topic,
      accuracy: w.accuracy,
    }));
  } catch {}
  return ctx;
}

export async function requestTwinVerification({
  question,
  correctOption = '',
  topic = 'Railway CBT',
  lang = 'hi',
} = {}) {
  return await invokeAiMentor({
    mode: 'twin_check',
    question,
    correctOption,
    topic,
    lang,
  });
}

export async function requestNextExamVariant({
  question,
  options = [],
  correctOption = '',
  subject = 'General Science',
  topic = 'Railway CBT',
  targetExam = 'all',
  questionUid = '',
  lang = 'hi',
  forceFresh = false,
} = {}) {
  return await invokeAiMentor({
    mode: 'next_variant',
    question,
    options,
    correctOption,
    subject,
    topic,
    targetExam,
    questionUid,
    lang,
    forceFresh,
  });
}

export async function votePredictedQuestion(predictedId, vote) {
  if (!predictedId) return { ok: false };
  try {
    return await invokeAiMentor({
      mode: 'vote_predicted',
      predictedId,
      vote,
    });
  } catch {
    return { ok: false };
  }
}

export function loadSaarthiLocalHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(SAARTHI_HISTORY_STORAGE_KEY) || '[]');
    return Array.isArray(raw)
      ? raw.filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0).slice(-14)
      : [];
  } catch {
    return [];
  }
}

export function saveSaarthiLocalHistory(messages = []) {
  if (typeof window === 'undefined') return;
  try {
    const clean = (Array.isArray(messages) ? messages : [])
      .filter((m) => m && !m.streaming && typeof m.text === 'string' && m.text.trim().length > 0)
      .slice(-14)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: m.text.slice(0, 1200),
        routes: Array.isArray(m.routes) ? m.routes : undefined,
        actions: Array.isArray(m.actions) ? m.actions : undefined,
        cacheKey: m.cacheKey || undefined,
        model: m.model || undefined,
      }));
    localStorage.setItem(SAARTHI_HISTORY_STORAGE_KEY, JSON.stringify(clean));
  } catch {}
}

export async function syncSaarthiMemoryFromCloud() {
  try {
    const res = await invokeAiMentor({ mode: 'get_memory' });
    if (res?.ok && Array.isArray(res.chatHistory) && res.chatHistory.length > 0) {
      return res;
    }
    return res;
  } catch {
    return null;
  }
}

export async function clearSaarthiPersistentHistory() {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SAARTHI_HISTORY_STORAGE_KEY);
    }
  } catch {}
  try {
    await invokeAiMentor({ mode: 'clear_memory' });
  } catch {}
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
  correctIndex = null,
  topic = 'Railway Exam',
  subject = '',
  questionId = '',
  lang = 'hi',
  fallbackHint = '',
  image = null,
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
      const resolvedCorrectIdx =
        Number.isFinite(Number(correctIndex)) && Number(correctIndex) >= 0
          ? Number(correctIndex)
          : Math.max(0, options.findIndex((o) => String(o) === String(correctOption)));
      const now = Date.now();
      list.push({
        id: targetId,
        subject: subject || topic.split('•')[0]?.trim() || 'Railway Exam',
        topic,
        question,
        options,
        correctIndex: resolvedCorrectIdx,
        ...(image ? { image } : {}),
        solution: fallbackHint || aiText,
        aiTrickNote: aiText,
        srsStreak: 0,
        srsIntervalDays: 1,
        srsReviewCount: 0,
        srsMastered: false,
        srsNextReviewAt: now,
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

export function compressImageToBase64(file, maxWidth = 1024, quality = 0.82) {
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
          width: w,
          height: h,
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function transformDataUrlToBase64(
  dataUrl,
  { rotationDeg = 0, cropRect = null, maxWidth = 1024, quality = 0.85 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!dataUrl) {
      reject(new Error('No image data'));
      return;
    }
    const img = new Image();
    img.onerror = () => reject(new Error('Invalid image data'));
    img.onload = () => {
      const rot = ((rotationDeg % 360) + 360) % 360;
      const rotCanvas = document.createElement('canvas');
      const swap = rot === 90 || rot === 270;
      rotCanvas.width = swap ? img.height : img.width;
      rotCanvas.height = swap ? img.width : img.height;
      const rCtx = rotCanvas.getContext('2d');
      rCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
      rCtx.rotate((rot * Math.PI) / 180);
      rCtx.drawImage(img, -img.width / 2, -img.height / 2);

      // Normalized cropRect { x, y, w, h } in [0..1]
      const rx = cropRect ? Math.max(0, Math.min(0.95, Number(cropRect.x || 0))) : 0;
      const ry = cropRect ? Math.max(0, Math.min(0.95, Number(cropRect.y || 0))) : 0;
      const rw = cropRect ? Math.max(0.05, Math.min(1 - rx, Number(cropRect.w || 1))) : 1;
      const rh = cropRect ? Math.max(0.05, Math.min(1 - ry, Number(cropRect.h || 1))) : 1;

      const sx = Math.round(rx * rotCanvas.width);
      const sy = Math.round(ry * rotCanvas.height);
      const sw = Math.max(10, Math.round(rw * rotCanvas.width));
      const sh = Math.max(10, Math.round(rh * rotCanvas.height));

      const scale = sw > maxWidth ? maxWidth / sw : 1;
      const outW = Math.max(1, Math.round(sw * scale));
      const outH = Math.max(1, Math.round(sh * scale));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const oCtx = outCanvas.getContext('2d');
      oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

      const nextDataUrl = outCanvas.toDataURL('image/jpeg', quality);
      resolve({
        dataUrl: nextDataUrl,
        base64: nextDataUrl.split(',')[1] || '',
        mimeType: 'image/jpeg',
        width: outW,
        height: outH,
      });
    };
    img.src = dataUrl;
  });
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startVoiceRecognition({
  lang = 'hi',
  onInterim = null,
  onFinal = null,
  onError = null,
  onEnd = null,
} = {}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.('Voice input is not supported in this browser.');
    onEnd?.();
    return null;
  }
  try {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onresult = (event) => {
      let interim = '';
      let finalStr = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalStr += transcript;
        } else {
          interim += transcript;
        }
      }
      if (interim && typeof onInterim === 'function') onInterim(interim.trim());
      if (finalStr && typeof onFinal === 'function') onFinal(finalStr.trim());
    };
    rec.onerror = (ev) => {
      onError?.(ev?.error === 'not-allowed' ? 'Mic permission denied.' : 'Could not hear clearly — retry.');
    };
    rec.onend = () => {
      onEnd?.();
    };
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {}
    };
  } catch {
    onError?.('Mic start failed.');
    onEnd?.();
    return null;
  }
}
