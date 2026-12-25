import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, BadgeIndianRupee, BookOpen, CheckCircle2, ChevronDown, CircleHelp,
  CreditCard, ImagePlus, LifeBuoy, LogIn, Mail, MessageCircle, MonitorSmartphone, SearchCheck, Send, ShieldCheck, Star, Ticket, X,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { HELP_TOPICS } from '../utils/helpBotKnowledge';
import { classifyPayment, paymentReference } from '../utils/paymentState';

// Help & Support hub (/support). One obvious path for every student issue:
// category tiles -> instant answers -> smart ticket form -> ticket number.
// Preview-safe: writes use the extended support_tickets columns when the
// support-hub migration is applied, and fall back to the existing columns
// (category/payment details encoded in subject+message) until then, so the
// same build works before and after the live migration.

const SUPPORT_EMAIL = 'support@railwayprep.com';
const TELEGRAM_GROUP = 'https://t.me/RailwayPrepDiscuss';
const SLA_TEXT = 'We reply within 24–48 business hours (Mon–Sat, 10 AM–6 PM IST). Payment tickets are checked first.';

const CATEGORIES = [
  {
    id: 'payment', icon: CreditCard, title: 'Payment & Pass',
    desc: 'Paid but Pass not active, payment failed, duplicate debit',
    issues: ['Pass not active after payment', 'Money deducted, payment failed', 'Charged twice', 'Wrong amount charged'],
    placeholder: 'Example: I paid Rs 49 today, payment was successful, but Pass Pro is still not active.',
    guest: true,
    answers: [
      ['I paid, but Pass Pro is not active.', 'Do not pay again. First check that you are logged in with the same email you used for payment, then refresh the page. If Pass is still not active after 10 minutes, send a ticket below — your Payment ID, amount and date are filled automatically when you are logged in.'],
      ['Money was deducted, but payment shows failed.', 'If the amount was deducted and the payment failed, the bank usually reverses it automatically. Please wait for the bank reversal and do not pay again immediately. If the amount is not reversed, send a ticket with the Payment ID and payment date.'],
      ['I was charged twice.', 'Send a ticket below and mention both payment dates and amounts. Please do not share your card number, UPI PIN or OTP with anyone.'],
    ],
  },
  {
    id: 'refund', icon: BadgeIndianRupee, title: 'Refund',
    desc: 'Refund request or wrong plan purchased',
    issues: ['Refund request', 'Wrong plan purchased', 'Duplicate payment refund'],
    placeholder: 'Example: I purchased the wrong plan today and want to request a refund.',
    answers: [
      ['How do I request a refund?', 'Please tell us the payment date, amount and reason. Refund eligibility is checked from your payment record, and we will reply on this ticket with the decision and next step.'],
    ],
  },
  {
    id: 'test', icon: MonitorSmartphone, title: 'Test / Course',
    desc: 'Test not opening, wrong answer, result issue',
    issues: ['Test not opening', 'Wrong answer or question', 'Result or rank issue', 'Test stopped in between'],
    placeholder: 'Example: RRB NTPC Mock Test 5 is not opening. It stops on the loading screen.',
    answers: [
      ['A test is not opening.', 'Please refresh the page and check your internet connection. If the same test still does not open, send a ticket with the exam name, test name and a screenshot if possible.'],
      ['An answer looks wrong.', 'Send the exam name, test name and question number. Our team will verify the question and correct it if needed.'],
    ],
  },
  {
    id: 'account', icon: LogIn, title: 'Account / Login',
    desc: 'OTP, password, email change, delete account',
    issues: ['OTP not coming', 'Forgot password', 'Paid with a different email', 'Change email', 'Delete my account'],
    placeholder: 'Example: OTP is not coming on my registered email since morning.',
    guest: true,
    answers: [
      ['OTP is not coming.', 'Please check your Spam/Promotions folder and confirm the email spelling. Wait a few minutes before requesting a new OTP. Never share your OTP with anyone — RailwayPrep will never ask for it.'],
      ['I forgot my password.', 'Use Forgot Password on the login page to set a new password. If the reset email does not arrive, send a ticket below with your registered email.'],
      ['I paid with a different email.', 'Send a ticket below with the email used for payment and the email you use for login. Do not pay again.'],
    ],
  },
  {
    id: 'notes', icon: BookOpen, title: 'Notes / Content',
    desc: 'Notes not loading, chapter missing',
    issues: ['Notes not loading', 'Chapter or topic missing', 'Wrong content in notes'],
    placeholder: 'Example: Class 10 Science, Light chapter notes are not loading.',
    answers: [
      ['Notes are not loading or a chapter is missing.', 'Please mention the subject, chapter and topic name. If a page is not loading, add a screenshot if possible.'],
    ],
  },
  {
    id: 'other', icon: CircleHelp, title: 'Other',
    desc: 'Anything else',
    issues: ['General question', 'Suggestion', 'Something else'],
    placeholder: 'Please describe your issue in detail.',
    answers: [],
  },
];

