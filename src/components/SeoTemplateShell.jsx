// Shared Stitch Option A styling for the SEO landing templates
// (ExamInfoPageView, CutoffPageView, PyqPaperPageView, PyqTopicView,
// NtpcPostPageView, RrbZonePageView, NotesCategoryView, StudyPlanView).
// Class strings only — content, schema and internal links live in each view.

// Light blue-grey page canvas.
export const SEO_PAGE = 'bg-[#F5F8FC] text-[#1C2733]';

// White card: 16px radius, soft navy-tinted shadow.
export const SEO_CARD_SHELL =
  'bg-white border rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]';
export const SEO_CARD = `${SEO_CARD_SHELL} border-[#E3EAF2]`;

// Card wrapper for tables: scrolls sideways on mobile, never cut off.
export const SEO_TABLE_WRAP = `${SEO_CARD} overflow-x-auto`;
