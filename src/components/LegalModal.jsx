import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Mail,
  Send,
  CheckCircle2,
  Truck,
  Info,
  ExternalLink,
} from 'lucide-react';
import { getLegalPolicySections, getPublicBusinessMeta } from '../data/legalPoliciesContent';
import { legalTabToRouteKey } from '../utils/seoConfig';

const TAB_LIST = [
  { key: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
  { key: 'terms', label: 'Terms of Service', icon: FileText },
  { key: 'refund', label: 'Refund & Cancellation', icon: CheckCircle2 },
  { key: 'shipping', label: 'Digital Delivery', icon: Truck },
  { key: 'about', label: 'About Us', icon: Info },
  { key: 'disclaimer', label: 'Disclaimer', icon: AlertTriangle },
  { key: 'contact', label: 'Contact & Grievance', icon: Mail },
];

export default function LegalModal({ initialTab = 'privacy', onClose, onNavigateRoute }) {
  const [activeLegalTab, setActiveLegalTab] = useState(initialTab);
  const policies = getLegalPolicySections();
  const meta = getPublicBusinessMeta();
  const activePolicy = policies[activeLegalTab] || policies.privacy;

  const handleOpenDedicatedPage = (e) => {
    const routeKey = legalTabToRouteKey(activePolicy.key);
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onClose();
      onNavigateRoute(routeKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-3xl w-full max-h-[90vh] bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-3xl p-5 sm:p-8 shadow-[0_8px_32px_rgba(16,42,67,0.10)] relative flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E3EAF2]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#EAF2FB] text-[#1D6FB8] border border-[#C9DCEC] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#102A43]">
                Legal Compliance &amp; Policy Center
              </h2>
              <p className="text-[11px] text-[#5B6B7C]">
                {meta.brandName} • Educational Exam Portal
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={activePolicy.slug}
              onClick={handleOpenDedicatedPage}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DCE6F0] dark:border-[#252B3B] text-[11px] font-bold text-[#1D6FB8] hover:border-[#1D6FB8] transition-colors"
            >
              <span>Full Page</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#5B6B7C] hover:text-[#102A43] hover:bg-[#F7F9FB] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 py-3 border-b border-[#E3EAF2] overflow-x-auto no-scrollbar shrink-0">
          {TAB_LIST.map((t) => {
            const Icon = t.icon;
            const isActive = activeLegalTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveLegalTab(t.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#102A43] text-white shadow-[0_2px_10px_rgba(16,42,67,0.18)]'
                    : 'bg-[#F7F9FB] border border-[#E3EAF2] text-[#5B6B7C] hover:text-[#102A43] hover:bg-[#F7F9FB]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto py-5 px-1 space-y-4 text-[13.5px] text-[#33475C] leading-relaxed custom-scrollbar">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#102A43]">{activePolicy.title}</h3>
              <p className="text-[11px] text-[#5B6B7C] mt-0.5">{activePolicy.subtitle}</p>
            </div>

            {activePolicy.alertBanner && (
              <div className="p-3.5 rounded-2xl bg-[#FFF3EC] border border-[#F3C9A8] text-[#8A3D06]">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <AlertTriangle className="w-4 h-4 text-[#C24E0A] shrink-0" />
                  <span>{activePolicy.alertBanner.title}</span>
                </div>
                <p className="text-[12px] text-[#8A3D06] leading-relaxed">
                  {activePolicy.alertBanner.body}
                </p>
              </div>
            )}

            {activePolicy.sections.map((sec) => (
              <div key={sec.heading} className="space-y-1.5">
                <h4 className="text-[13px] font-extrabold text-[#102A43] uppercase tracking-wide">
                  {sec.heading}
                </h4>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            ))}

            {activePolicy.key === 'contact' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] space-y-1">
                  <div className="flex items-center gap-2 text-[#1D6FB8] font-bold">
                    <Mail className="w-4 h-4" />
                    <span>Email Support</span>
                  </div>
                  <div className="text-[#102A43] font-mono text-xs">{meta.supportEmail}</div>
                  <p className="text-[10px] text-[#5B6B7C]">{meta.responseSla}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] space-y-1">
                  <div className="flex items-center gap-2 text-[#1D6FB8] font-bold">
                    <Send className="w-4 h-4" />
                    <span>Telegram Community</span>
                  </div>
                  <div className="text-[#102A43] font-mono text-xs">{meta.telegramChannelName}</div>
                  <a
                    href={meta.telegramChannelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] text-[#1D6FB8] hover:underline font-bold mt-1"
                  >
                    Join Telegram Channel →
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#E3EAF2] flex items-center justify-between gap-3">
          <a
            href={activePolicy.slug}
            onClick={handleOpenDedicatedPage}
            className="text-xs font-bold text-[#1D6FB8] hover:underline flex items-center gap-1"
          >
            <span>Open {activePolicy.slug}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#102A43] hover:bg-[#0D2238] text-white font-bold text-xs cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
