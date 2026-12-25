import React, { useMemo, useState } from 'react';
import {
  ListOrdered, Wallet, TrendingUp, Armchair, TrainFront,
  Home, Target, Copy, Check, Share2, RotateCcw, Eye, GraduationCap, BookOpen,
} from 'lucide-react';
import { NTPC_POSTS, MEDICAL_VISION_NOTES } from '../data/ntpcPostData';
import { trackEvent } from '../analytics';

// Qualitative guidance scores (1-5) derived from each post's published job
// profile on RailwayPrep. These are NOT official figures: pay level,
// initial pay, vacancies and medical standard come from NTPC_POSTS
// (CEN 06/2026 Graduate / CEN 07/2026 Undergraduate, verified Dec 2026).
const PROFILE_SCORES = {
  'Chief Commercial cum Ticket Supervisor': { growth: 5, desk: 4, field: 2, worklife: 3 },
  'Goods Train Manager': { growth: 3, desk: 1, field: 5, worklife: 1 },
  'Junior Accounts Assistant cum Typist': { growth: 3, desk: 5, field: 1, worklife: 5 },
  'Senior Clerk cum Typist': { growth: 3, desk: 5, field: 1, worklife: 5 },
  'Commercial cum Ticket Clerk': { growth: 3, desk: 3, field: 3, worklife: 2 },
  'Accounts Clerk cum Typist': { growth: 2, desk: 5, field: 1, worklife: 5 },
  'Junior Clerk cum Typist': { growth: 2, desk: 5, field: 1, worklife: 5 },
  'Trains Clerk': { growth: 2, desk: 2, field: 4, worklife: 2 },
};

const PRIORITIES = [
  { key: 'salary', label: 'Higher Salary', desc: 'Pay level first', icon: Wallet },
  { key: 'growth', label: 'Growth & Promotion', desc: 'Supervisory scope', icon: TrendingUp },
  { key: 'worklife', label: 'Work-Life Balance', desc: 'Regular office hours', icon: Home },
  { key: 'selection', label: 'Selection Chance', desc: 'More vacancies first', icon: Target },
];

const WORK_STYLES = [
  { key: 'balanced', label: 'Balanced', desc: 'No strong preference', icon: ListOrdered },
  { key: 'desk', label: 'Desk / Office Work', desc: 'Office hours, files & systems', icon: Armchair },
  { key: 'field', label: 'Field / Operations', desc: 'Station, yard & train working', icon: TrainFront },
];

const VISION_OPTIONS = [
  { key: 'clear', label: 'Clear vision, no glasses', desc: 'Meets strict standards' },
  { key: 'glasses', label: 'I wear glasses', desc: 'Vision corrected with glasses' },
  { key: 'lasik', label: 'Lasik / eye surgery done', desc: 'Refractive surgery history' },
  { key: 'unsure', label: 'Not sure', desc: 'No medical flag applied' },
];

function medicalRisk(post, vision) {
  if (vision === 'lasik' && (post.medical === 'A2' || post.medical === 'A3')) {
    return 'Medical risk: Lasik/refractive surgery is not eligible for A2/A3 posts.';
  }
  if (vision === 'glasses' && post.medical === 'A2') {
    return 'Medical risk: A2 needs 6/9 vision without glasses.';
  }
  return '';
}

function scorePost(post, { priorities, workStyle, vision }) {
  const profile = PROFILE_SCORES[post.name] || { growth: 3, desk: 3, field: 3, worklife: 3 };
  const salaryScore = post.level; // pay level 2..6
  const selectionScore = Math.min(5, Math.log10(post.vacancies)); // vacancy scale
  const base = {
    salary: salaryScore,
    growth: profile.growth,
    worklife: profile.worklife,
    selection: selectionScore,
  };
  let score = salaryScore * 1.2 + selectionScore * 0.8;
  priorities.forEach((key, index) => {
    score += (base[key] || 0) * (index === 0 ? 2.2 : 1.4);
  });
  if (workStyle === 'desk') score += profile.desk * 1.8;
  if (workStyle === 'field') score += profile.field * 1.8;
  const risk = medicalRisk(post, vision);
  if (risk) score -= 6;
  return { score, risk, profile };
}

