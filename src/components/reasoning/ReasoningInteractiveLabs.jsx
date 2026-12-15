import React, { useState, useMemo } from 'react';
import {
  Compass, RotateCw, Layers, GitFork, Users, Sparkles, Sun, Sunset, Box, ArrowRight, CheckCircle2, XCircle, RefreshCw
} from 'lucide-react';

const OPPOSITE_MNEMONICS = [
  ['A', 'Z', 'Azaad / A-to-Z'],
  ['B', 'Y', 'Boy / By'],
  ['C', 'X', 'Crux / Six'],
  ['D', 'W', 'Dew / Door Window'],
  ['E', 'V', 'Evening / Love'],
  ['F', 'U', 'For You / Full'],
  ['G', 'T', 'GT Road'],
  ['H', 'S', 'High School'],
  ['I', 'R', 'Indian Railway'],
  ['J', 'Q', 'Jungle Queen'],
  ['K', 'P', 'Kanpur / PK'],
  ['L', 'O', 'Love / LO'],
  ['M', 'N', 'Man / Moon'],
];

const EJOTY_SET = new Set([5, 10, 15, 20, 25]);

function AlphabetCodingLab({ isHi }) {
  const [selectedPos, setSelectedPos] = useState(9); // Default 'I' -> Indian Railway 'R'
  const [dir1, setDir1] = useState('L');
  const [n1, setN1] = useState(7);
  const [dir2, setDir2] = useState('R');
  const [n2, setN2] = useState(5);
  const [seriesMode, setSeriesMode] = useState('usual'); // usual | reverse | first_half | second_half

  const alphabetOrder = useMemo(() => {
    const base = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
    if (seriesMode === 'reverse') return [...base].reverse();
    if (seriesMode === 'first_half') return [...base.slice(0, 13).reverse(), ...base.slice(13)];
    if (seriesMode === 'second_half') return [...base.slice(0, 13), ...base.slice(13).reverse()];
    return base;
  }, [seriesMode]);

  const calcResult = useMemo(() => {
    // Question wording: "nth from dir1 + mth to dir2" -> Left+Right = +, Same = -
    const sameSide = dir1 === dir2;
    const rawPos = sameSide ? n1 - n2 : n1 + n2;
    let clamped = rawPos;
    let wrapNote = '';
    if (clamped <= 0) {
      clamped += 26;
      wrapNote = isHi ? `${rawPos} ≤ 0 → +26 करें = ${clamped}` : `${rawPos} ≤ 0 → add 26 = ${clamped}`;
    } else if (clamped > 26) {
      clamped -= 26;
      wrapNote = isHi ? `${rawPos} > 26 → −26 करें = ${clamped}` : `${rawPos} > 26 → subtract 26 = ${clamped}`;
    }
    const posFromLeft = dir1 === 'R' ? 27 - clamped : clamped;
    const letter = alphabetOrder[posFromLeft - 1] || '?';
    return { sameSide, rawPos, clamped, posFromLeft, letter, wrapNote };
  }, [dir1, n1, dir2, n2, alphabetOrder, isHi]);

  const activeLetter = String.fromCharCode(64 + selectedPos);
  const oppPos = 27 - selectedPos;
  const oppLetter = String.fromCharCode(64 + oppPos);
  const mnemonic =
    OPPOSITE_MNEMONICS.find(([a, b]) => a === activeLetter || b === activeLetter)?.[2] || `${activeLetter}-${oppLetter}`;

  return (
    <div className="space-y-5">
      {/* 1. 3D Flipping EJOTY & Opposite Pair Matrix */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
              {isHi ? '3D EJOTY व Opposite Pair कार्ड्स (Sum = 27)' : '3D EJOTY & Opposite Pair Explorer (Sum = 27)'}
            </h3>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
              {isHi ? 'किसी भी अक्षर पर टैप करें — तुरंत उसकी Rank, 27−Rank और Memory Trick देखें' : 'Tap any letter block to inspect forward rank, reverse rank & opposite mnemonic'}
            </p>
          </div>
          <div className="rp-keep-dark px-3 py-1.5 rounded-xl bg-[#181B22] border border-[#2A303E] text-xs font-extrabold text-white flex items-center gap-2">
            <span className="text-[#FF8A3D]">{activeLetter} ({selectedPos})</span>
            <span>↔</span>
            <span className="text-[#4ADE80]">{oppLetter} ({oppPos})</span>
            <span className="text-slate-300 hidden sm:inline">• {mnemonic}</span>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-13 gap-1.5">
          {Array.from({ length: 26 }, (_, idx) => {
            const rank = idx + 1;
            const ch = String.fromCharCode(64 + rank);
            const isSelected = rank === selectedPos;
            const isOpp = rank === oppPos;
            const isEjoty = EJOTY_SET.has(rank);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedPos(rank)}
                className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white scale-105 shadow-md'
                    : isOpp
                    ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/25 border-[#16A34A] text-[#166534] dark:text-[#4ADE80]'
                    : isEjoty
                    ? 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/25 border-[#1D6FB8]/50 text-[#1D6FB8] dark:text-[#7DD3FC]'
                    : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]/50'
                }`}
              >
                <div className="text-xs sm:text-sm font-black leading-none">{ch}</div>
                <div className={`text-[10px] font-bold mt-0.5 tabular-nums ${isSelected ? 'text-orange-100' : 'opacity-75'}`}>
                  {rank}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1] pt-1">
          <span>{isHi ? 'नीला = EJOTY (5, 10, 15, 20, 25)' : 'Blue = EJOTY Anchor (5, 10, 15, 20, 25)'}</span>
          <span className="text-[#EA580C] dark:text-[#FF8A3D]">
            {activeLetter}({selectedPos}) + {oppLetter}({oppPos}) = {selectedPos + oppPos} • Trick: {mnemonic}
          </span>
        </div>
      </div>

      {/* 2. Interactive Alphabetical Series Side & Half-Reverse Simulator */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
            {isHi ? 'L/R पोज़िशन कैलकुलेटर (Same = − | Opposite = +)' : 'Live L/R Position Solver (Same = − | Opposite = +)'}
          </h4>
          <select
            value={seriesMode}
            onChange={(e) => setSeriesMode(e.target.value)}
            aria-label="Alphabet series order"
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#F8FAFC]"
          >
            <option value="usual">{isHi ? 'सामान्य वर्णमाला (A → Z)' : 'Usual Alphabet (A → Z)'}</option>
            <option value="reverse">{isHi ? 'उल्टी वर्णमाला (Z → A)' : 'Reverse Order (Z → A)'}</option>
            <option value="first_half">{isHi ? 'प्रथम अर्धांश उल्टा (M→A, N→Z)' : '1st Half Reverse (M→A, N→Z)'}</option>
            <option value="second_half">{isHi ? 'द्वितीय अर्धांश उल्टा (A→M, Z→N)' : '2nd Half Reverse (A→M, Z→N)'}</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-[#5B6570] dark:text-[#94A3B8]">{isHi ? 'पहली दिशा (End)' : 'Reference End'}</span>
            <select
              value={dir1}
              onChange={(e) => setDir1(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-[#111827] dark:text-[#F8FAFC]"
            >
              <option value="L">{isHi ? 'बाएँ से (Left)' : 'From Left (L)'}</option>
              <option value="R">{isHi ? 'दाएँ से (Right)' : 'From Right (R)'}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#5B6570] dark:text-[#94A3B8]">{isHi ? 'पहला स्थान (N₁)' : '1st Position (N₁)'}</span>
            <input
              type="number"
              min={1}
              max={26}
              value={n1}
              onChange={(e) => setN1(Math.max(1, Math.min(26, Number(e.target.value) || 1)))}
              className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-[#111827] dark:text-[#F8FAFC]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#5B6570] dark:text-[#94A3B8]">{isHi ? 'दूसरी दिशा (Move)' : 'Second Move'}</span>
            <select
              value={dir2}
              onChange={(e) => setDir2(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-[#111827] dark:text-[#F8FAFC]"
            >
              <option value="L">{isHi ? 'के बाएँ (Left)' : 'To Left (L)'}</option>
              <option value="R">{isHi ? 'के दाएँ (Right)' : 'To Right (R)'}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#5B6570] dark:text-[#94A3B8]">{isHi ? 'दूसरा कदम (N₂)' : '2nd Step (N₂)'}</span>
            <input
              type="number"
              min={1}
              max={20}
              value={n2}
              onChange={(e) => setN2(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-[#111827] dark:text-[#F8FAFC]"
            />
          </label>
        </div>

        <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5">
            <div>
              <strong>{isHi ? 'नियम:' : 'Rule:'}</strong>{' '}
              {dir1}({n1}) {calcResult.sameSide ? '−' : '+'} {dir2}({n2}) ={' '}
              <span className="font-mono font-black text-[#EA580C] dark:text-[#FF8A3D]">
                {calcResult.rawPos} ({dir1 === 'L' ? 'Left' : 'Right'})
              </span>
              {calcResult.wrapNote ? ` • ${calcResult.wrapNote}` : ''}
            </div>
            {dir1 === 'R' && (
              <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                {isHi ? `दाएँ से बाएँ रूपांतरण: 27 − ${calcResult.clamped} = Left से ${calcResult.posFromLeft}` : `Right-to-Left convert: 27 − ${calcResult.clamped} = ${calcResult.posFromLeft} from Left`}
              </div>
            )}
          </div>
          <div className="px-4 py-2 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/20 border border-[#BBF7D0] dark:border-[#16A34A]/40 text-sm font-black text-[#166534] dark:text-[#4ADE80]">
            Ans = {calcResult.letter}
          </div>
        </div>
      </div>
    </div>
  );
}

function Direction3DLab({ isHi }) {
  const [tilt3D, setTilt3D] = useState(true);
  const [moves, setMoves] = useState([
    { dir: 'N', dist: 4 },
    { dir: 'E', dist: 3 },
  ]);
  const [sunTime, setSunTime] = useState('morning'); // morning | evening
  const [facing, setFacing] = useState('N'); // N | S | E | W

  const addMove = (dir, dist = 2) => {
    setMoves((prev) => (prev.length >= 6 ? [...prev.slice(1), { dir, dist }] : [...prev, { dir, dist }]));
  };

  const pathData = useMemo(() => {
    let x = 0;
    let y = 0;
    const pts = [{ x: 0, y: 0, label: 'Start' }];
    moves.forEach((m) => {
      if (m.dir === 'N') y += m.dist;
      else if (m.dir === 'S') y -= m.dist;
      else if (m.dir === 'E') x += m.dist;
      else if (m.dir === 'W') x -= m.dist;
      pts.push({ x, y, label: `${m.dir} ${m.dist}` });
    });
    const dist = Math.round(Math.hypot(x, y) * 100) / 100;
    const dirStr =
      x === 0 && y === 0
        ? isHi ? 'प्रारंभिक बिंदु (0)' : 'At Start'
        : `${y > 0 ? 'North' : y < 0 ? 'South' : ''}${y !== 0 && x !== 0 ? '-' : ''}${x > 0 ? 'East' : x < 0 ? 'West' : ''}`;
    return { pts, x, y, dist, dirStr };
  }, [moves, isHi]);

  const shadowResult = useMemo(() => {
    const shadowTo = sunTime === 'morning' ? 'West' : 'East';
    // Relative to person's face:
    const map = {
      N: { West: { en: 'To your LEFT', hi: 'आपके बाएँ (Left)' }, East: { en: 'To your RIGHT', hi: 'आपके दाएँ (Right)' } },
      S: { West: { en: 'To your RIGHT', hi: 'आपके दाएँ (Right)' }, East: { en: 'To your LEFT', hi: 'आपके बाएँ (Left)' } },
      E: { West: { en: 'BEHIND you (Back)', hi: 'आपके पीछे (Back)' }, East: { en: 'IN FRONT of you', hi: 'आपके सामने (Front)' } },
      W: { West: { en: 'IN FRONT of you', hi: 'आपके सामने (Front)' }, East: { en: 'BEHIND you (Back)', hi: 'आपके पीछे (Back)' } },
    };
    return { shadowTo, rel: map[facing][shadowTo] };
  }, [sunTime, facing]);

  // SVG scaling to center path inside 220x220 box
  const scale = 14;
  const ox = 110;
  const oy = 110;
  const clampCoord = (v, center) => Math.max(16, Math.min(204, center + v * scale));
  const svgPts = pathData.pts.map((p) => `${clampCoord(p.x, ox)},${clampCoord(-p.y, oy)}`).join(' ');
  const endPt = pathData.pts[pathData.pts.length - 1];

  return (
    <div className="space-y-5">
      {/* 1. 3D Compass & Pythagoras Path Simulator */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
              {isHi ? '3D कम्पास व पाइथागोरस दूरी सिम्युलेटर' : '3D Perspective Compass & Pythagoras Simulator'}
            </h3>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
              {isHi ? 'कदम जोड़ें और समकोण कर्ण √(N-S)² + (E-W)² लाइव देखें' : 'Add N/E/S/W steps to inspect live vector path & √(Δx² + Δy²)'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTilt3D((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-[#181B22] text-white rp-keep-dark text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
          >
            <Box className="w-3.5 h-3.5 text-[#FF8A3D]" />
            <span>{tilt3D ? '3D Isometric ON' : '2D Top View'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 flex justify-center py-2 overflow-hidden">
            <div
              className="transition-transform duration-500 rounded-2xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#141822] shadow-lg p-2"
              style={{
                transform: tilt3D ? 'perspective(900px) rotateX(28deg) rotateZ(-8deg)' : 'none',
              }}
            >
              <svg viewBox="0 0 220 220" className="w-52 h-52 sm:w-56 sm:h-56" aria-label="3D Direction and Pythagoras grid">
                <defs>
                  <pattern id="rpDirGrid" width="14" height="14" patternUnits="userSpaceOnUse">
                    <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="220" height="220" fill="url(#rpDirGrid)" rx="14" />
                <line x1="110" y1="12" x2="110" y2="208" stroke="rgba(148,163,184,0.5)" strokeDasharray="3,3" />
                <line x1="12" y1="110" x2="208" y2="110" stroke="rgba(148,163,184,0.5)" strokeDasharray="3,3" />
                <text x="110" y="16" textAnchor="middle" fontSize="10" fontWeight="900" fill="#EA580C">N (0°)</text>
                <text x="110" y="213" textAnchor="middle" fontSize="10" fontWeight="900" fill="#64748B">S (180°)</text>
                <text x="206" y="106" textAnchor="end" fontSize="10" fontWeight="900" fill="#64748B">E</text>
                <text x="14" y="106" textAnchor="start" fontSize="10" fontWeight="900" fill="#64748B">W</text>
                {/* Hypotenuse */}
                <line
                  x1={ox}
                  y1={oy}
                  x2={clampCoord(endPt.x, ox)}
                  y2={clampCoord(-endPt.y, oy)}
                  stroke="#16A34A"
                  strokeWidth="2.5"
                  strokeDasharray="4,3"
                />
                {/* Walk Path */}
                <polyline fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={svgPts} />
                <circle cx={ox} cy={oy} r="5" fill="#1D6FB8" />
                <circle cx={clampCoord(endPt.x, ox)} cy={clampCoord(-endPt.y, oy)} r="6" fill="#16A34A" stroke="#fff" strokeWidth="2" />
              </svg>
            </div>
          </div>

          <div className="md:col-span-6 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { dir: 'N', dist: 3, label: '+3m North' },
                { dir: 'E', dist: 4, label: '+4m East' },
                { dir: 'S', dist: 3, label: '+3m South' },
                { dir: 'W', dist: 2, label: '+2m West' },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => addMove(b.dir, b.dist)}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {b.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setMoves([{ dir: 'N', dist: 4 }, { dir: 'E', dist: 3 }])}
                className="px-2.5 py-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1] cursor-pointer inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5 text-xs">
              <div className="text-[#475569] dark:text-[#CBD5E1]">
                <strong>NESW Cancel Trick:</strong> North − South = <strong>{pathData.y}</strong> | East − West = <strong>{pathData.x}</strong>
              </div>
              <div className="font-mono font-bold text-[#EA580C] dark:text-[#FF8A3D]">
                Distance D = √({pathData.x}² + {pathData.y}²) = {pathData.dist} units
              </div>
              <div className="font-extrabold text-[#16A34A] dark:text-[#4ADE80]">
                {isHi ? 'प्रारंभ से अंतिम दिशा:' : 'Direction from Start:'} {pathData.dirStr}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sunlight Shadow Simulator */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <h4 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          {isHi ? 'सुबह vs शाम परछाई (Shadow) 3D रूल टेस्टर' : 'Morning vs Evening Sunlight Shadow Simulator'}
        </h4>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSunTime('morning')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 border ${
              sunTime === 'morning'
                ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#CBD5E1]'
            }`}
          >
            <Sun className="w-3.5 h-3.5" /> {isHi ? 'सुबह (सूर्य East → परछाई West)' : 'Morning (Sun East)'}
          </button>
          <button
            type="button"
            onClick={() => setSunTime('evening')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 border ${
              sunTime === 'evening'
                ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#CBD5E1]'
            }`}
          >
            <Sunset className="w-3.5 h-3.5" /> {isHi ? 'शाम (सूर्य West → परछाई East)' : 'Evening (Sun West)'}
          </button>
          <div className="flex items-center gap-1 ml-auto">
            {['N', 'S', 'E', 'W'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFacing(f)}
                className={`w-8 h-8 rounded-lg text-xs font-black cursor-pointer border ${
                  facing === f
                    ? 'bg-[#1D6FB8] border-[#1D6FB8] text-white rp-keep-white'
                    : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#CBD5E1]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="text-[#475569] dark:text-[#CBD5E1]">
            {isHi ? `दिशा मुख: ${facing} | परछाई हमेशा: ${shadowResult.shadowTo}` : `Facing: ${facing} | Ground Shadow: ${shadowResult.shadowTo}`}
          </span>
          <span className="font-black text-[#16A34A] dark:text-[#4ADE80]">
            {shadowResult.rel[isHi ? 'hi' : 'en']}
          </span>
        </div>
      </div>
    </div>
  );
}

function SittingRankingPuzzle3DLab({ isHi }) {
  const [facingInside, setFacingInside] = useState(true);
  const [activeSeat, setActiveSeat] = useState(0);
  const [leftPos, setLeftPos] = useState(12);
  const [rightPos, setRightPos] = useState(18);
  const [midCount, setMidCount] = useState(4);
  const [activeFloor, setActiveFloor] = useState(5);

  const seats = ['A', 'B', 'C', 'D', 'E', 'F'];
  const totalRank = leftPos + rightPos - 1;
  const maxRank = leftPos + rightPos + midCount;
  const minOverlapPossible = Math.min(leftPos, rightPos) - 2 >= midCount;
  const minRank = minOverlapPossible ? leftPos + rightPos - midCount - 2 : null;

  return (
    <div className="space-y-5">
      {/* 1. 3D Isometric Circular Table & Dynamic Left/Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
              {isHi ? '3D राउंड टेबल सिम्युलेटर (L / R एरो)' : '3D Round Table Left/Right Simulator'}
            </h3>
            <button
              type="button"
              onClick={() => setFacingInside((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-[#181B22] text-white rp-keep-dark text-[11px] font-black cursor-pointer"
            >
              {facingInside ? (isHi ? 'अंदर की ओर (Center)' : 'Facing Center') : (isHi ? 'बाहर की ओर (Outside)' : 'Facing Outside')}
            </button>
          </div>

          <div className="flex justify-center py-2">
            <svg viewBox="0 0 240 200" className="w-60 h-48" aria-label="3D Circular Sitting Table">
              {/* 3D tilted ellipse table */}
              <ellipse cx="120" cy="108" rx="68" ry="48" fill="#1E293B" stroke="#EA580C" strokeWidth="2.5" opacity="0.92" />
              <ellipse cx="120" cy="102" rx="68" ry="48" fill="#334155" stroke="#FB923C" strokeWidth="1.5" />
              <text x="120" y="106" textAnchor="middle" fontSize="10" fontWeight="800" fill="#F8FAFC">
                {facingInside ? 'INWARD (CW=Left)' : 'OUTWARD (CW=Right)'}
              </text>
              {seats.map((name, i) => {
                const ang = (i * 60 - 90) * (Math.PI / 180);
                const sx = 120 + Math.cos(ang) * 90;
                const sy = 102 + Math.sin(ang) * 68;
                const selected = i === activeSeat;
                const nextCw = (activeSeat + 1) % 6;
                const prevCcw = (activeSeat + 5) % 6;
                const rightIdx = facingInside ? prevCcw : nextCw;
                const leftIdx = facingInside ? nextCw : prevCcw;
                const roleTag = selected ? 'SELF' : i === rightIdx ? 'R' : i === leftIdx ? 'L' : '';
                const fill = selected ? '#EA580C' : i === rightIdx ? '#16A34A' : i === leftIdx ? '#1D6FB8' : '#0F172A';
                return (
                  <g key={name} onClick={() => setActiveSeat(i)} style={{ cursor: 'pointer' }}>
                    <circle cx={sx} cy={sy} r="15" fill={fill} stroke="#F8FAFC" strokeWidth="2" />
                    <text x={sx} y={sy + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">
                      {name}{roleTag && !selected ? `(${roleTag})` : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] text-center font-semibold">
            {isHi
              ? 'टैप करें किसी सीट पर: हरा = ठीक दाएँ (Right) | नीला = ठीक बाएँ (Left)'
              : 'Tap any seat: Green = Immediate Right | Blue = Immediate Left'}
          </p>
        </div>

        {/* 2. 3D Isometric Skyscraper Floor & Puzzle Stack */}
        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
          <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
            {isHi ? '3D फ़्लोर पहेली बिल्डिंग (Floor 7 → 1)' : '3D Isometric Floor Puzzle Stack (7 → 1)'}
          </h3>
          <div className="grid grid-cols-1 gap-1.5 perspective-[700px]">
            {[7, 6, 5, 4, 3, 2, 1].map((fl) => {
              const active = fl === activeFloor;
              return (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setActiveFloor(fl)}
                  style={{ transform: active ? 'translateX(6px) scale(1.02)' : 'none' }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white shadow-md'
                      : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]/50'
                  }`}
                >
                  <span>Floor {fl} ({fl % 2 === 0 ? 'Even' : 'Odd'})</span>
                  <span className="text-[11px] opacity-85">
                    {fl === 7 ? 'Topmost / सबसे ऊपर' : fl === 1 ? 'Ground / निचली' : `Between ${fl - 1} & ${fl + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Live Ranking Overlap Slider */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <h4 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          {isHi ? 'Ranking फॉर्मूला लाइव कैलकुलेटर (Total / Max / Min Overlap)' : 'Live Ranking Total, Max & Min Overlap Solver'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-[#475569] dark:text-[#94A3B8]">Left Rank (L): <strong>{leftPos}</strong></span>
            <input type="range" min={3} max={25} value={leftPos} onChange={(e) => setLeftPos(Number(e.target.value))} className="w-full accent-[#EA580C]" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#475569] dark:text-[#94A3B8]">Right Rank (R): <strong>{rightPos}</strong></span>
            <input type="range" min={3} max={25} value={rightPos} onChange={(e) => setRightPos(Number(e.target.value))} className="w-full accent-[#EA580C]" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#475569] dark:text-[#94A3B8]">Middle (M): <strong>{midCount}</strong></span>
            <input type="range" min={0} max={15} value={midCount} onChange={(e) => setMidCount(Number(e.target.value))} className="w-full accent-[#16A34A]" />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
            <div className="text-[#5B6570] dark:text-[#94A3B8] font-bold">Single Person T = L + R − 1</div>
            <div className="text-base font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{totalRank}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/15 border border-[#BBF7D0] dark:border-[#16A34A]/30">
            <div className="text-[#166534] dark:text-[#86EFAC] font-bold">Max (No Overlap) = L + R + M</div>
            <div className="text-base font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{maxRank}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FFF7ED] dark:bg-[#EA580C]/15 border border-[#FED7AA] dark:border-[#EA580C]/30">
            <div className="text-[#9A3412] dark:text-[#FDBA74] font-bold">Min Overlap = L + R − M − 2</div>
            <div className="text-base font-black text-[#EA580C] dark:text-[#FF8A3D] tabular-nums">
              {minRank !== null ? minRank : isHi ? 'Overlapping असंभव!' : 'Overlap Impossible!'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BloodAgeLab({ isHi }) {
  const [selectedGen, setSelectedGen] = useState('spouse'); // gp | parents | spouse | child
  const [ageGap, setAgeGap] = useState(6);
  const [shiftYears, setShiftYears] = useState(5);
  const aNow = 24;
  const bNow = aNow - ageGap;

  const PRESET_DESC = {
    gp: { en: 'Gen +2: Grandfather (+ square) = Grandmother (− circle)', hi: 'पीढ़ी +2: दादा/नाना (□ +) = दादी/नानी (○ −)' },
    parents: { en: 'Gen +1: Father (□ +) = Mother (− circle) | Paternal Uncle/Aunt', hi: 'पीढ़ी +1: पिता (□ +) = माता (○ −) | चाचा/बुआ/मामा' },
    spouse: { en: 'Gen 0: Horizontal = Couple (═) | Single bar (──) Sibling / Cousin', hi: 'पीढ़ी 0: पति-पत्नी (═) | भाई-बहन (──)' },
    child: { en: 'Gen −1: Vertical downward line → Son (□) / Daughter (○)', hi: 'पीढ़ी −1: नीचे की ओर रेखा → पुत्र (□) / पुत्री (○)' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Interactive 3-Gen Family Tree */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          {isHi ? '3-पीढ़ी रक्त संबंध ट्री नियम (□ Male / ○ Female)' : '3-Generation Family Tree Convention (□ Male / ○ Female)'}
        </h3>
        <svg viewBox="0 0 280 185" className="w-full max-w-xs mx-auto" aria-label="Blood relation symbol tree">
          {/* Gen +2 */}
          <g onClick={() => setSelectedGen('gp')} style={{ cursor: 'pointer' }}>
            <rect x="75" y="10" width="32" height="24" rx="4" fill={selectedGen === 'gp' ? '#EA580C' : '#1D6FB8'} />
            <text x="91" y="26" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">GP+</text>
            <line x1="107" y1="20" x2="173" y2="20" stroke="#94A3B8" strokeWidth="2" />
            <line x1="107" y1="25" x2="173" y2="25" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="189" cy="22" r="14" fill={selectedGen === 'gp' ? '#EA580C' : '#E11D48'} />
            <text x="189" y="26" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">GM−</text>
          </g>
          <line x1="140" y1="25" x2="140" y2="68" stroke="#64748B" strokeWidth="2" />
          {/* Gen +1 */}
          <g onClick={() => setSelectedGen('parents')} style={{ cursor: 'pointer' }}>
            <rect x="65" y="68" width="32" height="24" rx="4" fill={selectedGen === 'parents' ? '#EA580C' : '#1D6FB8'} />
            <text x="81" y="84" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">F+</text>
            <line x1="97" y1="78" x2="128" y2="78" stroke="#94A3B8" strokeWidth="2" />
            <line x1="97" y1="83" x2="128" y2="83" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="143" cy="80" r="14" fill={selectedGen === 'parents' ? '#EA580C' : '#E11D48'} />
            <text x="143" y="84" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">M−</text>
            <line x1="157" y1="80" x2="196" y2="80" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4,2" />
            <circle cx="212" cy="80" r="14" fill={selectedGen === 'parents' ? '#EA580C' : '#7C3AED'} />
            <text x="212" y="84" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="900">Aunt</text>
          </g>
          <line x1="112" y1="83" x2="112" y2="125" stroke="#64748B" strokeWidth="2" />
          {/* Gen 0 & -1 */}
          <g onClick={() => setSelectedGen('spouse')} style={{ cursor: 'pointer' }}>
            <rect x="65" y="125" width="32" height="24" rx="4" fill={selectedGen === 'spouse' ? '#16A34A' : '#1D6FB8'} />
            <text x="81" y="141" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">You+</text>
            <line x1="97" y1="135" x2="132" y2="135" stroke="#94A3B8" strokeWidth="2" />
            <line x1="97" y1="140" x2="132" y2="140" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="147" cy="137" r="14" fill={selectedGen === 'spouse' ? '#16A34A' : '#E11D48'} />
            <text x="147" y="141" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">W−</text>
          </g>
          <line x1="114" y1="140" x2="114" y2="158" stroke="#64748B" strokeWidth="2" />
          <g onClick={() => setSelectedGen('child')} style={{ cursor: 'pointer' }}>
            <rect x="98" y="158" width="32" height="22" rx="4" fill={selectedGen === 'child' ? '#EA580C' : '#0F172A'} />
            <text x="114" y="173" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="900">Son+</text>
          </g>
        </svg>
        <div className="p-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] text-center">
          {PRESET_DESC[selectedGen][isHi ? 'hi' : 'en']}
        </div>
      </div>

      {/* Age Difference Invariance Simulator */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3 flex flex-col justify-between">
        <div className="space-y-2">
          <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
            {isHi ? 'आयु अंतर नियम (Age Difference Never Changes!)' : 'Age Difference Invariance Simulator'}
          </h3>
          <div className="space-y-2 text-xs">
            <label className="block">
              <span className="font-bold text-[#475569] dark:text-[#94A3B8]">
                {isHi ? 'आयु का अंतर (Gap):' : 'Initial Age Gap:'} <strong>{ageGap} yrs</strong>
              </span>
              <input type="range" min={2} max={16} value={ageGap} onChange={(e) => setAgeGap(Number(e.target.value))} className="w-full accent-[#EA580C]" />
            </label>
            <label className="block">
              <span className="font-bold text-[#475569] dark:text-[#94A3B8]">
                {isHi ? 'समय शिफ्ट (Past ↔ Future):' : 'Time Shift:'} <strong>{shiftYears >= 0 ? `+${shiftYears}` : shiftYears} yrs</strong>
              </span>
              <input type="range" min={-10} max={15} value={shiftYears} onChange={(e) => setShiftYears(Number(e.target.value))} className="w-full accent-[#16A34A]" />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
            <div className="text-[#5B6570] dark:text-[#94A3B8] font-bold">Present</div>
            <div className="font-black text-[#111827] dark:text-[#F8FAFC]">A={aNow}, B={bNow} (Gap={aNow - bNow})</div>
          </div>
          <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/15 border border-[#BBF7D0] dark:border-[#16A34A]/30">
            <div className="text-[#166534] dark:text-[#86EFAC] font-bold">After {shiftYears} yrs</div>
            <div className="font-black text-[#16A34A] dark:text-[#4ADE80]">
              A={aNow + shiftYears}, B={bNow + shiftYears} (Gap={(aNow + shiftYears) - (bNow + shiftYears)})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SyllogismVennLab({ isHi }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [vennRegion, setVennRegion] = useState('onlyA');

  const SYLL_PRESETS = [
    {
      label: 'All A are B + All B are C',
      s1: 'All Cats(100) are Dogs(50) [+]',
      s2: 'All Dogs(100) are Lions(50) [+]',
      bridge: 'Common "Dogs" has 100 in S2 → Valid Link ✓',
      conc: 'Some Lions(50) are Cats(50) [+]',
      valid: true,
      why: isHi ? 'दोनों (+) कथन, Dogs=100 लिंक पास, और आय (100/50) ≥ खर्च (50/50) → 100% सत्य!' : 'Positive+Positive = Positive, Common Dogs=100 links, Income ≥ Expense → 100% Follows!',
    },
    {
      label: '50-50 No Bridge Trap (Some + Some)',
      s1: 'Some Pens(50) are Books(50) [+]',
      s2: 'Some Books(50) are Bags(50) [+]',
      bridge: 'Common "Books" has ONLY 50 & 50 → NO LINK ✗',
      conc: 'Some Pens are Bags [?]',
      valid: false,
      why: isHi ? 'दोनों कथनों में Books सिर्फ 50-50 है (एक जगह 100 जरूरी!) → Pens और Bags में कोई निश्चित निष्कर्ष नहीं (Either-Or Check करें)।' : 'Middle term "Books" is 50 in BOTH statements (needs ≥100 once) → Uncertain! Check Either-Or.',
    },
    {
      label: '+ and − Rule (All + No)',
      s1: 'All Stars(100) are Moons(50) [+]',
      s2: 'No Moon(100) is Planet(100) [−]',
      bridge: '+ plus − = Negative (−) Conclusion | Moon=100 ✓',
      conc: 'Some Stars(50) are not Planets(100) [−]',
      valid: true,
      why: isHi ? '+ और − जुड़कर हमेशा (−) निष्कर्ष देते हैं; Moon=100 से लिंक बनता है, Stars=100→50 व Planet=100→100 वैध है!' : '+ and − combine to (−); Moon=100 links, Stars 100→50 & Planet 100→100 both valid!',
    },
  ];
  const cur = SYLL_PRESETS[presetIdx];

  const REGION_META = {
    onlyA: { hi: 'केवल A (Other Circles Exclude करें)', en: 'Only A (Excludes B and C)' },
    ab: { hi: 'केवल A और B दोनों (C नहीं)', en: 'Only A ∩ B (Excludes C)' },
    all3: { hi: 'तीनों A ∩ B ∩ C (Common to All 3)', en: 'All Three Common (A ∩ B ∩ C)' },
    onlyC: { hi: 'केवल C', en: 'Only C' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 100-50 Validator */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          {isHi ? 'Syllogism 100–50 नियम टेस्टर (Bina Venn)' : 'Interactive 100–50 Income/Expense Validator'}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SYLL_PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPresetIdx(idx)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer border ${
                presetIdx === idx
                  ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#CBD5E1]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5 text-xs">
          <div className="font-bold text-[#1D6FB8] dark:text-[#60A5FA]">S1: {cur.s1}</div>
          <div className="font-bold text-[#1D6FB8] dark:text-[#60A5FA]">S2: {cur.s2}</div>
          <div className="px-2 py-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] font-mono font-bold text-[#111827] dark:text-[#F8FAFC]">
            Bridge: {cur.bridge}
          </div>
          <div className="flex items-center gap-1.5 font-extrabold pt-1">
            {cur.valid ? <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> : <XCircle className="w-4 h-4 text-[#DC2626]" />}
            <span className={cur.valid ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#DC2626] dark:text-[#FCA5A5]'}>
              Conclusion: {cur.conc}
            </span>
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1]">{cur.why}</p>
        </div>
      </div>

      {/* 3-Circle Venn Explorer */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
        <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          {isHi ? '3-सर्कल वेन आरेख ज़ोन (क्षेत्र पर टैप करें)' : '3-Circle Venn Region Inspector (Tap Zone)'}
        </h3>
        <svg viewBox="0 0 260 175" className="w-60 h-40 mx-auto" aria-label="Interactive 3-circle Venn diagram">
          <circle cx="95" cy="75" r="52" fill={vennRegion === 'onlyA' ? '#EA580C' : '#3B82F6'} fillOpacity="0.28" stroke="#3B82F6" strokeWidth="2" onClick={() => setVennRegion('onlyA')} style={{ cursor: 'pointer' }} />
          <circle cx="165" cy="75" r="52" fill="#10B981" fillOpacity="0.28" stroke="#10B981" strokeWidth="2" onClick={() => setVennRegion('ab')} style={{ cursor: 'pointer' }} />
          <circle cx="130" cy="122" r="48" fill={vennRegion === 'onlyC' ? '#EA580C' : '#A855F7'} fillOpacity="0.28" stroke="#A855F7" strokeWidth="2" onClick={() => setVennRegion('onlyC')} style={{ cursor: 'pointer' }} />
          <circle cx="130" cy="95" r="14" fill={vennRegion === 'all3' ? '#EA580C' : '#F59E0B'} fillOpacity="0.85" onClick={() => setVennRegion('all3')} style={{ cursor: 'pointer' }} />
          <text x="68" y="65" fontSize="11" fontWeight="900" fill="#1D6FB8" onClick={() => setVennRegion('onlyA')} style={{ cursor: 'pointer' }}>Only A</text>
          <text x="130" y="55" textAnchor="middle" fontSize="10" fontWeight="900" fill="#047857" onClick={() => setVennRegion('ab')} style={{ cursor: 'pointer' }}>A∩B</text>
          <text x="130" y="99" textAnchor="middle" fontSize="9" fontWeight="900" fill="#FFFFFF" onClick={() => setVennRegion('all3')} style={{ cursor: 'pointer' }}>A∩B∩C</text>
          <text x="130" y="152" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7C3AED" onClick={() => setVennRegion('onlyC')} style={{ cursor: 'pointer' }}>Only C</text>
        </svg>
        <div className="p-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold text-center text-[#111827] dark:text-[#F8FAFC]">
          {REGION_META[vennRegion][isHi ? 'hi' : 'en']}
        </div>
      </div>
    </div>
  );
}

/**
 * Unified Interactive 3D & Animated Visual Lab Switcher for Reasoning chapters.
 */
export default function ReasoningInteractiveLabs({ labKey = 'alphabet_coding', lang = 'hi' }) {
  const isHi = lang !== 'en';
  const [selectedLab, setSelectedLab] = useState(labKey || 'alphabet_coding');

  const TABS = [
    { id: 'alphabet_coding', hi: '1. 3D EJOTY व वर्णमाला', en: '1. 3D EJOTY & Alpha' },
    { id: 'direction_3d', hi: '2. 3D कम्पास व परछाई', en: '2. 3D Compass & Shadow' },
    { id: 'sitting_puzzle_3d', hi: '3. 3D टेबल व रैंकिंग', en: '3. 3D Sitting & Ranking' },
    { id: 'blood_age_compare', hi: '4. 3-पीढ़ी ट्री व आयु', en: '4. Family Tree & Age' },
    { id: 'syllogism_venn_critical', hi: '5. 100-50 व वेन लैब', en: '5. 100-50 & Venn Lab' },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
            {isHi ? 'इंटरैक्टिव 3D विज़ुअल रीजनिंग लैब (Live Simulators)' : 'Interactive 3D Visual Reasoning Lab'}
          </h2>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] text-[10px] font-black uppercase">
          3D + Animated SVG
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Reasoning interactive visual labs">
        {TABS.map((t) => {
          const active = selectedLab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedLab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border-b-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                  : 'bg-[#F4F7FA] dark:bg-[#0B0E14] text-[#475569] dark:text-[#CBD5E1] border-transparent hover:border-[#EA580C]/40'
              }`}
            >
              {t[isHi ? 'hi' : 'en']}
            </button>
          );
        })}
      </div>

      {selectedLab === 'alphabet_coding' && <AlphabetCodingLab isHi={isHi} />}
      {selectedLab === 'direction_3d' && <Direction3DLab isHi={isHi} />}
      {selectedLab === 'sitting_puzzle_3d' && <SittingRankingPuzzle3DLab isHi={isHi} />}
      {selectedLab === 'blood_age_compare' && <BloodAgeLab isHi={isHi} />}
      {selectedLab === 'syllogism_venn_critical' && <SyllogismVennLab isHi={isHi} />}
    </div>
  );
}
