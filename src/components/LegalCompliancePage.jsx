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

const NAV_ITEMS = [
  { key: 'about', href: '/about-us', label: 'About Us', icon: Info },
  { key: 'privacy', href: '/privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
  { key: 'terms', href: '/terms-and-conditions', label: 'Terms & Conditions', icon: FileText },
  { key: 'refund', href: '/refund-policy', label: 'Refund & Cancellation', icon: CheckCircle2 },
  { key: 'shipping', href: '/shipping-policy', label: 'Digital Delivery', icon: Truck },
  { key: 'contact', href: '/contact-us', label: 'Contact & Grievance', icon: Mail },
  { key: 'disclaimer', href: '/disclaimer', label: 'Disclaimer', icon: AlertTriangle },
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Top Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#33506E] hover:text-[#C24E0A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </a>

        <a
          href="/pricing"
          onClick={(e) => handleLinkClick(e, 'pricing')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF3EC] border border-[#F3C9A8] text-[#C24E0A] text-xs font-bold hover:bg-[#FDEBDD] transition-colors"
        >
          <Crown className="w-3.5 h-3.5" />
          <span>View Plans & Pricing (₹{meta.passProPrice}/Yr)</span>
        </a>
      </div>

      {/* Policy Navigation Tabs (Real Crawlable Anchor Links) */}
      <nav
        aria-label="Compliance and Policy Pages"
        className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]"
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
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-[#102A43] text-white shadow-[0_2px_10px_rgba(16,42,67,0.18)]'
                  : 'bg-[#F7F9FB] border border-[#E3EAF2] text-[#33506E] hover:text-[#102A43] hover:border-[#C9DCEC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Main Policy Document Card */}
      <article className="rounded-3xl bg-white border border-[#E3EAF2] p-6 sm:p-10 shadow-[0_8px_32px_rgba(16,42,67,0.10)] space-y-6">
        <header className="pb-5 border-b border-[#E3EAF2] space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCEBFA] border border-[#C9DCEC] text-[#33506E] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{meta.brandName} Compliance Center</span>
          </div>
          <h1 className="text-[26px] sm:text-[34px] font-extrabold text-[#102A43] tracking-tight leading-tight">
            {policy.title}
          </h1>
          <p className="text-[13.5px] sm:text-[15px] text-[#5B6B7C]">{policy.subtitle}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Chip tone="blue" icon={FileText}>{policy.sections.length} sections</Chip>
            <Chip tone="green" icon={Clock}>Support response: {meta.responseSla}</Chip>
            <Chip tone="orange" icon={Mail}>{meta.supportEmail}</Chip>
          </div>
        </header>

        {policy.alertBanner && (
          <div className="p-4 rounded-2xl bg-[#FFF3EC] border border-[#F3C9A8] text-[#8A3D06] space-y-1.5">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#8A3D06]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{policy.alertBanner.title}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-[#8A3D06]">
              {policy.alertBanner.body}
            </p>
          </div>
        )}

        {policy.sections.length > 1 && (
          <nav aria-label="On this page" className="flex flex-wrap gap-1.5">
            {policy.sections.map((sec, i) => (
              <a
                key={sec.heading}
                href={`#policy-section-${i + 1}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F8FC] border border-[#DFE3E8] text-[12px] font-semibold text-[#102A43] hover:border-[#102A43]"
              >
                <span className="inline-flex items-center justify-center w-4.5 h-4.5 rounded-full bg-[#102A43] text-white text-[10px] font-extrabold">{i + 1}</span>
                {sec.heading.replace(/^\d+[.)]\s*/, '')}
              </a>
            ))}
          </nav>
        )}

        <div className="space-y-6">
          {policy.sections.map((sec, secIndex) => (
            <section key={sec.heading} id={`policy-section-${secIndex + 1}`} className="space-y-2 scroll-mt-24 border-l-[3px] border-[#E3EAF2] pl-4 sm:pl-5">
              <h2 className="flex items-center gap-2.5 text-[15px] sm:text-[17px] font-extrabold text-[#102A43]">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-[9px] bg-[#102A43] text-white text-[12px] font-extrabold shrink-0">{secIndex + 1}</span>
                {sec.heading}
              </h2>
              <div className="space-y-2.5 text-[13.5px] sm:text-[15px] text-[#33475C] leading-relaxed">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Rich Support & Grievance Cards on Contact Page */}
        {policy.key === 'contact' && (
          <div className="pt-4 border-t border-[#E3EAF2] space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D6FB8] font-bold text-xs">
                  <Mail className="w-4 h-4" />
                  <span>Official Support Email</span>
                </div>
                <a
                  href={`mailto:${meta.supportEmail}`}
                  className="block text-sm font-mono font-bold text-[#102A43] hover:text-[#1D6FB8] break-all"
                >
                  {meta.supportEmail}
                </a>
                <p className="text-[11px] text-[#5B6B7C] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {meta.responseSla}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D6FB8] font-bold text-xs">
                  <Send className="w-4 h-4" />
                  <span>Telegram Updates & Help</span>
                </div>
                <div className="text-sm font-mono font-bold text-[#102A43]">
                  {meta.telegramChannelName}
                </div>
                <div className="flex flex-wrap gap-3 pt-0.5 text-[11px]">
                  <a
                    href={meta.telegramChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1D6FB8] hover:underline font-bold inline-flex items-center gap-1"
                  >
                    Channel <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={meta.telegramGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1D6FB8] hover:underline font-bold inline-flex items-center gap-1"
                  >
                    Doubt Group <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] space-y-1.5">
                <div className="flex items-center gap-2 text-[#C24E0A] font-bold text-xs">
                  <Building2 className="w-4 h-4" />
                  <span>Grievance & Operating Hours</span>
                </div>
                <div className="text-xs font-semibold text-[#102A43]">
                  {meta.grievanceOfficerName}
                </div>
                <p className="text-[11px] text-[#5B6B7C]">{meta.supportHours}</p>
                {meta.supportPhone && (
                  <p className="text-[11px] text-[#102A43] flex items-center gap-1 font-mono">
                    <Phone className="w-3 h-3 text-[#1D6FB8]" /> {meta.supportPhone}
                  </p>
                )}
                {meta.registeredAddress && (
                  <p className="text-[11px] text-[#33475C] flex items-start gap-1">
                    <MapPin className="w-3 h-3 text-[#1D6FB8] shrink-0 mt-0.5" />{' '}
                    <span>{meta.registeredAddress}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Direct Support Ticket Composer */}
            <form
              onSubmit={handleContactMailto}
              className="p-5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] space-y-3"
            >
              <h3 className="text-sm font-black text-[#102A43]">
                Send a Support / Payment Query
              </h3>
              <p className="text-xs text-[#5B6B7C]">
                Fill your query details below to launch your email client addressed to{' '}
                <span className="text-[#1D6FB8] font-mono">{meta.supportEmail}</span>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#5B6B7C] mb-1">
                    Topic
                  </label>
                  <select
                    value={ticketTopic}
                    onChange={(e) => setTicketTopic(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE6F0] text-[13px] text-[#102A43] focus:outline-none focus:border-[#1D6FB8] focus:ring-2 focus:ring-[#DCEBFA]"
                  >
                    <option value="Pass Pro Activation / Payment Query">Pass Pro Activation / Payment</option>
                    <option value="Refund Request">Refund / Duplicate Debit</option>
                    <option value="Account or Data Deletion">Account / Data Deletion</option>
                    <option value="Mock Test / Question Correction">Question Correction</option>
                    <option value="General Feedback">General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#5B6B7C] mb-1">
                    Registered Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={ticketEmail}
                    onChange={(e) => setTicketEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE6F0] text-[13px] text-[#102A43] placeholder:text-[#8A97A5] focus:outline-none focus:border-[#1D6FB8] focus:ring-2 focus:ring-[#DCEBFA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#5B6B7C] mb-1">
                    Payment / Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={ticketRef}
                    onChange={(e) => setTicketRef(e.target.value)}
                    placeholder="pay_... or order_..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE6F0] text-[13px] text-[#102A43] placeholder:text-[#8A97A5] focus:outline-none focus:border-[#1D6FB8] focus:ring-2 focus:ring-[#DCEBFA]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B6B7C] mb-1">
                  Describe Your Issue
                </label>
                <textarea
                  rows={3}
                  required
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  placeholder="Share details of your query so we can resolve it quickly..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE6F0] text-[13px] text-[#102A43] placeholder:text-[#8A97A5] focus:outline-none focus:border-[#1D6FB8] focus:ring-2 focus:ring-[#DCEBFA]"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Compose Support Email</span>
              </button>
            </form>
          </div>
        )}

        {/* Helpful Action Bar */}
        <footer className="pt-5 border-t border-[#E3EAF2]/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-[#5B6B7C]">
            Questions about our policies? Email{' '}
            <a href={`mailto:${meta.supportEmail}`} className="text-[#1D6FB8] hover:underline font-mono">
              {meta.supportEmail}
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/mock-tests"
              onClick={(e) => handleLinkClick(e, 'mock-tests')}
              className="px-4 py-2 rounded-xl bg-white hover:bg-[#F7F9FB] border border-[#DCE6F0] text-[#102A43] text-xs font-bold"
            >
              Browse Mock Tests
            </a>
            {onOpenPassPro && (
              <button
                type="button"
                onClick={onOpenPassPro}
                className="px-4 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 fill-white" />
                <span>Explore Pass Pro (₹{meta.passProPrice})</span>
              </button>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
