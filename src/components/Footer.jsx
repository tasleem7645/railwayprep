import React, { useEffect, useState } from 'react';
import { Send, Smartphone } from 'lucide-react';
import { FacebookIcon, YoutubeIcon } from './SocialIcons';
import { getInstalledAppVersion, isAndroidApp } from '../utils/appUpdateCheck';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

// Structured 4-Column Modern SaaS Footer (Shadcn / Linear Zinc-950)
// Preserves 100% of existing SEO internal links, SSC Corner, Telegram channels, and disclaimer.
const COLUMNS = [
  {
    title: 'Railway Exams',
    links: [
      { label: 'RRB NTPC', tab: 'rrb-ntpc', href: '/rrb-ntpc' },
      { label: 'RRB ALP', tab: 'rrb-alp', href: '/rrb-alp' },
      { label: 'RRB Group D', tab: 'rrb-group-d', href: '/rrb-group-d' },
      { label: 'RRB Technician', tab: 'rrb-technician', href: '/rrb-technician' },
      { label: 'RRB JE', tab: 'rrb-je', href: '/rrb-je' },
      { label: 'RPF Constable & SI', tab: 'rrb-rpf', href: '/rrb-rpf' },
      { label: 'All 21 RRB Zones', tab: 'rrb', href: '/rrb' },
    ],
  },
  {
    title: 'SSC Corner',
    links: [
      { label: 'SSC GD Constable', tab: 'ssc-gd', href: '/ssc-gd' },
      { label: 'SSC MTS & Havaldar', tab: 'ssc-mts', href: '/ssc-mts' },
      { label: 'SSC CGL Tier-I & II', tab: 'ssc-cgl-tier-1', href: '/ssc-cgl-tier-1' },
      { label: 'SSC CHSL (Tier-I & II)', tab: 'ssc-chsl', href: '/ssc-chsl' },
      { label: 'Delhi Police Constable', tab: 'ssc-delhi-police-constable', href: '/ssc-delhi-police-constable' },
      { label: 'SSC Selection Post', tab: 'ssc-selection-post', href: '/ssc-selection-post' },
      { label: 'SSC Stenographer', tab: 'ssc-stenographer', href: '/ssc-stenographer' },
      { label: 'SSC JE (Civil/EE/ME)', tab: 'ssc-je', href: '/ssc-je' },
    ],
  },
  {
    title: 'Practice & Tools',
    links: [
      { label: 'Mock Tests', tab: 'mock-tests', href: '/mock-tests', badge: 'FREE', badgeCls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
      { label: 'PYQ Bank Explorer', tab: 'pyq-explorer', href: '/pyq-explorer' },
      { label: 'Live Contests & Ranks', tab: 'live-tests', href: '/live-tests', badge: 'LIVE', badgeCls: 'bg-red-500/20 text-red-300 border border-red-500/30' },
      { label: 'Answer Key Checker', tab: 'tools/rrb-answer-key-calculator', href: '/tools/rrb-answer-key-calculator' },
      { label: 'NCERT Visual Science Labs', tab: 'super-coaching', href: '/notes' },
      { label: 'Free A4 PDFs', tab: 'free-pdfs', href: '/free-pdfs' },
      { label: 'Daily Quiz & CA', tab: 'daily-quiz', href: '/daily-quiz' },
    ],
  },
  {
    title: 'Company & Legal',
    links: [
      { label: 'Pass Pro (₹49 / 18M)', tab: 'pricing', href: '/pricing', badge: '₹49', badgeCls: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' },
      { label: 'Study Guides', tab: 'guides', href: '/guides' },
      { label: 'Latest Railway Updates', tab: 'railway-updates', href: '/railway-updates' },
      { label: 'Latest SSC Updates', tab: 'ssc-updates', href: '/ssc-updates' },
      { label: 'About Us', tab: 'about-us', href: '/about-us' },
      { label: 'Help & Support', tab: 'support', href: '/support' },
      { label: 'Contact Us', tab: 'contact-us', href: '/contact-us' },
      { label: 'Privacy Policy', tab: 'privacy-policy', href: '/privacy-policy' },
      { label: 'Terms of Use', tab: 'terms-and-conditions', href: '/terms-and-conditions' },
    ],
  },
];

const EXTRA_LINKS = [
  { label: 'Disclaimer', tab: 'disclaimer', href: '/disclaimer' },
  { label: 'DMCA & Copyright', tab: 'dmca-policy', href: '/dmca-policy' },
  { label: 'Refund Policy', tab: 'refund-policy', href: '/refund-policy' },
  { label: 'Shipping Policy', tab: 'shipping-policy', href: '/shipping-policy' },
  { label: 'Contribute & Earn Points', tab: 'contribute', href: '/contribute' },
  { label: 'Open Question Bank', tab: 'open-question-bank', href: '/open-question-bank' },
  { label: 'CGL DEST Typing', tab: 'tools/ssc-cgl-dest-typing-test', href: '/tools/ssc-cgl-dest-typing-test' },
  { label: 'CHSL Typing Tool', tab: 'tools/ssc-chsl-typing-test', href: '/tools/ssc-chsl-typing-test' },
  { label: 'Steno Dictation Tool', tab: 'tools/ssc-stenographer-skill-test', href: '/tools/ssc-stenographer-skill-test' },
  { label: 'SSC GD Answer Key', tab: 'tools/ssc-gd-answer-key-calculator', href: '/tools/ssc-gd-answer-key-calculator' },
];

export default function Footer({ onNavigateTab }) {
  const { community } = MONETIZATION_CONFIG;
  const [appVersion, setAppVersion] = useState(() => getInstalledAppVersion());
  useEffect(() => {
    if (!isAndroidApp()) return undefined;
    const read = () => setAppVersion(getInstalledAppVersion());
    read();
    const timers = [2000, 5000].map((d) => setTimeout(read, d));
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleAnchorNav = (e, tab) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      if (onNavigateTab) {
        onNavigateTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="print:hidden bg-[#09090B] border-t border-[#27272A] text-zinc-300 rp-keep-dark">
      <div className="rp-footer-clearance max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 md:pb-10">
        {/* Telegram Community Strip */}
        <div className="mb-9 rounded-2xl bg-[#18181B] border border-[#27272A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
              Official Telegram Communities
            </p>
            <p className="mt-1 text-[14px] font-semibold text-white">
              Daily quizzes, official RRB notices &amp; shift alerts — zero spam.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {community?.telegramChannelUrl && (
              <a
                href={community.telegramChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-[12.5px] font-semibold text-white rp-keep-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                {community.telegramChannelName || '@RailwayPrep_Official'}
              </a>
            )}
            {community?.telegramAlertsChannelUrl && (
              <a
                href={community.telegramAlertsChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[12.5px] font-semibold text-zinc-100 rp-keep-white transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                {community.telegramAlertsChannelName || '@RRB_Alerts_Official'}
              </a>
            )}
          </div>
        </div>

        {/* Brand + 4-Column Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-8">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <a
              href="/"
              onClick={(e) => handleAnchorNav(e, 'home')}
              className="flex items-center gap-2.5 w-fit cursor-pointer"
            >
              <img
                src="/logo.webp"
                alt=""
                aria-hidden="true"
                width="34"
                height="34"
                loading="lazy"
                className="w-[34px] h-[34px] rounded-[9px] object-cover ring-1 ring-white/10"
              />
              <span className="text-[16.5px] font-bold tracking-tight text-white">
                RailwayPrep{' '}
                <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#2563EB] text-white align-middle ml-0.5">
                  PRO
                </span>
              </span>
            </a>
            <p className="mt-3 text-[13px] leading-relaxed text-zinc-400 max-w-[270px]">
              Independent bilingual exam prep platform built around Railway (RRB) CBT precision, with a dedicated SSC Corner, PYQ SRS &amp; NCERT visual labs.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {!isAndroidApp() && (
                <a
                  href="/app"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[12px] font-semibold text-white transition-colors rp-keep-white"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                  Install Web App (PWA)
                </a>
              )}
              {community?.youtubeChannelUrl && (
                <a
                  href={community.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailwayPrep on YouTube"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-red-500/50 text-[12px] font-semibold text-zinc-200 transition-colors rp-keep-white"
                >
                  <YoutubeIcon className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
                  YouTube
                </a>
              )}
              {community?.facebookPageUrl && (
                <a
                  href={community.facebookPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailwayPrep on Facebook"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-blue-500/50 text-[12px] font-semibold text-zinc-200 transition-colors rp-keep-white"
                >
                  <FacebookIcon className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                  Facebook
                </a>
              )}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[13px] font-semibold text-white mb-3">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    <a
                      href={link.href}
                      onClick={(e) => handleAnchorNav(e, link.tab)}
                      className="text-[12.5px] text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${link.badgeCls}`}>
                          {link.badge}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-8 pt-5 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-[12px] text-zinc-400">
            © {new Date().getFullYear()} RailwayPrep PRO. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:ml-auto">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('railwayprep:open-cookie-settings'))}
              className="text-[11.5px] font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            {EXTRA_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorNav(e, link.tab)}
                className="text-[11.5px] text-zinc-400 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          {appVersion && (
            <p className="text-[11.5px] font-semibold text-zinc-400 whitespace-nowrap">
              v{appVersion}
            </p>
          )}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
          RailwayPrep is an independent practice platform and is not affiliated with Indian Railways, any Railway Recruitment Board (RRB) or the Staff Selection Commission (SSC). Always verify notifications, dates and results on official RRB / SSC websites.
        </p>
      </div>
    </footer>
  );
}
