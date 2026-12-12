import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Image as ImageIcon, RotateCcw } from 'lucide-react';
import { FORM_REJECTION_CHECKS } from '../data/trafficToolsData';
import { trackEvent } from '../utils/googleServices';

export default function FormRejectionCheckerPanel({ onSwitchTool }) {
  // 'yes' | 'no' per item id
  const [answers, setAnswers] = useState({});

  const answeredCount = Object.keys(answers).length;
  const totalCount = FORM_REJECTION_CHECKS.length;
  const riskItems = FORM_REJECTION_CHECKS.filter((c) => answers[c.id] === 'no');
  const safeCount = FORM_REJECTION_CHECKS.filter((c) => answers[c.id] === 'yes').length;

  const handleSet = (id, val) => {
    setAnswers((prev) => {
      const next = { ...prev, [id]: val };
      if (Object.keys(next).length === totalCount) {
        const risks = FORM_REJECTION_CHECKS.filter((c) => next[c.id] === 'no').length;
        trackEvent('form_rejection_audit_complete', { risk_count: risks });
      }
      return next;
    });
  };

  return (
    <div className="rp-tool-a grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <span>RRB Form Rejection Pre-Check Audit</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Check these 8 official CEN rules before submitting your application, so your form is not rejected for a photo, signature or document error.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="space-y-3">
          {FORM_REJECTION_CHECKS.map((item, idx) => {
            const val = answers[item.id];
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  val === 'no'
                    ? 'bg-rose-950/20 border-rose-500/40'
                    : val === 'yes'
                    ? 'bg-emerald-950/20 border-emerald-500/35'
                    : 'bg-slate-950/80 border-slate-800'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                  <span className="text-teal-400 mr-1.5">{idx + 1}.</span>
                  {item.question}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSet(item.id, 'yes')}
                    className={`px-4 py-1.5 rounded-xl font-black cursor-pointer border ${
                      val === 'yes'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    ✓ Yes, this is correct
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSet(item.id, 'no')}
                    className={`px-4 py-1.5 rounded-xl font-black cursor-pointer border ${
                      val === 'no'
                        ? 'bg-rose-500 text-white border-rose-400'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    ✕ No / Not sure
                  </button>
                </div>

                {val === 'no' && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{item.fixTip}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Summary Panel */}
      <div className="lg:col-span-4 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-900 border border-teal-500/30 rounded-3xl p-4 sm:p-7 shadow-2xl space-y-5">
        <div>
          <div className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">Audit Status</div>
          <div className="text-3xl font-black text-white mt-1">
            {safeCount} <span className="text-base text-slate-400">/ {totalCount} Checks Passed</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Answered: {answeredCount} of {totalCount}
          </div>
        </div>

        {answeredCount === totalCount && riskItems.length === 0 ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 space-y-1">
            <div className="font-black flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-4 h-4" /> Form Ready &amp; Safe!
            </div>
            <p>All 8 basic form rules look correct. Review the preview PDF once more before final submission.</p>
          </div>
        ) : riskItems.length > 0 ? (
          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 space-y-1">
            <div className="font-black flex items-center gap-1.5 text-rose-300">
              <AlertTriangle className="w-4 h-4" /> {riskItems.length} Rejection Risk(s) Found!
            </div>
            <p>Please fix the points highlighted in red before submitting the form.</p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
            Answer all 8 questions to complete your form safety check.
          </div>
        )}

        <button
          type="button"
          onClick={() => onSwitchTool?.('photo-resizer')}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
          <span>Fix Photo / Signature KB Size Now →</span>
        </button>
      </div>
    </div>
  );
}
