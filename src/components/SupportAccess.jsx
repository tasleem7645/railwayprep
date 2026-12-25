import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, ChevronDown, CircleHelp, ImagePlus, LifeBuoy,
  Search, Send, Star, Ticket, X,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { HELP_TOPICS } from '../utils/helpBotKnowledge';
import { filterLiveCmsRows } from '../utils/cmsPublish';

// Option 2 "Fintech Clean" support access (preview/support-access):
// floating Help pill on every page -> Smart FAQ sheet (page-context
// questions, search, Helpful vote) -> ticket form with page context
// auto-filled. Checkout and result get their own cards below. Everything
// writes to the existing support backend (support_tickets / user_feedback /
// support-screenshots bucket); FAQs merge the admin-editable CMS rows
// (Admin Panel > Content CMS > kind "help_faq") like HelpAssistantPanel.

const NAVY = '#0B2A4A';
const TEAL = '#0E7C86';

const CONTEXT_FAQS = {
  payment: [
    ['Money deducted but Pass Pro is not active?', 'Do not pay again. Check that you are logged in with the same email used for payment and refresh once. If Pass is still not active after 10 minutes, tap Talk to Support below — we check payment tickets first.'],
    ['Payment failed but amount was deducted?', 'If the payment failed after deduction, the bank usually reverses it automatically. Please wait for the reversal and do not pay again immediately. If it is not reversed, send a ticket with the Payment ID and date.'],
    ['What is the refund policy?', 'Send a ticket with the payment date, amount and reason. Refund eligibility is checked from your payment record and we reply on the ticket with the decision.'],
    ['Is there any auto-debit?', 'No. Pass Pro is a one-time payment of ₹49 for 18 months. Nothing is charged again automatically.'],
  ],
  test: [
    ['An answer looks wrong. What should I do?', 'Use the feedback card on your result, or send a ticket with the exam name, test name and question number. We verify and correct it if needed.'],
    ['The test stopped in between.', 'Your answers are auto-saved on this device. Reopen the same test to continue. If it still does not open, send a ticket with a screenshot.'],
    ['When will the Live Test result come?', 'Daily Live Test runs 9 AM–9 PM IST and the result unlocks at 9 PM IST. Till then your score stays sealed for everyone.'],
  ],
  account: [
    ['OTP is not coming.', 'Check Spam/Promotions and confirm the email spelling. Wait a few minutes before requesting a new OTP. Never share your OTP — RailwayPrep will never ask for it.'],
    ['I paid with a different email.', 'Send a ticket with the email used for payment and the email you log in with. Please do not pay again.'],
  ],
  notes: [
    ['Notes are not loading or a chapter is missing.', 'Send a ticket with the subject, chapter and topic name. Add a screenshot if a page is not loading.'],
  ],
  home: [
    ['What do I get free?', 'Many mock tests, the Daily Quiz, Live Tests and the Answer Key Checker are free. Signup also gives a ₹40 Study Wallet.'],
    ['How much is Pass Pro?', 'Pass Pro is ₹49 for 18 months (₹99 − ₹40 Study Wallet − ₹10 Welcome Gift). One payment, no auto-debit.'],
    ['How does referral work?', 'When a friend buys Pass Pro for ₹49 or more through your link, you earn a ₹40 referral credit for a free 3-month Pass. No limit.'],
  ],
};

export function supportContextForTab(tab = '') {
  const t = String(tab || '');
  if (['pricing', 'pass-pro'].includes(t)) return { key: 'payment', label: 'Pass Pro Checkout' };
  if (['login', 'signup'].includes(t)) return { key: 'account', label: 'Login / Signup' };
  if (t.includes('note') || t.includes('coaching') || t.includes('guide')) return { key: 'notes', label: 'Notes' };
  if (t.includes('mock') || t.includes('test') || t.includes('live') || t.includes('quiz')) return { key: 'test', label: 'Mock Tests' };
  if (t === 'home' || t === 'hi' || t === '') return { key: 'home', label: 'Home' };
  return { key: 'home', label: t.replace(/[-/]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) };
}

