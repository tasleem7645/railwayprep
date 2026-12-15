// Shared Flagship Paper Light + Cool Midnight Dark Mode styling for SEO landing templates
// (ExamInfoPageView, CutoffPageView, PyqPaperPageView, PyqTopicView,
// NtpcPostPageView, RrbZonePageView, NotesCategoryView, StudyPlanView).
// Class strings only — content, schema and internal links live in each view.

// Paper Light #FAF9F6 / Cool Midnight Dark #0B0E14 page canvas matching Flagship UI.
export const SEO_PAGE = 'min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors';

// Crisp White / Obsidian Card (#FFFFFF / #141822) with #DFE3E8 / #252B3B border.
export const SEO_CARD_SHELL =
  'bg-white dark:bg-[#141822] border rounded-2xl shadow-xs';
export const SEO_CARD = `${SEO_CARD_SHELL} border-[#DFE3E8] dark:border-[#252B3B]`;

// Subtle nested surface inside cards.
export const SEO_MUTED =
  'bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#E5E7EB] dark:border-[#2A3244] rounded-xl';

// Charcoal Masthead Hero container (kept dark in both Light & Dark theme).
export const SEO_HERO =
  'rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-6 sm:p-8 text-white shadow-sm';

// Card wrapper for tables: scrolls sideways on mobile, never cut off.
export const SEO_TABLE_WRAP = `${SEO_CARD} overflow-x-auto`;
