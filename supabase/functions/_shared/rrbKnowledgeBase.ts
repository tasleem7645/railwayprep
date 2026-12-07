// Compact, verified Official Railway Rulebook & Syllabus Knowledge Chunks
// Used by ai-tutor for deterministic RAG grounding across all providers (Gemini, Sarvam, Groq, etc.)

export interface KnowledgeChunk {
  id: string;
  tags: string[];
  title: string;
  content: string;
}

export const RRB_KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'alp_2026',
    tags: ['alp', 'loco', '01/2026', 'cbt-2', 'part b', 'part-b', 'trade', 'merit', 'vacancy', '11127'],
    title: 'RRB ALP (CEN 01/2026)',
    content:
      'Vacancies: 11,127 posts. Stages: CBT-1 (75 Qs / 60 min, screening 15x, +1 / -0.33), CBT-2 Part A (100 Qs / 90 min, merit) + Part B (75 Qs / 60 min Trade test, mandatory 35% pass for ALL categories), CBAT Psycho (5 batteries, 8x shortlist, min T-score 42 in each, no negative marking). Final Merit = 50% CBT-2 Part A + 50% CBAT (per CEN 01/2026).',
  },
  {
    id: 'medical_a1',
    tags: ['medical', 'eye', 'vision', 'a-1', 'a1', 'a-2', 'a2', 'lasik', '6/6', 'color', 'ishihara', 'annexure', 'चश्मा', 'आंख', 'मेडिकल'],
    title: 'RRB Medical Standards (A-1 / A-2)',
    content:
      'A-1 (ALP): Strict 6/6, 6/6 distant vision WITHOUT glasses (no +2D acceptance in fogging test), Near Sn 0.6/0.6 without glasses, mandatory Colour Vision (Ishihara), Binocular, Field, Night & Mesopic Vision. LASIK / refractive surgery is STRICTLY DISQUALIFIED (Annexure-VI). CEN 01/2026 requires Annexure VIII-A (Eye Specialist) & VIII-B (Physician) self-screening certificates from Govt Hospital/Medical College on CBAT day. A-2 (Station Master/Goods): 6/9, 6/9 without glasses.',
  },
  {
    id: 'dv_obc_ews',
    tags: ['dv', 'document', 'obc', 'ncl', 'ews', 'caste', 'certificate', 'crucial', 'date', 'annexure', 'दस्तावेज', 'जाति'],
    title: 'RRB Document Verification (OBC-NCL / EWS)',
    content:
      'OBC-NCL & EWS certificates MUST be in Central Govt Prescribed Railway Annexure format (not State-only format) issued for the valid Financial Year mentioned in the CEN notice (latest FY preceding closing date or updated FY at DV). Ensure 10th marksheet name, DOB, and father name match Aadhaar/application exactly; keep gazette/affidavit ready for minor spelling gaps.',
  },
  {
    id: 'cbat_psycho',
    tags: ['cbat', 'psycho', 't-score', '42', 'battery', 'memory', 'brick', 'direction', 'concentration', 'similarity', 'साइको'],
    title: 'ALP CBAT Psychometric Rules',
    content:
      '5 Test Batteries: (1) Memory Test, (2) Following Directions (5x5 matrix), (3) Depth Perception / Brick Test, (4) Concentration (Same/Diff digits), (5) Perceptual Speed / Similarity. Must score T-Score >= 42 independently in EACH of the 5 batteries (zero category relaxation). No negative marking — speed + accuracy balance is critical.',
  },
  {
    id: 'normalization_tcs',
    tags: ['normalization', 'normalized', 'percentile', 'tcs', 'shift', 'raw', 'marks', 'cutoff', 'नॉर्मलाइजेशन', 'कटऑफ'],
    title: 'TCS Official Normalization & Cutoff Logic',
    content:
      'Multi-shift RRB CBT exams normalize raw marks (+1 right, -1/3 wrong) using shift mean, standard deviation, and top 0.1% average across shifts (or percentile equipercentile method when specified). Minimum qualifying pass % in CBT-1/Part-A: UR/EWS 40%, OBC(NCL)/SC 30%, ST 25% (final cutoff depends on zone vacancies & competition).',
  },
  {
    id: 'ntpc_groupd_tech_je',
    tags: ['ntpc', 'group d', 'level 1', '09/2025', 'technician', 'je', 'rpf', 'pet', 'pattern', 'syllabus'],
    title: 'NTPC, Group D, Technician, JE & RPF Blueprints',
    content:
      'NTPC CBT-1: 100 Qs / 90 min (GA 40, Maths 30, Reasoning 30); CBT-2: 120 Qs / 90 min (GA 50, Maths 35, Reasoning 35). Group D Level-1 (CEN 09/2025, 22,195 posts): 100 Qs / 90 min (Science 25, Maths 25, Reasoning 30, GA 20) + PET. Technician Gr-III (100 Qs / 90 min: Maths 25, Reasoning 25, Gen Science 40, GA 10). All CBTs use +1 / -1/3 negative marking.',
  },
];

export function retrieveRrbKnowledge(query = '', activeTab = ''): string {
  const hay = `${query} ${activeTab}`.toLowerCase();
  const scored = RRB_KNOWLEDGE_CHUNKS.map((chunk) => {
    const hits = chunk.tags.reduce((acc, tag) => (hay.includes(tag) ? acc + 1 : acc), 0);
    return { chunk, hits };
  })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 2);

  if (scored.length === 0) return '';
  return scored
    .map((s) => `[Official Rule — ${s.chunk.title}]\n${s.chunk.content}`)
    .join('\n\n');
}