const CATEGORIES = [
  { id: 'payment', label: 'Payment & Pass', guest: true },
  { id: 'test', label: 'Test Problem' },
  { id: 'account', label: 'Account / Login', guest: true },
  { id: 'notes', label: 'Notes / Content' },
  { id: 'other', label: 'Other' },
];

const inputCls = 'w-full rounded-xl border border-[#D7E3EE] dark:border-[#2E3648] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#102A43] dark:text-[#F8FAFC] outline-none focus:ring-2 focus:ring-[#BFE3E8] dark:focus:ring-[#38BDF8]/30 placeholder:text-[#8AA0B4] dark:placeholder:text-[#94A3B8]';

function useScreenshot(user) {
  const [shot, setShot] = useState(null);
  const pick = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      setShot({ name: file.name, dataUrl: canvas.toDataURL('image/jpeg', 0.72) });
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };
  const upload = async () => {
    if (!shot) return null;
    try {
      const blob = await (await fetch(shot.dataUrl)).blob();
      const path = `${user?.id || 'guest'}/${Date.now()}.jpg`;
      const { error } = await supabase.storage.from('support-screenshots')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (!error) return path;
    } catch { /* fall through */ }
    return shot.dataUrl.length < 600000 ? shot.dataUrl : null;
  };
  const field = (
    <div>
      {shot ? (
        <div className="flex items-center gap-3">
          <img src={shot.dataUrl} alt="Attached screenshot" className="w-20 h-14 object-cover rounded-xl border border-[#D7E3EE]" />
          <span className="text-[12.5px] font-semibold text-[#33506E] break-all">{shot.name}</span>
          <button type="button" onClick={() => setShot(null)} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#B3261E] cursor-pointer"><X className="w-4 h-4" /> Remove</button>
        </div>
      ) : (
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#B9CFE2] px-4 py-2.5 text-sm font-bold text-[#33506E] cursor-pointer">
          <ImagePlus className="w-4 h-4" style={{ color: TEAL }} /> Attach screenshot
          <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
    </div>
  );
  return { shot, setShot, upload, field };
}

async function submitTicket({ user, email, category, subject, message, contextLabel, screenshotUrl }) {
  const body = `${message.trim()}\nPage: ${contextLabel}`;
  const meta = { page_context: contextLabel, ...(screenshotUrl ? { screenshot_url: screenshotUrl } : {}) };
  if (!user) {
    const { data, error } = await supabase.rpc('create_guest_support_ticket', {
      p_email: email, p_subject: subject, p_message: body,
      p_category: category, p_issue_type: null,
      p_payment_id: null, p_amount: null, p_meta: meta,
    });
    if (!error && data?.id) {
      supabase.functions.invoke('support-notify', { body: { ticket_id: data.id, kind: 'created' } }).catch(() => {});
    }
    return { data, error };
  }
  let { data, error } = await supabase.from('support_tickets').insert({
    user_id: user.id, email, subject, message: body, category,
    screenshot_url: screenshotUrl, meta,
  }).select('*').single();
  if (error) {
    ({ data, error } = await supabase.from('support_tickets')
      .insert({ user_id: user.id, email, subject, message: body }).select('*').single());
  }
  return { data, error };
}

const ticketLabel = (t) => (t?.ticket_no ? `RP-${t.ticket_no}` : 'your ticket');

export default function SupportAccess({ user = null, activeTab = 'home', onNavigateRoute, onOpenAuth }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('faq'); // faq | ticket | feedback | sent
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [cmsFaqs, setCmsFaqs] = useState([]);
  const [votes, setVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rp_faq_votes_v1') || '{}'); } catch { return {}; }
  });
  const [catId, setCatId] = useState('payment');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState('idle');
  const [created, setCreated] = useState(null);
  const [fbRating, setFbRating] = useState(0);
  const [fbText, setFbText] = useState('');
  const [sheetPos, setSheetPos] = useState(null); // desktop drag position {x,y}
  const sheetRef = useRef(null);
  const dragRef = useRef(null);
  const shot = useScreenshot(user);

  // Desktop: drag the sheet by its header so it can be moved out of the
  // way while reading the page behind it. Mobile keeps the bottom sheet.
  const startDrag = (e) => {
    if (window.innerWidth < 640) return;
    if (e.target.closest('button')) return;
    const rect = sheetRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, w: rect.width, h: rect.height };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const moveDrag = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const x = Math.min(Math.max(8, e.clientX - d.dx), window.innerWidth - d.w - 8);
    const y = Math.min(Math.max(8, e.clientY - d.dy), window.innerHeight - Math.min(d.h, window.innerHeight - 16) - 8);
    setSheetPos({ x, y });
  };
  const endDrag = () => { dragRef.current = null; };

  const ctx = supportContextForTab(activeTab);
  useEffect(() => { if (user?.email) setEmail(user.email); }, [user?.email]);
  useEffect(() => { setCatId(ctx.key === 'home' ? 'other' : ctx.key); }, [ctx.key]);

  // Admin-editable FAQs (same CMS source as the Help Assistant).
  useEffect(() => {
    if (!open || cmsFaqs.length) return;
    supabase.from('cms_content').select('*').eq('kind', 'help_faq')
      .then(({ data }) => {
        const rows = filterLiveCmsRows(data || []);
        setCmsFaqs(rows.map((r) => [r.title, r.body_text || r.body || '']).filter(([, a]) => a));
      })
      .catch(() => {});
  }, [open, cmsFaqs.length]);

  const faqs = useMemo(() => {
    const base = [...(CONTEXT_FAQS[ctx.key] || []), ...cmsFaqs,
      ...HELP_TOPICS.map((t) => [t.label, t.answer])];
    // Same question under two names (context FAQ vs Help topics) showed
    // twice — "How much is Pass Pro?" + "Pass Pro price". Dedupe by topic,
    // keeping the page-context wording first.
    const topicKey = (q) => {
      const s = q.toLowerCase();
      if (/pass pro/.test(s) && /(price|much|cost|₹|rs)/.test(s)) return 'pass-price';
      if (/free/.test(s)) return 'free';
      if (/referral|points/.test(s)) return 'referral';
      if (/refund/.test(s)) return 'refund';
      if (/auto-debit/.test(s)) return 'auto-debit';
      return s.replace(/[^a-z0-9]+/g, ' ').trim();
    };
    const seen = new Set();
    const unique = base.filter(([q]) => {
      const k = topicKey(q);
      return seen.has(k) ? false : seen.add(k);
    });
    const q = query.trim().toLowerCase();
    return q ? unique.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(q)) : unique.slice(0, 6);
  }, [ctx.key, cmsFaqs, query]);

  const vote = (q, helpful) => {
    const next = { ...votes, [q]: helpful };
    setVotes(next);
    try { localStorage.setItem('rp_faq_votes_v1', JSON.stringify(next)); } catch { /* ignore */ }
    if (!helpful) setView('ticket');
  };

  const sendTicket = async (e) => {
    e.preventDefault();
    const cat = CATEGORIES.find((c) => c.id === catId);
    const finalEmail = (user?.email || email).trim();
    if (!finalEmail || !message.trim()) return;
    if (!user && !cat.guest) { onOpenAuth?.('Log in to send a support ticket.'); return; }
    setState('sending');
    const screenshotUrl = await shot.upload();
    const { data, error } = await submitTicket({
      user, email: finalEmail, category: catId,
      subject: `[${cat.label}] ${subject.trim() || 'Support request'}`,
      message, contextLabel: ctx.label, screenshotUrl,
    });
    if (error) { setState('error'); return; }
    setCreated(data); setState('idle'); setView('sent'); setMessage(''); setSubject(''); shot.setShot(null);
  };

  const sendFeedback = async (e) => {
    e.preventDefault();
    if (!fbRating || state === 'sending') return;
    setState('sending');
    const { error } = await supabase.from('user_feedback').insert({
      user_id: user?.id || null, email: user?.email || null, rating: fbRating,
      category: 'Website', message: fbText.trim() || null,
      page_url: window.location.pathname,
    });
    setState(error ? 'error' : 'idle');
    if (!error) { setView('sent'); setCreated(null); setFbRating(0); setFbText(''); }
  };

  const close = () => { setOpen(false); setView('faq'); setQuery(''); setState('idle'); setSheetPos(null); };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Help and support"
        title="Help & Support"
        className="rp-help-fab fixed right-3 sm:right-4 z-[var(--rp-z-ai)] print:hidden inline-flex items-center justify-center md:gap-2 rounded-full text-white rp-keep-white bg-[#0B2A4A] dark:bg-[#1D6FB8] text-sm md:text-base font-extrabold w-10 h-10 md:w-auto md:h-auto md:pl-4 md:pr-5 md:py-3 md:min-h-[50px] shadow-[0_10px_24px_rgba(11,42,74,0.42)] ring-2 ring-white/65 cursor-pointer bottom-[calc(var(--rp-ai-bottom)+56px)] md:bottom-[86px] transition-all"
      >
        <CircleHelp className="w-5 h-5 md:w-5 md:h-5 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Help</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] print:hidden" role="dialog" aria-modal="true" aria-label="Help and support">
          <button type="button" aria-label="Close help" onClick={close} className="absolute inset-0 bg-[#0B2A4A]/35 cursor-pointer" />
          <div ref={sheetRef}
            className={`absolute inset-x-0 bottom-0 sm:inset-x-auto sm:w-[min(560px,94vw)] max-h-[88dvh] sm:max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141822] dark:border dark:border-[#252B3B] shadow-2xl ${sheetPos ? '' : 'sm:right-5 sm:bottom-5'}`}
            style={sheetPos ? { left: sheetPos.x, top: sheetPos.y } : undefined}>
            <div
              onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}
              title="Drag to move"
              className="sticky top-0 bg-white dark:bg-[#141822] px-5 pt-4 pb-3 border-b border-[#E4EDF5] dark:border-[#252B3B] z-10 sm:cursor-move sm:select-none sm:touch-none">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#D7E3EE] dark:bg-[#2E3648] sm:hidden" />
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]">
                  {view !== 'faq' && view !== 'sent' ? (
                    <button type="button" onClick={() => setView('faq')} aria-label="Back to help" className="cursor-pointer"><ArrowLeft className="w-5 h-5" /></button>
                  ) : <LifeBuoy className="w-5 h-5 text-[#0E7C86] dark:text-[#38BDF8]" />}
                  {view === 'ticket' ? 'Talk to Support' : view === 'feedback' ? 'Give Feedback' : 'How can we help?'}
                </h2>
                <button type="button" onClick={close} aria-label="Close" className="p-1.5 rounded-full hover:bg-[#F0F5FA] dark:hover:bg-[#1B2230] cursor-pointer"><X className="w-5 h-5 text-[#33506E] dark:text-[#CBD5E1]" /></button>
              </div>
              <p className="mt-1 text-[12.5px] font-semibold text-[#5B7288] dark:text-[#94A3B8]">Page: {ctx.label} · We reply within 24–48 hours</p>
            </div>

            <div className="px-5 py-4">
              {view === 'sent' && (
                <div className="text-center py-4">
                  <CheckCircle2 className="w-11 h-11 mx-auto text-[#0E7C86] dark:text-[#4ADE80]" />
                  <h3 className="mt-3 text-lg font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]">
                    {created ? `Ticket ${ticketLabel(created)} created` : 'Thank you for your feedback'}
                  </h3>
                  <p className="mt-2 text-sm text-[#33506E] dark:text-[#CBD5E1]">
                    {created ? 'Our team will reply within 24–48 hours. You will get an email when we respond.' : 'Your feedback has reached the team.'}
                  </p>
                  <div className="mt-5 flex justify-center gap-2.5">
                    {user && created && (
                      <button type="button" onClick={() => { close(); onNavigateRoute?.('support'); }}
                        className="rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold px-4 py-2.5 cursor-pointer">View my tickets</button>
                    )}
                    <button type="button" onClick={close} className="rounded-xl border border-[#D7E3EE] dark:border-[#2E3648] text-sm font-extrabold px-4 py-2.5 cursor-pointer text-[#0B2A4A] dark:text-[#F8FAFC]">Done</button>
                  </div>
                </div>
              )}

              {view === 'faq' && (
                <>
                  <label className="flex items-center gap-2 rounded-xl border border-[#D7E3EE] dark:border-[#2E3648] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5">
                    <Search className="w-4 h-4 text-[#5B6570] dark:text-[#94A3B8]" />
                    <input value={query} onChange={(e) => { setQuery(e.target.value); setOpenFaq(0); }}
                      placeholder="Search help…" className="w-full text-sm outline-none bg-transparent placeholder:text-[#8AA0B4] dark:placeholder:text-[#94A3B8] text-[#102A43] dark:text-[#F8FAFC]" />
                  </label>
                  <p className="mt-4 text-[11px] font-extrabold uppercase tracking-wide text-[#5B6570] dark:text-[#94A3B8]">
                    {query ? 'Search results' : 'Suggested for this page'}
                  </p>
                  <div className="mt-2 divide-y divide-[#EDF2F7] dark:divide-[#252B3B] rounded-2xl border border-[#E4EDF5] dark:border-[#252B3B] overflow-hidden">
                    {faqs.length === 0 && <p className="px-4 py-4 text-sm text-[#5B7288] dark:text-[#94A3B8]">No answer found. Talk to Support below — we will help you directly.</p>}
                    {faqs.map(([q, a], i) => (
                      <div key={q}>
                        <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer">
                          <span className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">{q}</span>
                          <ChevronDown className={`w-4 h-4 shrink-0 text-[#5B6570] dark:text-[#94A3B8] transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                        </button>
                        {openFaq === i && (
                          <div className="px-4 pb-4">
                            <p className="text-sm leading-relaxed text-[#3D5A74] dark:text-[#CBD5E1]">{a}</p>
                            {votes[q] === undefined ? (
                              <div className="mt-3 flex items-center gap-2 text-[12.5px] font-bold text-[#5B7288] dark:text-[#94A3B8]">
                                Was this helpful?
                                <button type="button" onClick={() => vote(q, true)} className="rounded-full border border-[#BFE3E8] dark:border-[#38BDF8]/40 px-3 py-1 cursor-pointer text-[#0E7C86] dark:text-[#38BDF8]">Yes</button>
                                <button type="button" onClick={() => vote(q, false)} className="rounded-full border border-[#D7E3EE] dark:border-[#2E3648] px-3 py-1 cursor-pointer text-[#33506E] dark:text-[#CBD5E1]">No</button>
                              </div>
                            ) : (
                              <p className="mt-3 text-[12.5px] font-bold text-[#0E7C86] dark:text-[#4ADE80]">
                                {votes[q] ? 'Thanks for confirming.' : 'Sorry — send us a ticket below and we will sort it out.'}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => setView('ticket')}
                    className="mt-4 w-full rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold py-3 cursor-pointer">
                    Still need help? Talk to Support
                  </button>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <button type="button" onClick={() => setView('feedback')}
                      className="rounded-xl border border-[#D7E3EE] dark:border-[#2E3648] bg-white dark:bg-[#1B2230] text-sm font-extrabold py-2.5 cursor-pointer text-[#0B2A4A] dark:text-[#F8FAFC]">Give Feedback</button>
                    <button type="button" onClick={() => { close(); onNavigateRoute?.('support'); }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D7E3EE] dark:border-[#2E3648] bg-white dark:bg-[#1B2230] text-sm font-extrabold py-2.5 cursor-pointer text-[#0B2A4A] dark:text-[#F8FAFC]">
                      <Ticket className="w-4 h-4" /> My Tickets
                    </button>
                  </div>
                </>
              )}

              {view === 'ticket' && (
                <form onSubmit={sendTicket} className="space-y-3.5">
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button key={c.id} type="button" onClick={() => setCatId(c.id)}
                        className="rounded-full px-3 py-1.5 text-[12.5px] font-bold border cursor-pointer"
                        style={catId === c.id
                          ? { background: TEAL, borderColor: TEAL, color: '#fff' }
                          : { borderColor: '#D7E3EE', color: '#33506E' }}>{c.label}</button>
                    ))}
                  </div>
                  <span className="inline-flex rounded-full bg-[#E6F4F5] px-3 py-1 text-[12px] font-extrabold" style={{ color: TEAL }}>
                    Page: {ctx.label}
                  </span>
                  {!user && (
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email" className={inputCls} />
                  )}
                  <input value={subject} onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject (optional)" className={inputCls} />
                  <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your issue…" className={inputCls} />
                  {shot.field}
                  <p className="text-[11.5px] text-[#5B6570] dark:text-[#94A3B8]">Never attach a card photo, UPI PIN or OTP.</p>
                  {state === 'error' && <p className="text-sm font-semibold text-[#B3261E]">Ticket could not be sent. Please try again, or email support@railwayprep.com.</p>}
                  <button type="submit" disabled={state === 'sending'}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold py-3 disabled:opacity-60 cursor-pointer">
                    <Send className="w-4 h-4" /> {state === 'sending' ? 'Sending…' : 'Send to Support'}
                  </button>
                </form>
              )}

              {view === 'feedback' && (
                <form onSubmit={sendFeedback} className="space-y-3.5">
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" aria-label={`${n} star`} onClick={() => setFbRating(n)} className="cursor-pointer p-0.5">
                        <Star className="w-8 h-8" style={n <= fbRating ? { fill: TEAL, color: TEAL } : { color: '#C9DCEC' }} />
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-bold text-[#33506E]">{fbRating ? `${fbRating}/5` : 'Tap to rate'}</span>
                  </div>
                  <textarea rows={3} value={fbText} onChange={(e) => setFbText(e.target.value)}
                    placeholder="Your suggestion (optional) — what should we improve?" className={inputCls} />
                  {state === 'error' && <p className="text-sm font-semibold text-[#B3261E]">Feedback could not be sent. Please log in and try again.</p>}
                  <button type="submit" disabled={!fbRating || state === 'sending'}
                    className="w-full rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold py-3 disabled:opacity-50 cursor-pointer">
                    {state === 'sending' ? 'Sending…' : 'Send feedback'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CheckoutHelpCard({ onNavigateRoute, onClose, isPage = false }) {
  const [openIdx, setOpenIdx] = useState(-1);
  const items = CONTEXT_FAQS.payment.slice(0, 3);
  const go = () => {
    if (!isPage && onClose) onClose();
    onNavigateRoute?.('support', '?cat=payment');
  };
  return (
    <div className="mt-3 rounded-2xl border border-[#BFE3E8] bg-[#EFF8F9] dark:bg-[#141822] dark:border-[#38BDF8]/30 p-4 text-left">
      <p className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]">
        <LifeBuoy className="w-4 h-4 text-[#0E7C86] dark:text-[#38BDF8]" /> Payment problem? We are here
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {['Payment deducted?', 'Refund policy', 'Check payment status'].map((label, i) => (
          <button key={label} type="button" onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
            className="rounded-full bg-white dark:bg-[#1B2230] border border-[#BFE3E8] dark:border-[#38BDF8]/30 px-3 py-1.5 text-[12px] font-bold cursor-pointer text-[#0E7C86] dark:text-[#7DD3FC]">
            {label}
          </button>
        ))}
      </div>
      {openIdx >= 0 && (
        <p className="mt-3 text-[13px] leading-relaxed text-[#33506E] dark:text-[#C9DCEC]">
          {openIdx === 2
            ? 'If you paid and Pass Pro is not active, do not pay again. Open Payment Support — your payment is checked automatically when you are logged in.'
            : items[openIdx][1]}
        </p>
      )}
      <button type="button" onClick={go}
        className="mt-3 w-full rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold py-2.5 cursor-pointer">
        Talk to Support
      </button>
      <p className="mt-2 text-center text-[11.5px] font-semibold text-[#5B7288] dark:text-[#9FB8CF]">
        Payment tickets are checked first · support@railwayprep.com
      </p>
    </div>
  );
}

export function ResultFeedbackCard({ user = null, testTitle = '' }) {
  const [rating, setRating] = useState(0);
  const [chip, setChip] = useState('');
  const [text, setText] = useState('');
  const [state, setState] = useState('idle');
  const shot = useScreenshot(user);
  const chips = ['Wrong answer', 'Question error', 'Too tough', 'Suggestion'];

  const submit = async (e) => {
    e.preventDefault();
    if (!rating || state === 'sending') return;
    setState('sending');
    const screenshotUrl = await shot.upload();
    const message = [chip, text.trim(), testTitle && `Test: ${testTitle}`,
      screenshotUrl && `Screenshot: ${screenshotUrl}`].filter(Boolean).join('\n');
    const { error } = await supabase.from('user_feedback').insert({
      user_id: user?.id || null, email: user?.email || null, rating,
      category: 'Mock Tests', message: message || null,
      page_url: window.location.pathname,
    });
    setState(error ? 'error' : 'sent');
  };

  if (state === 'sent') {
    return (
      <div className="rounded-2xl border border-[#BFE3E8] dark:border-[#252B3B] bg-[#EFF8F9] dark:bg-[#141822] px-4 py-4 text-center">
        <CheckCircle2 className="w-7 h-7 mx-auto text-[#0E7C86] dark:text-[#4ADE80]" />
        <p className="mt-2 text-sm font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]">Thank you for your feedback</p>
        <p className="mt-1 text-[12.5px] text-[#5B7288] dark:text-[#94A3B8]">Our team will check it. Wrong-answer reports are verified first.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="rounded-2xl border border-[#E4EDF5] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 text-left shadow-[0_2px_10px_rgba(16,42,67,0.05)]">
      <h3 className="text-base font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]">How was this test?</h3>
      {testTitle && <p className="mt-0.5 text-[12.5px] font-semibold text-[#5B7288] dark:text-[#94A3B8] truncate">{testTitle}</p>}
      <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Rate this test">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} star`} onClick={() => setRating(n)} className="cursor-pointer p-0.5">
            <Star className="w-8 h-8" style={n <= rating ? { fill: TEAL, color: TEAL } : { color: '#C9DCEC' }} />
          </button>
        ))}
        <span className="ml-2 text-sm font-bold text-[#33506E]">{rating ? `${rating}/5` : 'Tap to rate'}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button key={c} type="button" onClick={() => setChip(chip === c ? '' : c)}
            className="rounded-full px-3 py-1.5 text-[12.5px] font-bold border cursor-pointer"
            style={chip === c ? { background: TEAL, borderColor: TEAL, color: '#fff' } : { borderColor: '#D7E3EE', color: '#33506E' }}>{c}</button>
        ))}
      </div>
      <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Anything wrong or a suggestion? (optional)" className={`${inputCls} mt-3`} />
      <div className="mt-3">{shot.field}</div>
      {state === 'error' && <p className="mt-2 text-sm font-semibold text-[#B3261E]">Feedback could not be sent. Please log in and try again, or use Help.</p>}
      <button type="submit" disabled={!rating || state === 'sending'}
        className="mt-3.5 w-full rounded-xl bg-[#0B2A4A] hover:bg-[#103860] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold py-3 disabled:opacity-50 cursor-pointer">
        {state === 'sending' ? 'Sending…' : 'Submit Feedback'}
      </button>
    </form>
  );
}

// Preview deploy retrigger (build queue).
