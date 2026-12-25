import React from 'react';
import { getInternalLinkGroups, isHindiRoute } from '../utils/seoConfig';

// Contextual internal-link tiles (SEO Batch 2). Same groups the static
// generator renders into crawlable HTML (getInternalLinkGroups), so
// students, Google and AI assistants all see one link graph. Railway and
// SSC links stay in separate labelled groups.
export default function RelatedLinksSection({ routeKey = 'home', onNavigateTab }) {
  const groups = getInternalLinkGroups(routeKey);
  if (!groups.length) return null;
  const hi = isHindiRoute(routeKey);

  const handleClick = (event, href) => {
    if (!onNavigateTab || href.includes('?')) return;
    const tab = href.replace(/^\//, '') || 'home';
    event.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      aria-label={hi ? 'संबंधित पृष्ठ' : 'Related pages'}
      className="mx-auto w-full max-w-6xl px-4 pb-10 pt-2 sm:px-6"
    >
      <div className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-extrabold text-[#102A43] sm:text-xl">
          {hi ? 'और देखें' : 'Explore more'}
        </h2>
        {groups.map((group) => (
          <div key={group.label} className="mt-4">
            <h3 className="mb-2 text-sm font-bold text-[#102A43]">{group.label}</h3>
            <div className="flex flex-wrap gap-2">
              {group.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleClick(event, link.href)}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-[#C3CCD4] bg-[#F7F9FB] px-3.5 py-1.5 text-[13px] font-semibold text-[#1D6FB8] no-underline transition-colors hover:border-[#1D6FB8] hover:bg-[#EEF5FB]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
