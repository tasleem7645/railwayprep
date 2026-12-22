import React, { useEffect, useState } from 'react';
import { Send, Smartphone } from 'lucide-react';
import { FacebookIcon, YoutubeIcon } from './SocialIcons';
import { getInstalledAppVersion, isAndroidApp } from '../utils/appUpdateCheck';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { getDarkRailBadgeClass } from '../utils/promoBadges';

// Stitch Option A light footer (user-approved reference pic):
// brand column + Railway Exams / SSC Exams / Practice / Company / Support,
// copyright row. Railway and SSC links stay in separate labeled columns.
const COLUMNS = [
  {
    title: 'Railway Exams',
    links: [
      { label: 'RRB NTPC', tab: 'rrb-ntpc', href: '/rrb-ntpc' },
      { label: 'RRB ALP', tab: 'rrb-alp', href: '/rrb-alp' },
      { label: 'RRB Group D', tab: 'rrb-group-d', href: '/rrb-group-d' },
      { label: 'RRB JE', tab: 'rrb-je', href: '/rrb-je' },
      { label: 'RPF Constable & SI', tab: 'rrb-rpf', href: '/rrb-rpf' },
    ],
  },
  {
    title: 'SSC Exams',
    links: [
      { label: 'SSC GD Constable', tab: 'ssc-gd', href: '/ssc-gd' },
      { label: 'SSC MTS & Havaldar', tab: 'ssc-mts', href: '/ssc-mts' },
      { label: 'SSC CGL Tier-I', tab: 'ssc-cgl-tier-1', href: '/ssc-cgl-tier-1' },
      { label: 'SSC CGL Tier-II', tab: 'ssc-cgl-tier-2', href: '/ssc-cgl-tier-2' },
      { label: 'SSC CHSL (Tier-I + Tier-II)', tab: 'ssc-chsl', href: '/ssc-chsl' },
      { label: 'SSC Delhi Police Constable', tab: 'ssc-delhi-police-constable', href: '/ssc-delhi-police-constable' },
      { label: 'SSC Selection Post', tab: 'ssc-selection-post', href: '/ssc-selection-post' },
      { label: 'SSC Stenographer Grade C & D', tab: 'ssc-stenographer', href: '/ssc-stenographer' },
      { label: 'SSC JE (Civil, Electrical & Mechanical)', tab: 'ssc-je', href: '/ssc-je' },
      { label: 'SSC Stenographer Dictation Skill Tool', tab: 'tools/ssc-stenographer-skill-test', href: '/tools/ssc-stenographer-skill-test' },
      { label: 'SSC CGL DEST Typing Practice', tab: 'tools/ssc-cgl-dest-typing-test', href: '/tools/ssc-cgl-dest-typing-test' },
      { label: 'SSC CHSL Typing / Skill Practice', tab: 'tools/ssc-chsl-typing-test', href: '/tools/ssc-chsl-typing-test' },
      { label: 'SSC GD Answer Key Checker', tab: 'tools/ssc-gd-answer-key-calculator', href: '/tools/ssc-gd-answer-key-calculator' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { label: 'Mock Tests', tab: 'mock-tests', href: '/mock-tests', badge: '🎯 FREE' },
      { label: 'Previous Year Papers', tab: 'pyq-explorer', href: '/pyq-explorer' },
      { label: 'Live Contest & Gifts', tab: 'live-tests', href: '/live-tests', badge: '🔥 HOT' },
      { label: 'Daily Quiz', tab: 'daily-quiz', href: '/daily-quiz', badge: '✨ NEW' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', tab: 'about-us', href: '/about-us' },
      { label: 'Pass Pro', tab: 'pricing', href: '/pricing' },
      { label: 'Editorial & Sources', tab: 'disclaimer', href: '/disclaimer' },
      { label: 'Study Guides', tab: 'guides', href: '/guides' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help & Support', tab: 'support', href: '/support' },
      { label: 'Contact Us', tab: 'contact-us', href: '/contact-us' },
      { label: 'Privacy Policy', tab: 'privacy-policy', href: '/privacy-policy' },
      { label: 'Terms of Use', tab: 'terms-and-conditions', href: '/terms-and-conditions' },
    ],
  },
];

const LEGAL_LINKS = [
  { label: 'Disclaimer', tab: 'disclaimer', href: '/disclaimer' },
  { label: 'DMCA & Copyright', tab: 'dmca-policy', href: '/dmca-policy' },
  { label: 'Latest Railway Updates', tab: 'railway-updates', href: '/railway-updates' },
  { label: 'Refund Policy', tab: 'refund-policy', href: '/refund-policy' },
  { label: 'Shipping Policy', tab: 'shipping-policy', href: '/shipping-policy' },
  { label: 'Free PDFs', tab: 'free-pdfs', href: '/free-pdfs' },
  { label: 'Current Affairs', tab: 'current-affairs', href: '/current-affairs' },
  { label: 'Smart Notes', tab: 'super-coaching', href: '/notes' },
  { label: 'All RRB Zones', tab: 'rrb', href: '/rrb' },
  { label: 'Contribute & Earn Points', tab: 'contribute', href: '/contribute' },
  { label: 'Open Question Bank', tab: 'open-question-bank', href: '/open-question-bank' },
  { label: 'Latest SSC Updates', tab: 'ssc-updates', href: '/ssc-updates' },
];

export default function Footer({ onNavigateTab }) {
  const { community } = MONETIZATION_CONFIG;
  // Installed Android app version (support screenshots). The native
  // bridge can appear a moment after load, so re-read briefly.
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
    <footer className="print:hidden bg-[#181B22] border-t border-[#272C39] text-slate-300 rp-keep-dark">
      <div className="rp-footer-clearance max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 md:pb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1fr] gap-8 lg:gap-10">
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
                className="w-[34px] h-[34px] rounded-[9px] object-cover shadow-sm"
              />
              <span className="font-display text-[17px] font-extrabold tracking-tight text-white">
                RailwayPrep PRO
              </span>
            </a>
            <p className="mt-3.5 text-[13px] leading-relaxed text-slate-300 max-w-[290px]">
              Independent exam preparation platform for RRB ALP, NTPC, Group D &amp; Technician aspirants with bilingual mocks, PYQs and rank analytics, plus a separate SSC GD, MTS, CGL, CHSL &amp; Delhi Police Constable section.
            </p>
            {!isAndroidApp() && (
              <a
                href="/app"
                className="mt-4 mr-2 inline-flex items-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#102A43] text-[13px] font-bold text-white border border-white/15 hover:bg-[#1B3A5C] transition-colors rp-keep-white"
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                Download Android App
              </a>
            )}
            <div className="flex flex-wrap gap-2">
              {community?.telegramChannelUrl && (
                <a
                  href={community.telegramChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#229ED9] text-[13px] font-bold text-white hover:bg-[#1B8AC2] transition-colors rp-keep-white"
                >
                  <Send className="w-4 h-4 text-white" aria-hidden="true" />
                  Join Telegram
                </a>
              )}
              {community?.youtubeChannelUrl && (
                <a
                  href={community.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailwayPrep on YouTube"
                  className="mt-4 inline-flex items-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#FF0000] text-[13px] font-bold text-white hover:bg-[#D90000] transition-colors rp-keep-white"
                >
                  <YoutubeIcon className="w-4 h-4 text-white" aria-hidden="true" />
                  YouTube
                </a>
              )}
              {community?.facebookPageUrl && (
                <a
                  href={community.facebookPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailwayPrep on Facebook"
                  className="mt-4 inline-flex items-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#1877F2] text-[13px] font-bold text-white hover:bg-[#1466D6] transition-colors rp-keep-white"
                >
                  <FacebookIcon className="w-4 h-4 text-white" aria-hidden="true" />
                  Facebook
                </a>
              )}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[14px] font-extrabold text-white mb-3.5">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    <a
                      href={link.href}
                      onClick={(e) => handleAnchorNav(e, link.tab)}
                      className="text-[13px] text-slate-300 hover:text-[#FB923C] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-black leading-none ${getDarkRailBadgeClass(link.badge)}`}>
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

        <div className="mt-9 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-[12.5px] text-slate-300">
            © {new Date().getFullYear()} RailwayPrep PRO. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:ml-auto">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('railwayprep:open-cookie-settings'))}
              className="text-[12px] font-semibold text-slate-300 hover:text-[#FB923C] transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            {LEGAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorNav(e, link.tab)}
                className="text-[12px] text-slate-300 hover:text-[#FB923C] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          <p className="text-[12.5px] text-slate-300 whitespace-nowrap">
            Bilingual CBT Platform (EN / HI)
          </p>
          {appVersion && (
            <p className="text-[12.5px] font-semibold text-slate-300 whitespace-nowrap">
              App version {appVersion}
            </p>
          )}
        </div>

        <p className="mt-3 text-[11.5px] leading-relaxed text-slate-400">
          RailwayPrep is an independent practice platform and is not affiliated
          with Indian Railways, any Railway Recruitment Board (RRB) or the Staff
          Selection Commission (SSC). Always verify notifications, dates and
          results on official RRB / SSC websites.
        </p>
      </div>
    </footer>
  );
}
