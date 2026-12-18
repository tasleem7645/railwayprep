import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  Truck,
  Info,
  AlertTriangle,
  Mail,
  Send,
  Clock,
  ArrowLeft,
  Crown,
  ExternalLink,
  Building2,
  MapPin,
  Phone,
} from 'lucide-react';
import { getLegalPolicySections, getPublicBusinessMeta } from '../data/legalPoliciesContent';
import { Chip } from './VisualBits';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

const NAV_ITEMS = [
  { key: 'about', href: '/about-us', label: 'About Us', icon: Info },
  { key: 'privacy', href: '/privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
  { key: 'terms', href: '/terms-and-conditions', label: 'Terms & Conditions', icon: FileText },
  { key: 'refund', href: '/refund-policy', label: 'Refund & Cancellation', icon: CheckCircle2 },
  { key: 'shipping', href: '/shipping-policy', label: 'Digital Delivery', icon: Truck },
  { key: 'contact', href: '/contact-us', label: 'Contact & Grievance', icon: Mail },
  { key: 'disclaimer', href: '/disclaimer', label: 'Disclaimer', icon: AlertTriangle },
  { key: 'dmca', href: '/dmca-policy', label: 'DMCA & Copyright', icon: ShieldCheck },
];

export default function LegalCompliancePage({
  activeKey = 'privacy',
  onNavigateRoute,
  onOpenPassPro,
}) {
  const policies = getLegalPolicySections();
  const meta = getPublicBusinessMeta();
  const policy = policies[activeKey] || policies.privacy;

  const [ticketTopic, setTicketTopic] = useState('Pass Pro Activation / Payment Query');
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketRef, setTicketRef] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');

  const handleLinkClick = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(routeKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactMailto = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[RailwayPrep Support] ${ticketTopic}`);
    const body = encodeURIComponent(
      `Registered Email: ${ticketEmail || '-'}\nPayment / Order ID (if any): ${ticketRef || '-'}\n\nMessage:\n${ticketMsg || ''}`
    );
    window.location.href = `mailto:${meta.supportEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        {/* Top Breadcrumb & Plans Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, 'home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </a>

          <a
            href="/pricing"
            onClick={(e) => handleLinkClick(e, 'pricing')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C] text-xs font-bold hover:border-[#EA580C] transition-colors"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>View Plans &amp; 18M Offer (₹{meta.passProPrice})</span>
          </a>
        </div>

        {/* Policy Navigation Tabs */}
        <nav
          aria-label="Compliance and Policy Pages"
          className={`${SEO_CARD} flex flex-wrap items-center gap-2 p-2.5`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = policy.key === item.key;
            const targetRoute = item.href.replace(/^\//, '');
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, targetRoute)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#EA580C] text-white rp-keep-white shadow-xs'
                    : 'bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Option 5 Charcoal Policy Masthead Hero */}
        <header className={SEO_HERO}>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FDBA74] text-[11px] font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{meta.brandName} Trust &amp; Compliance Center</span>
          </div>
          <h1 className="font-display text-[26px] sm:text-[36px] font-black text-white tracking-tight leading-tight">
            {policy.title}
          </h1>
          <p className="mt-2 text-[14px] sm:text-[15.5px] text-slate-300 max-w-3xl">{policy.subtitle}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 font-semibold">
              <FileText className="w-3.5 h-3.5 text-[#FDBA74]" /> {policy.sections.length} sections
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[#86EFAC] font-semibold">
              <Clock className="w-3.5 h-3.5" /> Support SLA: {meta.responseSla}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 font-mono">
              <Mail className="w-3.5 h-3.5 text-[#7DD3FC]" /> {meta.supportEmail}
            </span>
          </div>
        </header>

        {/* Main Policy Document Card */}
        <article className={`${SEO_CARD} p-6 sm:p-9 space-y-6`}>
          {policy.alertBanner && (
            <div className="p-4 rounded-2xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60 border-l-4 border-l-[#EA580C] text-[#7C2D12] dark:text-[#FDBA74] space-y-1.5">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{policy.alertBanner.title}</span>
              </div>
              <p className="text-[13.5px] leading-relaxed">
                {policy.alertBanner.body}
              </p>
            </div>
          )}

          {policy.sections.length > 1 && (
            <nav aria-label="On this page" className="flex flex-wrap gap-1.5 pb-2 border-b border-[#E5E7EB] dark:border-[#252B3B]">
              {policy.sections.map((sec, i) => (
                <a
                  key={sec.heading}
                  href={`#policy-section-${i + 1}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[12px] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]"
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white text-[10px] font-extrabold">{i + 1}</span>
                  {sec.heading.replace(/^\d+[.)]\s*/, '')}
                </a>
              ))}
            </nav>
          )}

          <div className="space-y-6">
            {policy.sections.map((sec, secIndex) => (
              <section key={sec.heading} id={`policy-section-${secIndex + 1}`} className="space-y-2.5 scroll-mt-24 border-l-[3px] border-[#EA580C] pl-4 sm:pl-5">
                <h2 className="flex items-center gap-2.5 text-[16px] sm:text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white text-[12px] font-extrabold shrink-0">{secIndex + 1}</span>
                  {sec.heading}
                </h2>
                <div className="space-y-2.5 text-[14px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Rich Support & Grievance Cards on Contact Page */}
          {policy.key === 'contact' && (
            <div className="pt-5 border-t border-[#E5E7EB] dark:border-[#252B3B] space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`${SEO_MUTED} p-4 space-y-1.5`}>
                  <div className="flex items-center gap-2 text-[#0284C7] dark:text-[#38BDF8] font-bold text-xs">
                    <Mail className="w-4 h-4" />
                    <span>Official Support Email</span>
                  </div>
                  <a
                    href={`mailto:${meta.supportEmail}`}
                    className="block text-sm font-mono font-bold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] break-all"
                  >
                    {meta.supportEmail}
                  </a>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {meta.responseSla}
                  </p>
                </div>

                <div className={`${SEO_MUTED} p-4 space-y-1.5`}>
                  <div className="flex items-center gap-2 text-[#0284C7] dark:text-[#38BDF8] font-bold text-xs">
                    <Send className="w-4 h-4" />
                    <span>Telegram Updates &amp; Help</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {meta.telegramChannelName}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-0.5 text-[11px]">
                    <a
                      href={meta.telegramChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C24E0A] dark:text-[#FB923C] hover:underline font-bold inline-flex items-center gap-1"
                    >
                      Channel <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={meta.telegramGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C24E0A] dark:text-[#FB923C] hover:underline font-bold inline-flex items-center gap-1"
                    >
                      Doubt Group <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className={`${SEO_MUTED} p-4 space-y-1.5`}>
                  <div className="flex items-center gap-2 text-[#EA580C] dark:text-[#FB923C] font-bold text-xs">
                    <Building2 className="w-4 h-4" />
                    <span>Grievance &amp; Operating Hours</span>
                  </div>
                  <div className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">
                    {meta.grievanceOfficerName}
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">{meta.supportHours}</p>
                  {meta.supportPhone && (
                    <p className="text-[11px] text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8]" /> {meta.supportPhone}
                    </p>
                  )}
                  {meta.registeredAddress && (
                    <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />{' '}
                      <span>{meta.registeredAddress}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Direct Support Ticket Composer */}
              <form
                onSubmit={handleContactMailto}
                className={`${SEO_MUTED} p-5 space-y-3`}
              >
                <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
                  Send a Support / Payment Query
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Fill your query details below to launch your email client addressed to{' '}
                  <span className="text-[#C24E0A] dark:text-[#FB923C] font-mono font-bold">{meta.supportEmail}</span>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                      Topic
                    </label>
                    <select
                      value={ticketTopic}
                      onChange={(e) => setTicketTopic(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[13px] text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C]"
                    >
                      <option value="Pass Pro Activation / Payment Query">Pass Pro Activation / Payment</option>
                      <option value="Refund Request">Refund / Duplicate Debit</option>
                      <option value="Account or Data Deletion">Account / Data Deletion</option>
                      <option value="Mock Test / Question Correction">Question Correction</option>
                      <option value="General Feedback">General Inquiry</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                      Registered Account Email
                    </label>
                    <input
                      type="email"
                      required
                      value={ticketEmail}
                      onChange={(e) => setTicketEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[13px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                      Payment / Order ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={ticketRef}
                      onChange={(e) => setTicketRef(e.target.value)}
                      placeholder="pay_... or order_..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[13px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                    Describe Your Issue
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    placeholder="Share details of your query so we can resolve it quickly..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[13px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Compose Support Email</span>
                </button>
              </form>
            </div>
          )}

          {/* Helpful Action Bar */}
          <footer className="pt-5 border-t border-[#E5E7EB] dark:border-[#252B3B] flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
              Questions about our policies? Email{' '}
              <a href={`mailto:${meta.supportEmail}`} className="text-[#C24E0A] dark:text-[#FB923C] hover:underline font-mono font-bold">
                {meta.supportEmail}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/mock-tests"
                onClick={(e) => handleLinkClick(e, 'mock-tests')}
                className="px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] text-xs font-bold"
              >
                Browse Mock Tests
              </a>
              {onOpenPassPro && (
                <button
                  type="button"
                  onClick={onOpenPassPro}
                  className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Crown className="w-3.5 h-3.5 fill-white" />
                  <span>Explore Pass Pro (₹{meta.passProPrice} · 18M)</span>
                </button>
              )}
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
