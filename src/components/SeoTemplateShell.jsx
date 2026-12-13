// Shared Stitch Option A styling for the SEO landing templates
// (ExamInfoPageView, CutoffPageView, PyqPaperPageView, PyqTopicView,
// NtpcPostPageView, RrbZonePageView, NotesCategoryView, StudyPlanView).
// Class strings only — content, schema and internal links live in each view.

// Light #F5F8FC / Dark #0B0E14 page canvas matching Homepage Flagship.
export const SEO_PAGE = 'bg-[#F5F8FC] dark:bg-[#0B0E14] text-[#1C2733] dark:text-[#F8FAFC]';

// Crisp White / Obsidian Card (#FFFFFF / #141822) with #DFE3E8 / #252B3B border.
export const SEO_CARD_SHELL =
  'bg-white dark:bg-[#141822] border rounded-2xl shadow-xs';
export const SEO_CARD = `${SEO_CARD_SHELL} border-[#DFE3E8] dark:border-[#252B3B]`;

// Card wrapper for tables: scrolls sideways on mobile, never cut off.
export const SEO_TABLE_WRAP = `${SEO_CARD} overflow-x-auto`;
