/**
 * Dynamic + Curated 4-Archetype Infographic Builder for ALL 26 NCERT & Maths Chapters.
 * Generates crisp bilingual Hub Wheels, Petal Mind-Maps, Layered Trees & Numbered Spines
 * with zero text overflow on mobile Web or A4 Print PDFs.
 */

function localize(val, lang = 'hi') {
  if (val == null) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return String(val[lang] || val.hi || val.en || '');
}

function shortClean(raw = '', maxLen = 36) {
  const txt = String(raw || '')
    .replace(/==|\*\*|`/g, '')
    .replace(/\$[^$]*\$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (txt.length <= maxLen) return txt;
  return `${txt.slice(0, maxLen - 1).trim()}…`;
}

const ARCHETYPE_CYCLE = ['hub_wheel', 'petal_mindmap', 'spine_timeline', 'layered_stack'];
const COLORS = ['teal', 'sky', 'emerald', 'amber', 'violet', 'rose', 'orange', 'indigo'];

export function buildChapterVisualInfographic(chapterData, kind = 'ncert') {
  if (!chapterData) return null;
  if (chapterData.infographicSpec) return chapterData.infographicSpec;

  const chNum = Number(chapterData.chapterNumber || 1);
  const sections = Array.isArray(chapterData.sections) ? chapterData.sections : [];
  const weightage = Array.isArray(chapterData.weightageBars) ? chapterData.weightageBars : [];
  if (sections.length === 0 && weightage.length === 0) return null;

  const titleEn = shortClean(localize(chapterData.title, 'en'), 52);
  const titleHi = shortClean(localize(chapterData.title, 'hi'), 52);
  const archetype = ARCHETYPE_CYCLE[(chNum - 1) % ARCHETYPE_CYCLE.length];

  const sourceNodes = (sections.length >= 4 ? sections : [...sections, ...weightage]).slice(0, 8);

  if (archetype === 'hub_wheel' || archetype === 'petal_mindmap') {
    const nodes = sourceNodes.slice(0, 7).map((item, idx) => {
      const labelObj = item.title || item.label || item.shortLabel;
      const subObj = item.summaryTag || (item.pct ? { en: `${item.pct}% RRB Weightage`, hi: `${item.pct}% परीक्षा भार` } : null);
      return {
        title: {
          en: shortClean(localize(labelObj, 'en'), 24),
          hi: shortClean(localize(labelObj, 'hi'), 24),
        },
        sub: {
          en: shortClean(localize(subObj, 'en') || `Module ${idx + 1}`, 28),
          hi: shortClean(localize(subObj, 'hi') || `भाग ${idx + 1}`, 28),
        },
        badge: item.number ? String(item.number).slice(0, 4) : item.pct ? `${item.pct}%` : `${idx + 1}`,
        color: COLORS[idx % COLORS.length],
      };
    });

    return {
      type: archetype,
      title: {
        en: `${titleEn} — Visual Concept Wheel`,
        hi: `${titleHi} — मुख्य कॉन्सेप्ट चक्र`,
      },
      subtitle: {
        en: kind === 'maths' ? 'High-Speed Smart Board Chapter Overview' : 'Complete NCERT Chapter Flow & Exam Pillars',
        hi: kind === 'maths' ? 'संपूर्ण गणित अध्याय के मुख्य स्तंभ व भार' : 'संपूर्ण NCERT अध्याय का तेज़ विज़ुअल सार',
      },
      center: {
        title: {
          en: kind === 'maths' ? `MATHS CH ${chNum}` : `NCERT CH ${chNum}`,
          hi: kind === 'maths' ? `गणित अध्याय ${chNum}` : `अध्याय ${chNum} सार`,
        },
        subtitle: {
          en: `${sections.length} Core Modules`,
          hi: `${sections.length} मुख्य भाग`,
        },
        badge: `${chapterData.metrics?.pyqsMatched || chapterData.metrics?.pyqsSolved || 24}+ PYQ`,
      },
      nodes,
    };
  }

  if (archetype === 'spine_timeline') {
    const items = sourceNodes.slice(0, 8).map((item, idx) => {
      const labelObj = item.title || item.label || item.shortLabel;
      const subObj = item.summaryTag || (item.pct ? { en: `${item.pct}% Exam Weightage`, hi: `${item.pct}% परीक्षा भार` } : null);
      return {
        title: {
          en: shortClean(localize(labelObj, 'en'), 24),
          hi: shortClean(localize(labelObj, 'hi'), 24),
        },
        sub: {
          en: shortClean(localize(subObj, 'en') || `Step ${idx + 1}`, 36),
          hi: shortClean(localize(subObj, 'hi') || `चरण ${idx + 1}`, 36),
        },
        badge: item.number ? String(item.number).slice(0, 4) : item.pct ? `${item.pct}%` : `S${idx + 1}`,
        color: COLORS[idx % COLORS.length],
      };
    });

    return {
      type: 'spine_timeline',
      title: {
        en: `${titleEn} — Step-by-Step Study Flow`,
        hi: `${titleHi} — क्रमवार विज़ुअल रोडमैप`,
      },
      subtitle: {
        en: 'Master Concepts Sequentially -> Then Crack Inline RRB PYQs',
        hi: 'क्रमशः सभी मुख्य बिंदु पढ़ें और तुरंत PYQ हल करें',
      },
      hubBadge: `CH-${chNum}`,
      items,
    };
  }

  // layered_stack
  const topCards = weightage.slice(0, 4).map((w, idx) => ({
    title: {
      en: shortClean(localize(w.label, 'en'), 20),
      hi: shortClean(localize(w.label, 'hi'), 20),
    },
    sub: {
      en: `${w.pct}% Exam Share`,
      hi: `${w.pct}% परीक्षा भार`,
    },
    color: COLORS[idx % COLORS.length],
  }));

  const chunkedCols = [];
  const colCount = Math.min(4, Math.max(2, Math.ceil(sections.length / 2)));
  for (let c = 0; c < colCount; c += 1) {
    const slice = sections.filter((_, i) => i % colCount === c).slice(0, 3);
    chunkedCols.push({
      header: {
        en: `Track ${c + 1}`,
        hi: `भाग ${c + 1}`,
      },
      color: COLORS[c % COLORS.length],
      items: slice.map((sec, idx) => ({
        title: {
          en: shortClean(localize(sec.title, 'en'), 20),
          hi: shortClean(localize(sec.title, 'hi'), 20),
        },
        sub: {
          en: shortClean(localize(sec.summaryTag, 'en') || `Section ${sec.number || idx + 1}`, 26),
          hi: shortClean(localize(sec.summaryTag, 'hi') || `भाग ${sec.number || idx + 1}`, 26),
        },
        badge: sec.number ? String(sec.number).slice(0, 4) : `${idx + 1}`,
      })),
    });
  }

  return {
    type: 'layered_stack',
    title: {
      en: `${titleEn} — Architecture & Weightage Stack`,
      hi: `${titleHi} — अध्याय संरचना व परीक्षा भार`,
    },
    subtitle: {
      en: 'Top Exam Hotspots Mapped to Chapter Study Modules',
      hi: 'सर्वाधिक पूछे जाने वाले टॉपिक व मॉड्यूल मैपिंग',
    },
    hubLabel: {
      en: `CHAPTER ${chNum} MODULES`,
      hi: `अध्याय ${chNum} मॉड्यूल`,
    },
    topCards,
    columns: chunkedCols,
  };
}
