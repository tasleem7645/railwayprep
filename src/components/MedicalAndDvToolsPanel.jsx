import React, { useState, useMemo } from 'react';
import {
  Eye,
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';

// Bitmaps (5x7) for authentic dot-matrix Ishihara test plates rendered cleanly in SVG
const DIGIT_PATTERNS = {
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
};

const ISHIHARA_PLATES = [
  {
    id: 'p1',
    answer: '12',
    title: 'Plate 1 — Control Screening (Visible to All)',
    hint: 'High-contrast orange digits inside cool grey-blue circle',
    fgPalette: ['#f97316', '#ea580c', '#fb923c'],
    bgPalette: ['#64748b', '#94a3b8', '#475569'],
  },
  {
    id: 'p2',
    answer: '8',
    title: 'Plate 2 — Red-Green Deficiency Check',
    hint: 'Red/salmon dot digit inside olive-green confusion field',
    fgPalette: ['#ef4444', '#dc2626', '#f87171'],
    bgPalette: ['#65a30d', '#84cc16', '#4d7c0f'],
  },
  {
    id: 'p3',
    answer: '29',
    title: 'Plate 3 — Protanopia / Deuteranopia Check',
    hint: 'Green-teal digits embedded in amber-rust dots',
    fgPalette: ['#10b981', '#059669', '#34d399'],
    bgPalette: ['#d97706', '#b45309', '#f59e0b'],
  },
  {
    id: 'p4',
    answer: '45',
    title: 'Plate 4 — Fine Chromatic Sensitivity',
    hint: 'Warm coral/orange-red digits in mossy sage dots',
    fgPalette: ['#f43f5e', '#e11d48', '#fb7185'],
    bgPalette: ['#4d7c0f', '#65a30d', '#a3e635'],
  },
  {
    id: 'p5',
    answer: '74',
    title: 'Plate 5 — A-1 / A-2 Railway Final Check',
    hint: 'Emerald-green numeral against terracotta-amber background',
    fgPalette: ['#22c55e', '#16a34a', '#4ade80'],
    bgPalette: ['#ea580c', '#c2410c', '#fb923c'],
  },
];

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function isPointInDigits(nx, ny, text) {
  const chars = String(text).split('');
  const totalW = chars.length * 5 + (chars.length - 1) * 1.3;
  // Map plate inner box [-0.58, 0.58] x [-0.45, 0.45] to glyph grid
  const gx = ((nx + 0.56) / 1.12) * totalW;
  const gy = ((ny + 0.44) / 0.88) * 7;
  if (gx < 0 || gx >= totalW || gy < 0 || gy >= 7) return false;
  const row = Math.floor(gy);
  for (let i = 0; i < chars.length; i++) {
    const startX = i * 6.3;
    if (gx >= startX && gx < startX + 5) {
      const col = Math.floor(gx - startX);
      const pattern = DIGIT_PATTERNS[chars[i]];
      return Boolean(pattern && pattern[row] && pattern[row][col] === '1');
    }
  }
  return false;
}

function buildPlateDots(plate, idx) {
  const rng = seededRandom(1099 + idx * 713);
  const dots = [];
  for (let i = 0; i < 480; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * 0.94;
    const nx = Math.cos(angle) * dist;
    const ny = Math.sin(angle) * dist;
    const isFg = isPointInDigits(nx, ny, plate.answer);
    const pal = isFg ? plate.fgPalette : plate.bgPalette;
    const color = pal[Math.floor(rng() * pal.length)];
    const r = 2.6 + rng() * 3.1;
    dots.push({
      cx: (120 + nx * 112).toFixed(1),
      cy: (120 + ny * 112).toFixed(1),
      r: r.toFixed(1),
      color,
    });
  }
  return dots;
}

const LANDOLT_LEVELS = [
  { label: '6/24', px: 42 },
  { label: '6/18', px: 32 },
  { label: '6/12', px: 24 },
  { label: '6/9 (B-1 Pass)', px: 17 },
  { label: '6/6 (A-1 Pass)', px: 12 },
];
const DIRECTIONS = ['right', 'down', 'left', 'up'];

const DV_PIPELINES = [
  { id: 'alp', name: 'RRB ALP & Technician (A-1 / B-1 Medical)' },
  { id: 'ntpc', name: 'RRB NTPC Graduate & UG (Station Master A-2 / Clerk C-2)' },
  { id: 'groupd', name: 'RRB Group D Level-1 (A-2 / B-1 / C-1)' },
  { id: 'rpf', name: 'RRB JE / DMS & RPF SI-Constable' },
];

export default function MedicalAndDvToolsPanel({ initialMode = 'medical' }) {
  const [subMode, setSubMode] = useState(initialMode === 'dv' ? 'dv' : 'medical');

  // Eye Test State
  const [plateIdx, setPlateIdx] = useState(0);
  const [plateInput, setPlateInput] = useState('');
  const [plateResults, setPlateResults] = useState([]);
  const [acuityIdx, setAcuityIdx] = useState(0);
  const [acuityDir, setAcuityDir] = useState(() => DIRECTIONS[Math.floor(Math.random() * 4)]);
  const [acuityLog, setAcuityLog] = useState([]);

  // DV Checker State
  const [dvPipeline, setDvPipeline] = useState('alp');
  const [dvCategory, setDvCategory] = useState('OBC-NCL');
  const [closingDate, setClosingDate] = useState('2025-05-01');
  const [certDate, setCertDate] = useState('2025-02-15');
  const [checkedDocs, setCheckedDocs] = useState({
    annexure: false,
    nameMatch: false,
    originals: false,
    noc: true,
    photoId: false,
  });

  const plateDots = useMemo(
    () => ISHIHARA_PLATES.map((p, idx) => buildPlateDots(p, idx)),
    []
  );

  const activePlate = ISHIHARA_PLATES[plateIdx];
  const colorTestDone = plateResults.length >= ISHIHARA_PLATES.length;
  const colorCorrectCount = plateResults.filter((r) => r.ok).length;

  const handleSubmitPlate = (e) => {
    e.preventDefault();
    if (!activePlate || colorTestDone) return;
    const clean = plateInput.replace(/\s+/g, '').trim();
    const ok = clean === activePlate.answer;
    setPlateResults((prev) => [
      ...prev,
      { id: activePlate.id, entered: clean || '—', expected: activePlate.answer, ok },
    ]);
    setPlateInput('');
    if (plateIdx < ISHIHARA_PLATES.length - 1) {
      setPlateIdx(plateIdx + 1);
    } else {
      trackEvent('medical_ishihara_complete', { score: colorCorrectCount + (ok ? 1 : 0) });
    }
  };

  const resetColorTest = () => {
    setPlateIdx(0);
    setPlateInput('');
    setPlateResults([]);
  };

  const handleAcuityGuess = (dir) => {
    const ok = dir === acuityDir;
    setAcuityLog((prev) => [
      ...prev,
      { level: LANDOLT_LEVELS[acuityIdx].label, ok },
    ]);
    if (ok && acuityIdx < LANDOLT_LEVELS.length - 1) {
      setAcuityIdx(acuityIdx + 1);
    }
    setAcuityDir(DIRECTIONS[Math.floor(Math.random() * 4)]);
    trackEvent('medical_acuity_check', { level: LANDOLT_LEVELS[acuityIdx].label, ok });
  };

  // DV Date Verification Logic
  const dvVerdict = useMemo(() => {
    if (dvCategory === 'UR') {
      return {
        ok: true,
        badge: 'GENERAL (UR) — NO CASTE/EWS CERT REQUIRED',
        msg: 'UR candidates do not need Caste/Income certificates. Carry 10th Marksheet (DoB proof), Trade/Degree Certificates, Aadhaar & Fee Refund Bank Passbook/Cancelled Cheque copy.',
      };
    }
    if (!certDate || !closingDate) {
      return {
        ok: false,
        badge: 'ENTER DATES',
        msg: 'Select both Official Notification Closing Date and Certificate Issue Date.',
      };
    }
    const cDate = new Date(certDate);
    const closeD = new Date(closingDate);
    if (Number.isNaN(cDate.getTime()) || Number.isNaN(closeD.getTime())) {
      return { ok: false, badge: 'INVALID DATE', msg: 'Please choose valid calendar dates.' };
    }
    if (dvCategory === 'SC/ST') {
      const ok = cDate <= closeD;
      return ok
        ? {
            ok: true,
            badge: 'SC/ST CERTIFICATE LIFETIME VALID ✓',
            msg: 'The SC/ST caste certificate is valid for life (Central Government format, Railway Notification Annexure-I).',
          }
        : {
            ok: false,
            badge: 'ISSUED AFTER CUT-OFF',
            msg: 'Ideally, the certificate issue date should be on or before the closing date. Carry any earlier certificate you have to document verification as well.',
          };
    }

    // OBC-NCL or EWS Crucial FY Check (Apr 1 -> Mar 31 of Notification Financial Year)
    const fyStartYear = closeD.getMonth() >= 3 ? closeD.getFullYear() : closeD.getFullYear() - 1;
    const fyStart = new Date(`${fyStartYear}-04-01`);
    const oneYearBefore = new Date(closeD.getTime() - 365 * 86400 * 1000);
    const afterClosing = cDate > closeD;
    const withinFy = cDate >= fyStart && cDate <= closeD;
    const withinOneYear = cDate >= oneYearBefore && cDate <= closeD;

    if (dvCategory === 'EWS') {
      if (withinFy) {
        return {
          ok: true,
          badge: `VALID EWS FY ${fyStartYear}–${String(fyStartYear + 1).slice(-2)} ✓`,
          msg: `Your EWS Income and Asset Certificate (Annexure-III) was issued within financial year ${fyStartYear}-${fyStartYear + 1} and on or before the closing date.`,
        };
      }
      return {
        ok: false,
        badge: afterClosing ? 'POST-CLOSING EWS' : 'EXPIRED FINANCIAL YEAR',
        msg: `The EWS certificate must be from the notification financial year (between ${fyStartYear}-04-01 and ${closingDate}). Keep the old and new certificates, plus a self-declaration, ready.`,
      };
    }

    // OBC-NCL
    if (withinOneYear) {
      return {
        ok: true,
        badge: 'VALID CENTRAL OBC-NCL ✓',
        msg: 'Your OBC-NCL certificate was issued within one year before the closing date. Ensure it is in Central Government format (Annexure-II, not the State OBC format) and signed by the Tehsildar or SDM.',
      };
    }
    return {
      ok: false,
      badge: afterClosing ? 'NEW CERTIFICATE (AFFIDAVIT / OLD CERTIFICATE REQUIRED)' : 'OLDER THAN 1 YEAR',
      msg: 'The OBC-NCL (Non-Creamy Layer) certificate is usually required to be issued within one year before the closing date. Along with the old certificate, get a fresh Central OBC-NCL certificate for the latest financial year.',
    };
  }, [dvCategory, certDate, closingDate]);

  const docsDoneCount = Object.values(checkedDocs).filter(Boolean).length;
  const docsTotalCount = Object.keys(checkedDocs).length;

  return (
    <div className="rp-tool-a space-y-6">
      {/* Sub-mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            {subMode === 'medical' ? (
              <Eye className="w-6 h-6 text-sky-400" />
            ) : (
              <FileCheck2 className="w-6 h-6 text-emerald-400" />
            )}
            <span>
              {subMode === 'medical'
                ? 'RRB Medical Vision Simulator (Ishihara + 6/6 Acuity)'
                : 'RRB Document Verification (DV) & Crucial Date Checker'}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {subMode === 'medical'
              ? 'Pre-check your colour vision and distant vision before the ALP / Station Master A-1 and A-2 medical screening.'
              : 'Check OBC-NCL and EWS financial-year validity and common document-verification pitfalls in 30 seconds.'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setSubMode('medical')}
            className={`px-3.5 py-2 rounded-lg font-black cursor-pointer transition-all ${
              subMode === 'medical' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            A-1/A-2 Eye Test
          </button>
          <button
            type="button"
            onClick={() => setSubMode('dv')}
            className={`px-3.5 py-2 rounded-lg font-black cursor-pointer transition-all ${
              subMode === 'dv' ? 'bg-[#C24E0A] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            DV and Caste Certificate Check
          </button>
        </div>
      </div>

      {subMode === 'medical' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Ishihara Color Blindness Test */}
          <div className="p-4 sm:p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-sky-300 uppercase">Test 1 • Colour Vision</div>
                <h3 className="text-base font-black text-white">Ishihara Plate Simulator</h3>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300">
                Plate {Math.min(plateIdx + 1, ISHIHARA_PLATES.length)} / {ISHIHARA_PLATES.length}
              </span>
            </div>

            {!colorTestDone ? (
              <>
                <div className="flex justify-center py-2">
                  <svg
                    viewBox="0 0 240 240"
                    className="rp-chart w-56 h-56 rounded-full bg-white dark:bg-white p-1.5 shadow-xl border-4 border-slate-800"
                    role="img"
                    aria-label={activePlate.title}
                  >
                    <circle cx="120" cy="120" r="118" fill="#f8fafc" />
                    {plateDots[plateIdx].map((d, i) => (
                      <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.color} />
                    ))}
                  </svg>
                </div>

                <div className="text-center text-xs text-slate-400">{activePlate.title}</div>

                <form onSubmit={handleSubmitPlate} className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value)}
                    placeholder="Type the number you see..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                  >
                    Next Plate →
                  </button>
                </form>
              </>
            ) : (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-2xl border ${
                    colorCorrectCount >= 4
                      ? 'bg-emerald-950/40 border-emerald-500/40'
                      : 'bg-amber-950/40 border-amber-500/40'
                  }`}
                >
                  <div className="text-sm font-black text-white">
                    Colour Vision Score: {colorCorrectCount} / {ISHIHARA_PLATES.length} Plates Correct
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {colorCorrectCount === ISHIHARA_PLATES.length
                      ? 'Normal red-green colour discrimination, in line with the A-1 / A-2 Ishihara screening criteria.'
                      : 'Some plates were missed. Re-test at full screen brightness without a blue-light or night filter, or get checked by an eye specialist.'}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs">
                  {plateResults.map((r, i) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 border border-slate-800"
                    >
                      <span className="text-slate-300">Plate {i + 1}:</span>
                      <span className="font-mono">
                        Yours: <b>{r.entered}</b> • Actual: <b className="text-sky-300">{r.expected}</b>{' '}
                        {r.ok ? '✓' : '✕'}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={resetColorTest}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart Ishihara Test</span>
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Landolt C Visual Acuity (6/6, 6/9) Check */}
          <div className="p-4 sm:p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-amber-300 uppercase">Test 2 • Distant Acuity</div>
                <h3 className="text-base font-black text-white">Landolt-C Gap Direction Check</h3>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs font-bold text-amber-300">
                Level: {LANDOLT_LEVELS[acuityIdx].label}
              </span>
            </div>

            <div className="rp-chart p-4 sm:p-6 rounded-2xl bg-white dark:bg-white flex flex-col items-center justify-center min-h-[210px] border-4 border-slate-800">
              <div
                style={{
                  width: LANDOLT_LEVELS[acuityIdx].px,
                  height: LANDOLT_LEVELS[acuityIdx].px,
                  transform: `rotate(${
                    acuityDir === 'right' ? 0 : acuityDir === 'down' ? 90 : acuityDir === 'left' ? 180 : 270
                  }deg)`,
                }}
                aria-label="Landolt C ring"
              >
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <path
                    d="M 92 40 A 42 42 0 1 0 92 60 L 72 56 A 24 24 0 1 1 72 44 Z"
                    fill="#090d1a"
                  />
                </svg>
              </div>
              <p className="text-[11px] text-slate-400 font-bold mt-6">
                Hold your phone at arm's length (about 50-60 cm) and indicate which way the opening of the C faces:
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {[
                { dir: 'up', label: 'Up', Icon: ArrowUp },
                { dir: 'right', label: 'Right', Icon: ArrowRight },
                { dir: 'down', label: 'Down', Icon: ArrowDown },
                { dir: 'left', label: 'Left', Icon: ArrowLeft },
              ].map(({ dir, label, Icon }) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => handleAcuityGuess(dir)}
                  className="min-h-[44px] py-2.5 px-1 rounded-xl bg-slate-950 hover:bg-sky-500 hover:text-slate-950 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {acuityLog.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <span className="text-slate-300">
                  Best Cleared:{' '}
                  <b className="text-emerald-300">
                    {acuityLog.filter((l) => l.ok).slice(-1)[0]?.level || 'Keep trying'}
                  </b>{' '}
                  ({acuityLog.filter((l) => l.ok).length}/{acuityLog.length} right)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAcuityIdx(0);
                    setAcuityLog([]);
                  }}
                  className="text-sky-400 font-bold hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Note:</strong> The <b>A-1 standard for ALP (6/6 without glasses, no LASIK)</b> and the <b>A-2 standard for Station Master (6/9 without glasses)</b> are checked by the official RRB medical officer. This simulator is only a quick practice screening, not a medical verdict.
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: DV & CASTE CRUCIAL DATE CHECKER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-4 sm:p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Crucial Date &amp; Financial Year Validator</span>
            </h3>
            <p className="rp-tool-note">Sample dates are shown. Enter your own closing date and certificate issue date.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Exam Pipeline</label>
                <select
                  value={dvPipeline}
                  onChange={(e) => setDvPipeline(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold outline-none"
                >
                  {DV_PIPELINES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Reservation Category</label>
                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-700 min-w-0">
                  {['OBC-NCL', 'EWS', 'SC/ST', 'UR'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDvCategory(c)}
                      className={`min-h-[36px] py-1.5 px-0.5 rounded-lg font-black text-[10px] min-[420px]:text-[11px] cursor-pointer break-words ${
                        dvCategory === c ? 'bg-[#C24E0A] text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Form Closing Date (CEN Notice)</label>
                <input
                  type="date"
                  value={closingDate}
                  onChange={(e) => setClosingDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Your Certificate Issue Date</label>
                <input
                  type="date"
                  value={certDate}
                  onChange={(e) => setCertDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono outline-none"
                />
              </div>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                dvVerdict.ok
                  ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/35 border-amber-500/40 text-amber-200'
              } space-y-1.5`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                {dvVerdict.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <span>{dvVerdict.badge}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{dvVerdict.msg}</p>
            </div>
          </div>

          <div className="lg:col-span-5 p-4 sm:p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                <span>DV Folder Checklist</span>
              </h3>
              <span className="text-xs font-bold text-sky-300">
                {docsDoneCount}/{docsTotalCount} Ready
              </span>
            </div>

            {[
              {
                key: 'annexure',
                label: 'Central Govt Format Certificate (Railway Annexure I/II/III, not State format)',
              },
              {
                key: 'nameMatch',
                label: 'Name and father\'s name spelling matches the Class 10 marksheet, Aadhaar and application form exactly (or a notary affidavit is ready)',
              },
              {
                key: 'originals',
                label: 'Original 10th, 12th/ITI/Degree + All Semester Marksheets + 2 Photocopy Sets',
              },
              {
                key: 'noc',
                label: 'NOC certificate (only for candidates already in a Government or PSU job)',
              },
              {
                key: 'photoId',
                label: 'The same 4-6 passport photos used in the form, plus the e-call letter upper and lower tear-off foils',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-sky-500/40"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedDocs[item.key])}
                  onChange={(e) =>
                    setCheckedDocs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 accent-teal-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
