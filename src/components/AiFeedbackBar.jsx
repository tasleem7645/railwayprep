import React, { useEffect, useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { submitAiFeedback } from '../utils/aiMentorHelper';

export default function AiFeedbackBar({ cacheKey = '' }) {
  const [voted, setVoted] = useState(null); // 1 | -1 | null
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setVoted(null);
    setSubmitting(false);
  }, [cacheKey]);

  if (!cacheKey) return null;

  const handleVote = async (voteVal) => {
    if (submitting || voted === voteVal) return;
    setSubmitting(true);
    setVoted(voteVal);
    await submitAiFeedback(cacheKey, voteVal);
    setSubmitting(false);
  };

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={submitting}
        onClick={() => handleVote(1)}
        title="Helpful & Accurate"
        aria-label="Mark AI explanation helpful"
        className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
          voted === 1
            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
            : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-400 hover:text-emerald-300'
        }`}
      >
        <ThumbsUp className="w-3 h-3" />
        {voted === 1 && <span>Helpful</span>}
      </button>
      <button
        type="button"
        disabled={submitting}
        onClick={() => handleVote(-1)}
        title="Report Wrong / Unclear Answer"
        aria-label="Report wrong AI explanation"
        className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
          voted === -1
            ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
            : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-400 hover:text-rose-300'
        }`}
      >
        <ThumbsDown className="w-3 h-3" />
        {voted === -1 && <span>Flagged</span>}
      </button>
    </div>
  );
}
