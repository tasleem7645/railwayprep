import React, { useEffect, useMemo, useState } from 'react';
import { Layers, RotateCcw, Shuffle, CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { FLASHCARD_CATEGORIES, RAILWAY_FLASHCARDS } from '../data/railwayFlashcardsData';
import { trackEvent } from '../utils/googleServices';
import AiInlineActionCard from './AiInlineActionCard';

const STORAGE_KEY = 'railwayprep_flashcards_mastered_v1';

export default function RapidFlashcardsPanel({
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [flipped, setFlipped] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {}
  }, [masteredIds]);

  const deck = useMemo(() => {
    const base =
      selectedCat === 'all'
        ? RAILWAY_FLASHCARDS
        : RAILWAY_FLASHCARDS.filter((c) => c.category === selectedCat);
    if (shuffleSeed === 0) return base;
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 17 + shuffleSeed * 31) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [selectedCat, shuffleSeed]);

  const safeIdx = deck.length ? cardIdx % deck.length : 0;
  const currentCard = deck[safeIdx] || deck[0];
  const isMastered = Boolean(currentCard && masteredIds.includes(currentCard.id));

  const masteredInDeck = deck.filter((c) => masteredIds.includes(c.id)).length;
  const progressPct = deck.length ? Math.round((masteredInDeck / deck.length) * 100) : 0;

  const goTo = (delta) => {
    if (!deck.length) return;
    setFlipped(false);
    setCardIdx((prev) => (prev + delta + deck.length) % deck.length);
  };

  const handleToggleMastered = () => {
    if (!currentCard) return;
    const next = isMastered
      ? masteredIds.filter((id) => id !== currentCard.id)
      : [...masteredIds, currentCard.id];
    setMasteredIds(next);
    if (!isMastered) {
      trackEvent('flashcard_mastered', {
        card_id: currentCard.id,
        category: currentCard.category,
        total_mastered: next.length,
      });
      goTo(1);
    }
  };

  const handleResetProgress = () => {
    setMasteredIds([]);
    setFlipped(false);
    setCardIdx(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header + Progress Bar */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-7 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-400" />
              <span>Railway Rapid Memory Flashcards</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              18 रेलवे ज़ोन मुख्यालय, SI मात्रक, रासायनिक सूत्र, विटामिन और संविधान के प्रमुख अनुच्छेद — 1 टैप में रिवीज़न।
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-emerald-300">
              {masteredInDeck} / {deck.length} Mastered ({progressPct}%)
            </div>
            <div className="w-40 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mt-1">
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar max-w-full">
          {FLASHCARD_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCat(cat.id);
                setCardIdx(0);
                setFlipped(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-all ${
                selectedCat === cat.id
                  ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Card */}
      {currentCard && (
        <div className="bg-gradient-to-br from-slate-900 via-[#0C1322] to-slate-900 border border-teal-500/35 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
            <span>
              Card {safeIdx + 1} of {deck.length} • {currentCard.category.toUpperCase()}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setCardIdx(0);
                  setFlipped(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" /> Shuffle
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Tappable Flip Face */}
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className={`w-full min-h-[210px] rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-center break-words flex flex-col items-center justify-center gap-3 border transition-all cursor-pointer ${
              flipped
                ? 'bg-emerald-950/35 border-emerald-500/45 shadow-inner'
                : 'bg-slate-950/90 border-slate-800 hover:border-teal-500/50'
            }`}
          >
            {!flipped ? (
              <>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30 text-[10px] font-black uppercase">
                  Question Prompt — Tap to Reveal
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {currentCard.frontEn}
                </h3>
                <p className="text-sm sm:text-base font-bold text-teal-300">{currentCard.frontHi}</p>
              </>
            ) : (
              <>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase">
                  Verified Answer
                </span>
                <div className="text-xl sm:text-2xl font-black text-emerald-300 leading-snug">
                  {currentCard.back}
                </div>
                {currentCard.tip && (
                  <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{currentCard.tip}</span>
                  </p>
                )}
              </>
            )}
          </button>

          {/* Navigation & Mastery Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(-1)}
                className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => goTo(1)}
                className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleMastered}
              className={`px-5 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 cursor-pointer transition-all ${
                isMastered
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isMastered ? 'Mastered ✓ (Tap to Unmark)' : 'Got It — Mark Mastered →'}</span>
            </button>
          </div>

          <AiInlineActionCard
            key={currentCard.id}
            title="✨ AI Memory Hook & Exam Trap Check"
            subtitle="Is card ko 1 second mein yaad rakhne ki funny Hinglish trick + 1 expected RRB MCQ"
            buttonLabel="Get AI Memory Hook"
            payloadBuilder={() => ({
              mode: 'flashcard_mnemonic',
              flashcard: {
                id: currentCard.id,
                category: currentCard.category,
                frontEn: currentCard.frontEn,
                frontHi: currentCard.frontHi,
                back: currentCard.back,
                tip: currentCard.tip,
              },
            })}
            user={user}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
            compact
          />
        </div>
      )}
    </div>
  );
}