function reasonFor(post, { priorities, workStyle, risk }) {
  const bits = [`Level ${post.level} · ₹${post.initialPay.toLocaleString('en-IN')} initial pay · ${post.vacancies.toLocaleString('en-IN')} vacancies · ${post.medical} medical`];
  if (priorities.includes('salary') && post.level >= 5) bits.push('higher pay level');
  if (priorities.includes('selection') && post.vacancies >= 600) bits.push('more vacancies, better selection chance');
  if (priorities.includes('worklife') && PROFILE_SCORES[post.name]?.worklife >= 5) bits.push('regular office hours');
  if (priorities.includes('growth') && PROFILE_SCORES[post.name]?.growth >= 5) bits.push('supervisory role');
  if (workStyle === 'desk' && PROFILE_SCORES[post.name]?.desk >= 5) bits.push('desk/office profile');
  if (workStyle === 'field' && PROFILE_SCORES[post.name]?.field >= 4) bits.push('operations/field profile');
  if (risk) bits.push('kept lower due to medical risk');
  return bits.join(' · ');
}

function Tile({ selected, onClick, icon: Icon, title, desc }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-2xl border p-3.5 sm:p-4 shadow-xs text-left w-full min-w-0 cursor-pointer transition-colors ${
        selected
          ? 'bg-orange-50/70 dark:bg-orange-950/25 border-2 border-[#EA580C]'
          : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-[#EA580C] text-white' : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C]'}`}>
          {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : null}
        </span>
        {selected ? (
          <span className="shrink-0 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 text-[#15803D] dark:text-[#4ADE80] text-[10px] font-black uppercase tracking-wide px-2 py-0.5">
            Selected
          </span>
        ) : null}
      </span>
      <span className="block mt-2.5 text-[14px] font-extrabold leading-snug text-[#111827] dark:text-[#F8FAFC]">{title}</span>
      <span className="block mt-0.5 text-[12px] leading-snug text-[#64748B] dark:text-[#94A3B8]">{desc}</span>
    </button>
  );
}

export default function NtpcPostPreferencePanel({ onNavigateRoute = null }) {
  const [level, setLevel] = useState('graduate');
  const [priorities, setPriorities] = useState(['salary']);
  const [workStyle, setWorkStyle] = useState('balanced');
  const [vision, setVision] = useState('unsure');
  const [copied, setCopied] = useState(false);

  const posts = useMemo(
    () =>
      NTPC_POSTS.filter((p) => !p.separateRecruitment)
        .filter((p) => (level === 'graduate' ? p.cen === 'CEN 06/2026' : p.cen === 'CEN 07/2026'))
        .map((post) => ({ post, ...scorePost(post, { priorities, workStyle, vision }) }))
        .sort((a, b) => b.score - a.score || b.post.level - a.post.level || b.post.vacancies - a.post.vacancies),
    [level, priorities, workStyle, vision]
  );

  const levelLabel = level === 'graduate' ? 'NTPC Graduate (CEN 06/2026)' : 'NTPC Undergraduate (CEN 07/2026)';
  const copyText = [
    `My RRB ${levelLabel} post preference order (via RailwayPrep):`,
    ...posts.map(({ post }, i) => `${i + 1}. ${post.name} (Level ${post.level})`),
    'Final choice is personal — confirm medical/typing eligibility in the official CEN notification.',
    'https://railwayprep.com/tools/rrb-ntpc-post-preference-generator',
  ].join('\n');

  const togglePriority = (key) => {
    setPriorities((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      return [...prev.slice(-1), key].slice(-2); // keep at most 2, newest last
    });
    setCopied(false);
  };

  const reset = () => {
    setLevel('graduate');
    setPriorities(['salary']);
    setWorkStyle('balanced');
    setVision('unsure');
    setCopied(false);
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      trackEvent('ntpc_preference_copy', { level, top_post: posts[0]?.post.name || '' });
    } catch {
      setCopied(false);
    }
  };

  const shareOrder = async () => {
    trackEvent('ntpc_preference_share', { level });
    if (navigator.share) {
      try { await navigator.share({ title: 'My RRB NTPC Post Preference Order', text: copyText }); } catch { /* user cancelled */ }
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(copyText)}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h3 className="font-display text-xl font-black tracking-tight text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 flex items-center justify-center shrink-0">
              <ListOrdered className="w-5 h-5 text-[#EA580C]" />
            </span>
            <span>RRB NTPC Post Preference Order Generator</span>
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
            Choose your level and priorities — the recommended order updates instantly with the reason for every post. Station Master is a separate recruitment (CEN 08/2026), so it is not in this list.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">1. Exam Level</h4>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="group" aria-label="Exam level">
            <Tile selected={level === 'graduate'} onClick={() => setLevel('graduate')} icon={GraduationCap} title="Graduate" desc="CEN 06/2026 · 3,548 posts" />
            <Tile selected={level === 'ug'} onClick={() => setLevel('ug')} icon={BookOpen} title="Undergraduate (12th)" desc="CEN 07/2026 · 1,688 posts" />
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">2. Your Top Priorities (choose up to 2)</h4>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="group" aria-label="Top priorities">
            {PRIORITIES.map((p) => (
              <Tile key={p.key} selected={priorities.includes(p.key)} onClick={() => togglePriority(p.key)} icon={p.icon} title={p.label} desc={p.desc} />
            ))}
          </div>
          {priorities.length === 0 && (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">No priority selected — order is based on pay level and vacancies only.</p>
          )}
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">3. Work Style</h4>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label="Work style">
            {WORK_STYLES.map((w) => (
              <Tile key={w.key} selected={workStyle === w.key} onClick={() => setWorkStyle(w.key)} icon={w.icon} title={w.label} desc={w.desc} />
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">4. Vision / Medical (optional)</h4>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="group" aria-label="Vision and medical">
            {VISION_OPTIONS.map((v) => (
              <Tile key={v.key} selected={vision === v.key} onClick={() => setVision(v.key)} icon={Eye} title={v.label} desc={v.desc} />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-[#111827] dark:text-[#E2E8F0] text-xs font-extrabold cursor-pointer transition-colors"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Reset choices
        </button>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <span className="text-[11px] text-[#C24E0A] dark:text-[#FB923C] uppercase tracking-wider font-black">Recommended Preference Order</span>
          <p className="text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC] mt-1">{levelLabel}</p>
        </div>
        <ol className="space-y-3">
          {posts.map(({ post, risk }, i) => (
            <li key={post.slug} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-3.5">
              <p className="text-[14.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                {i + 1}. {post.name}
              </p>
              <p className="text-[12px] leading-snug text-[#64748B] dark:text-[#94A3B8] mt-1">
                {reasonFor(post, { priorities, workStyle, risk })}
              </p>
              <p className="text-[12px] leading-snug text-[#475569] dark:text-[#CBD5E1] mt-1">{MEDICAL_VISION_NOTES[post.medical]}</p>
              {risk && <p className="text-[12px] font-bold leading-snug text-[#B91C1C] dark:text-[#FCA5A5] mt-1">{risk}</p>}
              {onNavigateRoute && (
                <button
                  type="button"
                  onClick={() => onNavigateRoute(post.slug)}
                  className="text-[12px] font-bold text-[#C24E0A] dark:text-[#FB923C] underline mt-1 min-h-[32px] cursor-pointer"
                >
                  View post details, salary &amp; job profile
                </button>
              )}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyOrder}
            className="inline-flex items-center gap-2 min-h-[46px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-sm font-extrabold cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Preference Order'}
          </button>
          <button
            type="button"
            onClick={shareOrder}
            className="inline-flex items-center gap-2 min-h-[46px] px-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-[#111827] dark:text-[#E2E8F0] text-sm font-extrabold cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" /> Share
          </button>
        </div>

        <p className="text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          This order is guidance based on your priorities, pay level, vacancies and job profile — it is not an official RRB recommendation. The final choice is yours. Always confirm medical standard, typing requirement and post-wise eligibility in the official CEN notification before locking preferences.
        </p>
        <div className="flex flex-wrap gap-3 text-[12px] font-bold">
          <a href="/mock-tests?exam=ntpc-grad" className="text-[#EA580C] underline">NTPC free mock tests</a>
          <a href="/tools/rrb-age-salary-calculator" className="text-[#EA580C] underline">Salary calculator</a>
          <a href="/tools/railway-eligibility-checker" className="text-[#EA580C] underline">Eligibility checker</a>
        </div>
      </div>
    </div>
  );
}