const ticketNoOf = (t) => {
  if (!t) return '';
  if (t.ticket_no) return `RP-${t.ticket_no}`;
  const hex = String(t.id || '').replace(/[^a-f0-9]/gi, '').slice(-6).toUpperCase();
  return hex ? `RP-${hex}` : 'RP-—';
};

const fmtDate = (v) => {
  if (!v) return '';
  try { return new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; }
};

const inputCls = 'w-full rounded-xl border border-[#C9DCEC] dark:border-[#2E3648] bg-white dark:bg-[#141822] px-3.5 py-2.5 text-sm text-[#102A43] dark:text-[#E8F1FA] outline-none focus:ring-2 focus:ring-[#F3D9C8] dark:focus:ring-[#7C3A10] placeholder:text-[#8AA0B4]';
const labelCls = 'block text-[12px] font-extrabold uppercase tracking-wide text-[#33506E] dark:text-[#9FB8CF] mb-1.5';

export default function SupportHubView({ user = null, profile = null, onNavigateRoute, onOpenAuth, onOpenPassPro }) {
  const initialCat = useMemo(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('cat');
      return CATEGORIES.some((c) => c.id === q) ? q : null;
    } catch { return null; }
  }, []);
  const [catId, setCatId] = useState(initialCat);
  const [openAnswer, setOpenAnswer] = useState(null);
  const [issue, setIssue] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [paymentId, setPaymentId] = useState('');
  const [amount, setAmount] = useState('');
  const [payDate, setPayDate] = useState('');
  const [detail, setDetail] = useState(''); // exam/test or subject/chapter
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState('idle'); // idle|sending|sent|error|guest-blocked
  const [created, setCreated] = useState(null);
  const [autoCheck, setAutoCheck] = useState(null); // {kind:'active'|'pending'|'none', text}
  const [myTickets, setMyTickets] = useState([]);
  const [replyDraft, setReplyDraft] = useState({});
  const [replyNote, setReplyNote] = useState({});
  const [threadMsgs, setThreadMsgs] = useState({});
  const [shot, setShot] = useState(null); // {name, dataUrl}
  const [fbRating, setFbRating] = useState(0);
  const [fbCat, setFbCat] = useState('Website');
  const [fbText, setFbText] = useState('');
  const [fbState, setFbState] = useState('idle');
  const [satRating, setSatRating] = useState({});
  const [satDone, setSatDone] = useState({});
  const [trackEmail, setTrackEmail] = useState('');
  const [trackNo, setTrackNo] = useState('');
  const [trackResult, setTrackResult] = useState(null);

  const cat = CATEGORIES.find((c) => c.id === catId) || null;
  const isPaymentLike = catId === 'payment' || catId === 'refund';

  useEffect(() => { if (user?.email) setEmail(user.email); }, [user?.email]);

  // Payment auto-check + auto-fill for logged-in students.
  useEffect(() => {
    if (!user || !isPaymentLike) return;
    let alive = true;
    (async () => {
      const expiry = profile?.pass_pro_expires_at || profile?.paid_until;
      const passActive = Boolean(profile?.is_pass_pro && (!expiry || new Date(expiry) > new Date()));
      const { data } = await supabase.from('pass_pro_payments')
        .select('id,status,amount,plan_key,utr_or_payment_id,razorpay_order_id,payment_method,created_at')
        .eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (!alive) return;
      const payState = data ? classifyPayment(data) : null;
      if (data) {
        // Only pre-fill a real Payment ID — never an Order ID from an
        // abandoned checkout, which the student would mistake for payment proof.
        const ref = paymentReference(data);
        if (ref.label !== 'Order ID' && ref.value !== '—') setPaymentId((v) => v || ref.value);
        if (data.amount) setAmount((v) => v || String(data.amount));
        if (data.created_at) setPayDate((v) => v || String(data.created_at).slice(0, 10));
      }
      if (passActive) {
        setAutoCheck({ kind: 'active', text: `Your Pass Pro is active${expiry ? ` till ${fmtDate(expiry)}` : ''}. You can start practising now.` });
      } else if (payState && (payState.kind === 'pending_activation' || payState.kind === 'approved')) {
        setAutoCheck({ kind: 'pending', text: 'We have received your payment and activation is in progress. Please do not pay again.' });
      } else if (payState && (payState.kind === 'incomplete_checkout' || payState.kind === 'checkout_in_progress' || payState.kind === 'expired' || payState.kind === 'failed')) {
        setAutoCheck({ kind: 'none', text: 'Your last checkout was not completed, so no payment was received on this account. You can pay again from the Pass Pro page — if money was deducted, send a ticket below with the Payment ID from your bank/UPI app.' });
      } else {
        setAutoCheck({ kind: 'none', text: 'We could not find a payment on this account. Please check that you paid using this same email, or send a ticket below.' });
      }
    })().catch(() => {});
    return () => { alive = false; };
  }, [user, isPaymentLike, profile]);

  const loadMyTickets = async () => {
    if (!user) return;
    const { data } = await supabase.from('support_tickets')
      .select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    if (Array.isArray(data)) {
      setMyTickets(data);
      if (data.length) {
        const { data: msgs } = await supabase.from('support_ticket_messages')
          .select('id,ticket_id,sender,body,created_at')
          .in('ticket_id', data.map((t) => t.id))
          .order('created_at', { ascending: true }).limit(500);
        const grouped = {};
        (msgs || []).forEach((m) => { (grouped[m.ticket_id] ||= []).push(m); });
        setThreadMsgs(grouped);
      }
    }
  };
  useEffect(() => { loadMyTickets().catch(() => {}); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickCategory = (id) => {
    setCatId(id); setIssue(''); setState('idle'); setCreated(null); setOpenAnswer(null);
    try {
      // Push (not replace): back returns to the category list one step.
      const url = new URL(window.location.href);
      if (id) url.searchParams.set('cat', id); else url.searchParams.delete('cat');
      window.history.pushState({ tab: 'support' }, '', url);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  useEffect(() => {
    const onPop = () => {
      try {
        const q = new URLSearchParams(window.location.search).get('cat');
        setCatId(CATEGORIES.some((c) => c.id === q) ? q : null);
      } catch {}
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  // Form draft survives an accidental back/refresh.
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem('rp_support_draft_v1') || 'null');
      if (d) { if (d.issue) setIssue(d.issue); if (d.message) setMessage(d.message); if (d.detail) setDetail(d.detail); }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      if (issue || message || detail) localStorage.setItem('rp_support_draft_v1', JSON.stringify({ issue, message, detail }));
      else localStorage.removeItem('rp_support_draft_v1');
    } catch {}
  }, [issue, message, detail]);

  const pickScreenshot = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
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

  // Upload to the private bucket when it exists (live migration); until then
  // keep the compressed image with the ticket so the preview works end to end.
  const uploadScreenshot = async () => {
    if (!shot) return null;
    try {
      const blob = await (await fetch(shot.dataUrl)).blob();
      const path = `${user?.id || 'guest'}/${Date.now()}.jpg`;
      const { error } = await supabase.storage.from('support-screenshots')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (!error) return path;
    } catch {}
    return shot.dataUrl.length < 600000 ? shot.dataUrl : null;
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!fbRating || fbState === 'sending') return;
    setFbState('sending');
    const row = {
      user_id: user?.id || null, email: user?.email || null,
      rating: fbRating, category: fbCat, message: fbText.trim() || null,
      page_url: window.location.pathname,
    };
    let { error } = await supabase.from('user_feedback').insert(row);
    if (error && user) {
      // Preview-safe fallback until the feedback table migration is live:
      // the feedback still reaches the admin inbox as a feedback ticket.
      ({ error } = await supabase.from('support_tickets').insert({
        user_id: user.id, email: user.email, category: 'feedback',
        subject: `[Feedback] ${fbCat} — ${fbRating}/5 stars`,
        message: fbText.trim() || '(rating only)',
        meta: { feedback_rating: fbRating, feedback_category: fbCat },
      }));
    }
    setFbState(error ? 'error' : 'sent');
    if (!error) { setFbText(''); setFbRating(0); }
  };

  const submitSatisfaction = async (ticket) => {
    const rating = satRating[ticket.id] || 0;
    if (!rating || !user) return;
    let { error } = await supabase.from('support_tickets')
      .update({ satisfaction_rating: rating }).eq('id', ticket.id);
    if (error) {
      ({ error } = await supabase.from('support_ticket_messages').insert({
        ticket_id: ticket.id, sender: 'student',
        body: `[Satisfaction: ${rating}/5] Thank you for the support.`,
      }));
    }
    if (!error) { setSatDone((p) => ({ ...p, [ticket.id]: rating })); loadMyTickets().catch(() => {}); }
  };

  const trackGuestTicket = async (e) => {
    e.preventDefault();
    setTrackResult({ loading: true });
    const no = Number(String(trackNo).replace(/[^0-9]/g, ''));
    const { data, error } = await supabase.rpc('guest_support_ticket_status', {
      p_email: trackEmail.trim(), p_ticket_no: no || null,
    });
    if (error || !data) {
      setTrackResult({ error: 'Ticket not found with this email and number, or guest tracking opens with the next update. Reply will still come to your email.' });
    } else setTrackResult({ data });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (honeypot) return; // spam bot trap
    if (!cat || !message.trim()) return;
    const finalEmail = (user?.email || email).trim();
    if (!finalEmail) { setState('error'); return; }
    if (!user && !cat.guest) { onOpenAuth?.('Log in to send a support ticket.'); return; }
    setState('sending');
    const subject = `[${cat.title}] ${issue || 'Support request'}`;
    const lines = [message.trim()];
    if (isPaymentLike) {
      if (paymentId.trim()) lines.push(`Payment ID: ${paymentId.trim()}`);
      if (amount) lines.push(`Amount: Rs ${amount}`);
      if (payDate) lines.push(`Payment date: ${payDate}`);
    }
    if (detail.trim()) lines.push(catId === 'notes' ? `Subject/Chapter: ${detail.trim()}` : `Exam/Test: ${detail.trim()}`);
    const body = lines.join('\n');
    const screenshotUrl = await uploadScreenshot();
    const meta = {
      ...(detail.trim() ? { detail: detail.trim() } : {}),
      ...(screenshotUrl ? { screenshot_url: screenshotUrl } : {}),
    };
    const extended = {
      user_id: user?.id || null, email: finalEmail, subject, message: body,
      category: cat.id, issue_type: issue || null,
      payment_id: isPaymentLike ? (paymentId.trim() || null) : null,
      amount: isPaymentLike && amount ? Number(amount) : null,
      screenshot_url: screenshotUrl,
      meta: Object.keys(meta).length ? meta : null,
    };
    let data; let error;
    if (!user) {
      // Guests have no SELECT policy (by design), so create via RPC and get
      // only their own ticket number back.
      ({ data, error } = await supabase.rpc('create_guest_support_ticket', {
        p_email: finalEmail, p_subject: subject, p_message: body,
        p_category: cat.id, p_issue_type: issue || null,
        p_payment_id: extended.payment_id, p_amount: extended.amount, p_meta: extended.meta,
      }));
      if (!error && data?.id) {
        supabase.functions.invoke('support-notify', { body: { ticket_id: data.id, kind: 'created' } }).catch(() => {});
      }
    } else {
      ({ data, error } = await supabase.from('support_tickets').insert(extended).select('*').single());
      if (error) {
        const basic = { user_id: user.id, email: finalEmail, subject, message: body };
        ({ data, error } = await supabase.from('support_tickets').insert(basic).select('*').single());
      }
    }
    if (error) {
      setState(user ? 'error' : 'guest-blocked');
      return;
    }
    setCreated(data || { id: '', subject }); setShot(null);
    setState('sent');
    setMessage('');
    loadMyTickets().catch(() => {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sendThreadReply = async (ticket) => {
    const text = (replyDraft[ticket.id] || '').trim();
    if (!text || !user) return;
    const { error } = await supabase.from('support_ticket_messages')
      .insert({ ticket_id: ticket.id, sender: 'student', body: text });
    if (error) {
      // Thread table arrives with the live migration; until then be honest.
      setReplyNote((p) => ({ ...p, [ticket.id]: 'Replying on the same ticket starts with the next update. For now, please email support@railwayprep.com with your ticket number.' }));
      return;
    }
    setReplyDraft((p) => ({ ...p, [ticket.id]: '' }));
    setReplyNote((p) => ({ ...p, [ticket.id]: 'Reply sent. We will email you when the team responds.' }));
    loadMyTickets().catch(() => {});
  };

  const mailtoFallback = () => {
    const subject = encodeURIComponent(`[${cat?.title || 'Support'}] ${issue || 'Support request'}`);
    const body = encodeURIComponent([message, paymentId && `Payment ID: ${paymentId}`, amount && `Amount: Rs ${amount}`, payDate && `Payment date: ${payDate}`].filter(Boolean).join('\n'));
    return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Header */}
      <div className="rounded-3xl bg-[#102A43] text-white px-5 py-6 sm:px-8 shadow-sm">
        <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#F6B48A]">
          <LifeBuoy className="w-4 h-4" /> RailwayPrep Support
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">Help &amp; Support</h1>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#C9DCEC] max-w-2xl">
          Instant answers are available 24×7. Our team replies within 24–48 business hours
          (Mon–Sat, 10 AM–6 PM IST). Payment tickets are checked first.
        </p>
      </div>

      {state === 'sent' && created ? (
        <div className="mt-6 rounded-3xl border border-[#BFDCCB] dark:border-[#1E4634] bg-[#EFF8F2] dark:bg-[#0C231A] px-5 py-6 text-center">
          <CheckCircle2 className="w-10 h-10 mx-auto text-[#1B7A43] dark:text-[#4ADE80]" />
          <h2 className="mt-3 text-xl font-extrabold text-[#102A43] dark:text-white">
            Ticket {ticketNoOf(created)} created
          </h2>
          <p className="mt-2 text-sm text-[#33506E] dark:text-[#C9DCEC] max-w-xl mx-auto">
            {SLA_TEXT} You will get an email when we reply.
            {isPaymentLike ? ' Please do not pay again while we check your payment.' : ''}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <a href="#my-tickets" className="rounded-xl bg-[#C24E0A] text-white text-sm font-bold px-4 py-2.5">View my tickets</a>
            <button type="button" onClick={() => { setState('idle'); setCreated(null); setCatId(null); }}
              className="rounded-xl border border-[#C9DCEC] dark:border-[#2E3648] bg-white dark:bg-[#141822] text-sm font-bold px-4 py-2.5 text-[#102A43] dark:text-white cursor-pointer">
              Ask something else
            </button>
          </div>
        </div>
      ) : !cat ? (
        <>
          {/* Category tiles — first screen on phone */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" onClick={() => pickCategory(c.id)}
                className="text-left rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 shadow-[0_2px_10px_rgba(16,42,67,0.05)] hover:border-[#F0B98A] hover:shadow-md transition cursor-pointer">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#FFF1E6] dark:bg-[#3A2410] text-[#C24E0A] dark:text-[#FFB27A]">
                  <c.icon className="w-5 h-5" />
                </span>
                <span className="block mt-3 font-extrabold text-[#102A43] dark:text-white text-[15px] sm:text-base">{c.title}</span>
                <span className="block mt-1 text-[12.5px] leading-snug text-[#5B7288] dark:text-[#9FB8CF]">{c.desc}</span>
              </button>
            ))}
          </div>


          {/* Give Feedback — Option 1 */}
          <div className="mt-6 rounded-3xl border border-[#F0D9C4] dark:border-[#4A2E14] bg-[#FFF9F3] dark:bg-[#1D1409] p-4 sm:p-6">
            <h2 className="text-lg font-extrabold text-[#102A43] dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-[#C24E0A]" /> Give Feedback
            </h2>
            <p className="mt-1 text-[13px] text-[#5B7288] dark:text-[#9FB8CF]">How is RailwayPrep working for you? Your rating and suggestion reach the team directly.</p>
            {fbState === 'sent' ? (
              <p className="mt-4 rounded-2xl bg-[#EFF8F2] dark:bg-[#0C231A] px-4 py-3 text-sm font-bold text-[#14532D] dark:text-[#A7E8C3]">Thank you for your feedback. It has been recorded.</p>
            ) : (
              <form onSubmit={submitFeedback} className="mt-4">
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                  {[1,2,3,4,5].map((n) => (
                    <button key={n} type="button" aria-label={`${n} star`} onClick={() => setFbRating(n)} className="cursor-pointer p-0.5">
                      <Star className={`w-8 h-8 ${n <= fbRating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#C9DCEC] dark:text-[#33506E]'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-bold text-[#33506E] dark:text-[#C9DCEC]">{fbRating ? `${fbRating}/5` : 'Tap to rate'}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['Website', 'Mock Tests', 'Notes', 'Pass Pro', 'App'].map((c) => (
                    <button key={c} type="button" onClick={() => setFbCat(c)}
                      className={`rounded-full px-3 py-1.5 text-[12.5px] font-bold border cursor-pointer ${fbCat === c ? 'bg-[#C24E0A] border-[#C24E0A] text-white' : 'bg-white dark:bg-[#141822] border-[#C9DCEC] dark:border-[#2E3648] text-[#33506E] dark:text-[#C9DCEC]'}`}>{c}</button>
                  ))}
                </div>
                <textarea rows={3} value={fbText} onChange={(e) => setFbText(e.target.value)}
                  placeholder="Your suggestion (optional) — what should we improve?" className={`${inputCls} mt-3`} />
                {fbState === 'error' && <p className="mt-2 text-sm font-semibold text-[#B3261E]">Feedback could not be sent. Please log in and try again, or email {SUPPORT_EMAIL}.</p>}
                <button type="submit" disabled={!fbRating || fbState === 'sending'}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] disabled:opacity-50 text-white text-sm font-extrabold px-5 py-2.5 cursor-pointer">
                  <Send className="w-4 h-4" /> {fbState === 'sending' ? 'Sending…' : 'Send feedback'}
                </button>
              </form>
            )}
          </div>

          {/* Guest ticket tracking */}
          {!user && (
            <div className="mt-6 rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-6">
              <h2 className="text-lg font-extrabold text-[#102A43] dark:text-white flex items-center gap-2">
                <SearchCheck className="w-5 h-5 text-[#C24E0A]" /> Track your ticket
              </h2>
              <p className="mt-1 text-[13px] text-[#5B7288] dark:text-[#9FB8CF]">Sent a ticket without logging in? Check its status with your email and ticket number.</p>
              <form onSubmit={trackGuestTicket} className="mt-3 grid sm:grid-cols-[1fr_160px_auto] gap-2.5">
                <input type="email" required value={trackEmail} onChange={(e) => setTrackEmail(e.target.value)} placeholder="Your email" className={inputCls} />
                <input required value={trackNo} onChange={(e) => setTrackNo(e.target.value)} placeholder="RP-1001" className={inputCls} />
                <button type="submit" className="rounded-xl bg-[#102A43] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white text-sm font-extrabold px-5 py-2.5 cursor-pointer">Track</button>
              </form>
              {trackResult?.loading && <p className="mt-3 text-sm text-[#5B7288]">Checking…</p>}
              {trackResult?.error && <p className="mt-3 text-sm font-semibold text-[#7A4A08] dark:text-[#F6D48A]">{trackResult.error}</p>}
              {trackResult?.data && (
                <p className="mt-3 rounded-2xl bg-[#F5F8FC] dark:bg-[#132238] px-4 py-3 text-sm text-[#102A43] dark:text-[#E8F1FA]">
                  <b>RP-{trackResult.data.ticket_no}</b> — {trackResult.data.subject}<br />
                  Status: <b>{trackResult.data.status === 'answered' ? 'Replied — please check your email' : trackResult.data.status === 'closed' ? 'Closed' : 'Open — our team is checking'}</b>
                </p>
              )}
            </div>
          )}

          {/* Instant answers */}
          <h2 className="mt-8 text-lg font-extrabold text-[#102A43] dark:text-white">Instant answers</h2>
          <div className="mt-3 rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] divide-y divide-[#EDF2F7] dark:divide-[#1B2A40] overflow-hidden">
            {HELP_TOPICS.map((t) => (
              <div key={t.id}>
                <button type="button" onClick={() => setOpenAnswer(openAnswer === t.id ? null : t.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left cursor-pointer">
                  <span className="text-sm font-bold text-[#102A43] dark:text-[#E8F1FA]">{t.label}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-[#5B6570] dark:text-[#94A3B8] transition-transform ${openAnswer === t.id ? 'rotate-180' : ''}`} />
                </button>
                {openAnswer === t.id && (
                  <p className="px-4 sm:px-5 pb-4 text-sm leading-relaxed text-[#3D5A74] dark:text-[#C9DCEC]">{t.answer}</p>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6">
          <button type="button" onClick={() => setCatId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C24E0A] dark:text-[#FFB27A] cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> All categories
          </button>
          <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#102A43] dark:text-white flex items-center gap-2.5">
            <cat.icon className="w-6 h-6 text-[#C24E0A] dark:text-[#FFB27A]" /> {cat.title}
          </h2>

          {/* Payment auto-check */}
          {isPaymentLike && user && autoCheck && (
            <div className={`mt-4 rounded-2xl border px-4 py-3.5 text-sm font-semibold flex gap-2.5 ${
              autoCheck.kind === 'active'
                ? 'border-[#BFDCCB] bg-[#EFF8F2] text-[#14532D] dark:border-[#1E4634] dark:bg-[#0C231A] dark:text-[#A7E8C3]'
                : autoCheck.kind === 'pending'
                  ? 'border-[#F3D9A8] bg-[#FFF8E8] text-[#7A4A08] dark:border-[#5C4310] dark:bg-[#2A2008] dark:text-[#F6D48A]'
                  : 'border-[#DFE9F2] bg-white text-[#33506E] dark:border-[#252B3B] dark:bg-[#141822] dark:text-[#C9DCEC]'}`}>
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>{autoCheck.text}
                {autoCheck.kind === 'active' && (
                  <button type="button" onClick={() => onNavigateRoute?.('mock-tests')} className="ml-2 underline font-extrabold cursor-pointer">Start practising</button>
                )}
              </span>
            </div>
          )}

          {/* Category instant answers */}
          {cat.answers.length > 0 && (
            <div className="mt-4 space-y-2.5">
              {cat.answers.map(([q, a]) => (
                <div key={q} className="rounded-2xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3.5">
                  <p className="text-sm font-extrabold text-[#102A43] dark:text-white">{q}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#3D5A74] dark:text-[#C9DCEC]">{a}</p>
                </div>
              ))}
            </div>
          )}

          {/* Smart form */}
          <form onSubmit={submit} className="mt-5 rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-6 shadow-[0_2px_10px_rgba(16,42,67,0.05)]">
            <h3 className="font-extrabold text-[#102A43] dark:text-white">Still need help? Send a ticket</h3>
            <p className="mt-1 text-[13px] text-[#5B7288] dark:text-[#9FB8CF]">{SLA_TEXT}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {cat.issues.map((i) => (
                <button key={i} type="button" onClick={() => setIssue(i)}
                  className={`rounded-full px-3 py-1.5 text-[12.5px] font-bold border cursor-pointer transition ${
                    issue === i
                      ? 'bg-[#C24E0A] border-[#C24E0A] text-white'
                      : 'bg-white dark:bg-[#141822] border-[#C9DCEC] dark:border-[#2E3648] text-[#33506E] dark:text-[#C9DCEC]'}`}>
                  {i}
                </button>
              ))}
            </div>

            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <div className={isPaymentLike || catId === 'test' || catId === 'notes' ? '' : 'sm:col-span-2'}>
                <label className={labelCls} htmlFor="sup-email">Your email</label>
                <input id="sup-email" type="email" required value={email} disabled={Boolean(user)}
                  onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
                {user && <p className="mt-1 text-[11.5px] text-[#5B6570] dark:text-[#94A3B8]">Registered email — replies go here.</p>}
              </div>
              {isPaymentLike && (
                <div>
                  <label className={labelCls} htmlFor="sup-payid">Payment ID</label>
                  <input id="sup-payid" value={paymentId} onChange={(e) => setPaymentId(e.target.value)}
                    placeholder="pay_xxxxxxxxxxxx" className={inputCls} />
                </div>
              )}
              {isPaymentLike && (
                <div>
                  <label className={labelCls} htmlFor="sup-amount">Amount (Rs)</label>
                  <input id="sup-amount" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                    placeholder="49" className={inputCls} />
                </div>
              )}
              {isPaymentLike && (
                <div>
                  <label className={labelCls} htmlFor="sup-date">Payment date</label>
                  <input id="sup-date" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className={inputCls} />
                </div>
              )}
              {(catId === 'test' || catId === 'notes') && (
                <div>
                  <label className={labelCls} htmlFor="sup-detail">{catId === 'test' ? 'Exam & test name' : 'Subject & chapter'}</label>
                  <input id="sup-detail" value={detail} onChange={(e) => setDetail(e.target.value)}
                    placeholder={catId === 'test' ? 'RRB NTPC — Mock Test 5' : 'Science — Light chapter'} className={inputCls} />
                </div>
              )}
            </div>

            <div className="mt-4">
              <label className={labelCls} htmlFor="sup-msg">Describe your issue</label>
              <textarea id="sup-msg" required rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder={cat.placeholder} className={inputCls} />
            </div>

            <div className="mt-4">
              <label className={labelCls}>Screenshot (optional)</label>
              {shot ? (
                <div className="flex items-center gap-3">
                  <img src={shot.dataUrl} alt="Attached screenshot" className="w-20 h-14 object-cover rounded-xl border border-[#DFE9F2]" />
                  <span className="text-[12.5px] font-semibold text-[#33506E] dark:text-[#C9DCEC] break-all">{shot.name}</span>
                  <button type="button" onClick={() => setShot(null)} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#B3261E] cursor-pointer"><X className="w-4 h-4" /> Remove</button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#C9DCEC] dark:border-[#2E3648] px-4 py-2.5 text-sm font-bold text-[#33506E] dark:text-[#C9DCEC] cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[#C24E0A]" /> Attach screenshot
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => pickScreenshot(e.target.files?.[0])} />
                </label>
              )}
              <p className="mt-1.5 text-[11.5px] text-[#5B6570] dark:text-[#94A3B8]">Payment screenshot is fine — never attach a card photo, UPI PIN or OTP.</p>
            </div>
            {/* Honeypot: hidden from students, catches spam bots on guest tickets */}
            <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)}
              className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            {state === 'error' && (
              <p className="mt-3 text-sm font-semibold text-[#B3261E] dark:text-[#FCA5A5]">
                Ticket could not be sent. Please check your connection and try again, or email {SUPPORT_EMAIL}.
              </p>
            )}
            {state === 'guest-blocked' && (
              <p className="mt-3 text-sm font-semibold text-[#7A4A08] dark:text-[#F6D48A]">
                Guest tickets open with the next update. For now, please{' '}
                <a className="underline font-extrabold" href={mailtoFallback()}>email us this issue</a>{' '}
                or log in and send the ticket from your account.
              </p>
            )}

            <button type="submit" disabled={state === 'sending'}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] disabled:opacity-60 text-white text-sm font-extrabold px-5 py-3 cursor-pointer">
              <Send className="w-4 h-4" /> {state === 'sending' ? 'Sending…' : 'Send ticket'}
            </button>
            {!user && cat.guest && (
              <p className="mt-2.5 text-[12.5px] text-[#5B7288] dark:text-[#9FB8CF]">
                No login needed for this category — reply will come to your email.
              </p>
            )}
            {!user && !cat.guest && (
              <p className="mt-2.5 text-[12.5px] text-[#5B7288] dark:text-[#9FB8CF]">
                Please log in to send this ticket, so we can check your account.
              </p>
            )}
          </form>
        </div>
      )}

      {/* My tickets */}
      {user && (
        <div id="my-tickets" className="mt-10">
          <h2 className="text-lg font-extrabold text-[#102A43] dark:text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[#C24E0A] dark:text-[#FFB27A]" /> My Tickets
          </h2>
          {myTickets.length === 0 ? (
            <p className="mt-3 text-sm text-[#5B7288] dark:text-[#9FB8CF]">No tickets yet. When you send one, it will appear here with its status.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {myTickets.map((t) => (
                <div key={t.id} className="rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-extrabold text-[#C24E0A] dark:text-[#FFB27A]">{ticketNoOf(t)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      t.status === 'answered' ? 'bg-[#EFF8F2] text-[#14532D] dark:bg-[#0C231A] dark:text-[#A7E8C3]'
                        : t.status === 'closed' ? 'bg-[#EDF2F7] text-[#5B7288] dark:bg-[#1B2A40] dark:text-[#9FB8CF]'
                          : 'bg-[#FFF1E6] text-[#9A3F06] dark:bg-[#3A2410] dark:text-[#FFB27A]'}`}>
                      {t.status === 'answered' ? 'Replied' : t.status === 'closed' ? 'Closed' : 'Open'}
                    </span>
                    <span className="text-[11.5px] text-[#5B6570] dark:text-[#94A3B8]">{fmtDate(t.created_at)}</span>
                  </div>
                  <p className="mt-2 font-bold text-sm text-[#102A43] dark:text-white">{t.subject}</p>
                  <p className="mt-1 text-sm whitespace-pre-wrap text-[#3D5A74] dark:text-[#C9DCEC]">{t.message}</p>
                  {/* Status timeline — Option 2 */}
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] font-extrabold">
                    {['Received', 'In Progress', 'Resolved'].map((step, i) => {
                      const done = t.status === 'closed' ? true : t.status === 'answered' ? i <= 1 : i === 0;
                      return (
                        <React.Fragment key={step}>
                          {i > 0 && <span className={`h-0.5 flex-1 rounded ${done ? 'bg-[#1B7A43]' : 'bg-[#DFE9F2] dark:bg-[#22344C]'}`} />}
                          <span className={done ? 'text-[#1B7A43] dark:text-[#4ADE80]' : 'text-[#5B6570] dark:text-[#94A3B8]'}>{step}</span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                  {(t.screenshot_url || t.meta?.screenshot_url) && String(t.screenshot_url || t.meta.screenshot_url).startsWith('data:') && (
                    <img src={t.screenshot_url || t.meta.screenshot_url} alt="Ticket screenshot" className="mt-3 max-w-[220px] rounded-2xl border border-[#DFE9F2]" />
                  )}
                  {/* Chat thread */}
                  {(threadMsgs[t.id] || []).length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {(threadMsgs[t.id] || []).map((m) => (
                        <div key={m.id} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${m.sender === 'admin' ? 'bg-[#F5F8FC] dark:bg-[#132238]' : 'ml-auto bg-[#FFF1E6] dark:bg-[#3A2410]'}`}>
                          <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#5B6570] dark:text-[#94A3B8]">{m.sender === 'admin' ? 'RailwayPrep Support' : 'You'} · {fmtDate(m.created_at)}</p>
                          <p className="mt-0.5 text-sm whitespace-pre-wrap text-[#102A43] dark:text-[#E8F1FA]">{m.body}</p>
                        </div>
                      ))}
                    </div>
                  ) : t.admin_reply && (
                    <div className="mt-3 rounded-2xl bg-[#F5F8FC] dark:bg-[#132238] px-4 py-3">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#33506E] dark:text-[#9FB8CF]">RailwayPrep Support</p>
                      <p className="mt-1 text-sm whitespace-pre-wrap text-[#102A43] dark:text-[#E8F1FA]">{t.admin_reply}</p>
                    </div>
                  )}
                  {/* Satisfaction rating after reply/resolve */}
                  {(t.status === 'answered' || t.status === 'closed') && (
                    satDone[t.id] || t.satisfaction_rating ? (
                      <p className="mt-3 text-[13px] font-bold text-[#14532D] dark:text-[#A7E8C3]">You rated this support {satDone[t.id] || t.satisfaction_rating}/5. Thank you.</p>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-bold text-[#33506E] dark:text-[#C9DCEC]">Was this helpful?</span>
                        {[1,2,3,4,5].map((n) => (
                          <button key={n} type="button" aria-label={`${n} star`} onClick={() => setSatRating((p) => ({ ...p, [t.id]: n }))} className="cursor-pointer">
                            <Star className={`w-6 h-6 ${n <= (satRating[t.id] || 0) ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#C9DCEC] dark:text-[#33506E]'}`} />
                          </button>
                        ))}
                        <button type="button" disabled={!satRating[t.id]} onClick={() => submitSatisfaction(t)}
                          className="rounded-lg bg-[#C24E0A] disabled:opacity-40 text-white text-[12.5px] font-extrabold px-3 py-1.5 cursor-pointer">Submit rating</button>
                      </div>
                    )
                  )}
                  {t.status !== 'closed' && (
                    <div className="mt-3 flex gap-2">
                      <input value={replyDraft[t.id] || ''} onChange={(e) => setReplyDraft((p) => ({ ...p, [t.id]: e.target.value }))}
                        placeholder="Reply to this ticket…" className={inputCls} />
                      <button type="button" onClick={() => sendThreadReply(t)}
                        className="shrink-0 rounded-xl bg-[#102A43] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white text-sm font-bold px-4 cursor-pointer">Reply</button>
                    </div>
                  )}
                  {replyNote[t.id] && <p className="mt-2 text-[12.5px] font-semibold text-[#5B7288] dark:text-[#9FB8CF]">{replyNote[t.id]}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Contact strip */}
      <div className="mt-10 rounded-3xl border border-[#DFE9F2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 grid sm:grid-cols-2 gap-4">
        <div>
          <p className="flex items-center gap-2 font-extrabold text-sm text-[#102A43] dark:text-white"><Mail className="w-4 h-4 text-[#C24E0A] dark:text-[#FFB27A]" /> Email us</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-1 block text-sm font-bold text-[#C24E0A] dark:text-[#FFB27A] hover:underline">{SUPPORT_EMAIL}</a>
          <p className="mt-1 text-[12.5px] text-[#5B7288] dark:text-[#9FB8CF]">Mon–Sat, 10 AM–6 PM IST · Reply within 24–48 business hours</p>
        </div>
        <div>
          <p className="flex items-center gap-2 font-extrabold text-sm text-[#102A43] dark:text-white"><MessageCircle className="w-4 h-4 text-[#C24E0A] dark:text-[#FFB27A]" /> Chat on Telegram</p>
          <a href={TELEGRAM_GROUP} target="_blank" rel="noreferrer" className="mt-1 block text-sm font-bold text-[#C24E0A] dark:text-[#FFB27A] hover:underline">@RailwayPrepDiscuss</a>
          <p className="mt-1 text-[12.5px] text-[#5B7288] dark:text-[#9FB8CF]">
            Telegram community is for general doubts only. Never share your Payment ID, password or OTP in a public group.
          </p>
        </div>
      </div>
      <p className="mt-4 text-center text-[12.5px] text-[#5B6570] dark:text-[#94A3B8]">
        Contact &amp; grievance details:{' '}
        <button type="button" onClick={() => onNavigateRoute?.('contact-us')} className="underline font-bold cursor-pointer">Contact Us page</button>
      </p>
    </div>
  );
}
