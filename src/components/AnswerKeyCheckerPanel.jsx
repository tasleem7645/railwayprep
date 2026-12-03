import React, { useState, useRef } from 'react';
import {
  FileCheck2,
  Upload,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Share2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { parseRrbAnswerKey, SAMPLE_RRB_RESPONSE_HTML } from '../utils/answerKeyParser';
import { trackEvent } from '../utils/googleServices';

export default function AnswerKeyCheckerPanel({ onStartMock }) {
  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [markingMode, setMarkingMode] = useState('rrb_standard'); // 'rrb_standard' | 'no_negative'
  const [result, setResult] = useState(null);
  const [parseError, setParseError] = useState('');
  const fileRef = useRef(null);

  const getMarkingValues = (mode) =>
    mode === 'no_negative'
      ? { positivePerCorrect: 1, negativePerWrong: 0 }
      : { positivePerCorrect: 1, negativePerWrong: 1 / 3 };

  const evaluateInput = (text, mode = markingMode, sourceKind = 'manual') => {
    setParseError('');
    const trimmed = String(text || '').trim();
    if (!trimmed) {
      setResult(null);
      setParseError('कृपया पहले RRB Answer Key की .html फ़ाइल अपलोड करें या टेक्स्ट पेस्ट करें।');
      return;
    }
    const parsed = parseRrbAnswerKey(trimmed, getMarkingValues(mode));
    if (!parsed || parsed.totalQuestions === 0) {
      setResult(null);
      setParseError(
        'इस इनपुट में Digialm Answer Key पैटर्न (Question ID / Chosen Option / rightAns) नहीं मिला। कृपया Chrome से सेव की गई .html फ़ाइल चुनें या "Try Sample Shift" बटन आज़माएँ।'
      );
      return;
    }
    setResult(parsed);
    trackEvent('answer_key_parsed', {
      source_kind: sourceKind,
      format: parsed.format,
      total_questions: parsed.totalQuestions,
      raw_score: parsed.rawScore,
      accuracy: parsed.accuracy,
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setParseError('फ़ाइल का आकार 15 MB से कम होना चाहिए।');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawInput(content);
      evaluateInput(content, markingMode, 'file_upload');
    };
    reader.readAsText(file);
  };

  const handleModeChange = (nextMode) => {
    setMarkingMode(nextMode);
    if (rawInput.trim()) {
      evaluateInput(rawInput, nextMode, 'marking_toggle');
    }
  };

  const handleLoadSample = () => {
    setFileName('RRB_ALP_Sample_Response_Sheet.html');
    setRawInput(SAMPLE_RRB_RESPONSE_HTML);
    evaluateInput(SAMPLE_RRB_RESPONSE_HTML, markingMode, 'sample_demo');
  };

  const handleReset = () => {
    setRawInput('');
    setFileName('');
    setResult(null);
    setParseError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleShareWhatsApp = () => {
    if (!result) return;
    trackEvent('tool_whatsapp_share', {
      tool_name: 'answer-key',
      raw_score: result.rawScore,
    });
    const text = `🎯 *RRB Answer Key Score Report (RailwayPrep PRO)*\nExam: ${result.examTitle}\nRaw Score: *${result.rawScore}* / ${result.totalQuestions}\n✅ Right: ${result.correct} | ❌ Wrong: ${result.wrong} | Accuracy: *${result.accuracy}%*\n\nअपनी Answer Key यहाँ चेक करें 👇\nhttps://railwayprep.com/tools/rrb-answer-key-calculator`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Input & Instructions */}
      <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-teal-400" />
              <span>RRB Answer Key / Response Sheet Score Checker</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              अपनी ऑफिशियल RRB / TCS iON Digialm Answer Key से तुरंत सही, गलत, -0.33 निगेटिव मार्किंग व सेक्शन-वार स्कोर निकालें।
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Try Sample Shift</span>
          </button>
        </div>

        {/* Step-by-step Mobile/Desktop Guide */}
        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-slate-300 space-y-1">
          <div className="font-bold text-teal-300">📱 फोन से Answer Key कैसे चेक करें (100% प्राइवेट — डेटा आपके ब्राउज़र में ही रहता है):</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            1. Chrome में अपनी RRB Digialm Answer Key खोलें → ऊपर दाएँ <strong>⋮ → Download (पेज सेव करें)</strong> दबाकर <code>.html</code> फ़ाइल सेव करें।
            <br />
            2. नीचे <strong>Upload Answer Key .html</strong> पर वह फ़ाइल चुनें (या HTML/टेक्स्ट पेस्ट करें) और तुरंत शुद्ध अंक देखें।
          </p>
        </div>

        {/* Negative Marking Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => handleModeChange('rrb_standard')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                markingMode === 'rrb_standard' ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              RRB Standard (+1 / -0.33)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('no_negative')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                markingMode === 'no_negative' ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              No Negative (+1 / 0)
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".html,.htm,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-teal-950/40"
          >
            <Upload className="w-4 h-4" />
            <span>{fileName ? 'Change .HTML File' : 'Upload Answer Key .HTML'}</span>
          </button>
        </div>

        {fileName && (
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 rounded-xl">
            <span className="truncate">Loaded: {fileName}</span>
            <button type="button" onClick={handleReset} className="text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer ml-2 shrink-0">
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        )}

        <div>
          <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
            या अपनी Response Sheet का HTML / कॉपी किया टेक्स्ट यहाँ पेस्ट करें:
          </label>
          <textarea
            rows={5}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Digialm Response Sheet HTML या कॉपी टेक्स्ट (Question ID / Chosen Option) यहाँ पेस्ट करें..."
            className="w-full rounded-2xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:outline-none p-3 text-xs font-mono text-slate-200"
          />
        </div>

        {parseError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{parseError}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => evaluateInput(rawInput, markingMode, 'manual_calculate')}
            className="px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg shadow-teal-950/40"
          >
            Calculate My RRB Score →
          </button>
          {rawInput && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right: Parsed Score Report */}
      <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-[#0C1322] to-slate-900 border border-teal-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
        {result ? (
          <>
            <div>
              <div className="text-[11px] font-bold text-teal-300 uppercase tracking-wider truncate">
                {result.examTitle}
              </div>
              <div className="text-4xl sm:text-5xl font-black text-white mt-2">
                {result.rawScore}{' '}
                <span className="text-lg text-slate-500 font-semibold">/ {result.totalQuestions}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Positive: <span className="text-emerald-400 font-bold">+{result.positiveMarks}</span> • Negative:{' '}
                <span className="text-rose-400 font-bold">-{result.negativePenalty}</span> • Accuracy:{' '}
                <span className="text-amber-300 font-bold">{result.accuracy}%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/25">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <div className="text-base font-black text-emerald-300">{result.correct}</div>
                <div className="text-[10px] text-slate-400">Right</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-rose-500/25">
                <XCircle className="w-4 h-4 text-rose-400 mx-auto mb-1" />
                <div className="text-base font-black text-rose-300">{result.wrong}</div>
                <div className="text-[10px] text-slate-400">Wrong</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                <div className="text-xs font-bold text-slate-400 mb-1">--</div>
                <div className="text-base font-black text-slate-200">{result.unattempted}</div>
                <div className="text-[10px] text-slate-400">Skipped</div>
              </div>
            </div>

            {result.warnings?.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                {result.warnings[0]}
              </div>
            )}

            {/* Section Breakdown */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Section Breakdown</div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {result.sections.map((sec) => (
                  <div
                    key={sec.name}
                    className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{sec.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {sec.correct}R / {sec.wrong}W / {sec.unattempted}S (of {sec.total})
                      </div>
                    </div>
                    <div className="font-black text-teal-300 shrink-0">{sec.rawScore}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Score Report on WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => onStartMock?.()}
                className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Practice Weak Subjects in CBT Mock</span>
              </button>
            </div>
          </>
        ) : (
          <div className="py-10 text-center space-y-3">
            <FileCheck2 className="w-10 h-10 text-teal-400/70 mx-auto" />
            <div className="text-sm font-black text-white">Your Answer Key Analysis Appears Here</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              अपनी Digialm <code>.html</code> फ़ाइल अपलोड करें या डेमो देखने के लिए <strong>&ldquo;Try Sample Shift&rdquo;</strong> दबाएँ।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
