// Client-side parser for RRB Digialm / TCS iON & Eduquity Answer Key Response Sheets (.html, fetched HTML, or pasted text)

export const SAMPLE_RRB_RESPONSE_HTML = `<!doctype html>
<html>
<body>
<div class="grp-cntnr">
  <div class="main-info-pnl">
    <table>
      <tr><td>Roll Number</td><td>144202609001842</td></tr>
      <tr><td>Candidate Name</td><td>SAMPLE ASPIRANT</td></tr>
      <tr><td>Test Center Name</td><td>TCS iON Digital Zone iDZ Patna</td></tr>
      <tr><td>Test Date</td><td>16/03/2026</td></tr>
      <tr><td>Test Time</td><td>9:00 AM - 10:30 AM</td></tr>
      <tr><td>Test Name</td><td>RRB ALP CEN 01/2026 CBT-1 Sample Shift</td></tr>
    </table>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>Mathematics</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.1 Find the LCM of 12, 18 and 24.</td></tr>
        <tr><td class="wrngAns">1. 36</td></tr>
        <tr><td class="rightAns">2. 72</td></tr>
        <tr><td class="wrngAns">3. 48</td></tr>
        <tr><td class="wrngAns">4. 144</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>951001</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>2</td></tr>
      </table>
    </div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.2 If 15% of x = 45, what is x?</td></tr>
        <tr><td class="wrngAns">1. 250</td></tr>
        <tr><td class="rightAns">2. 300</td></tr>
        <tr><td class="wrngAns">3. 350</td></tr>
        <tr><td class="wrngAns">4. 400</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>951002</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>1</td></tr>
      </table>
    </div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.3 A train 150m long passes a pole in 15 sec. Speed in km/h?</td></tr>
        <tr><td class="rightAns">1. 36 km/h</td></tr>
        <tr><td class="wrngAns">2. 45 km/h</td></tr>
        <tr><td class="wrngAns">3. 54 km/h</td></tr>
        <tr><td class="wrngAns">4. 72 km/h</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>951003</td></tr>
        <tr><td>Status :</td><td>Not Answered</td></tr>
        <tr><td>Chosen Option :</td><td>--</td></tr>
      </table>
    </div>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>General Science</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.4 SI unit of electrical resistance is:</td></tr>
        <tr><td class="wrngAns">1. Volt</td></tr>
        <tr><td class="wrngAns">2. Ampere</td></tr>
        <tr><td class="rightAns">3. Ohm</td></tr>
        <tr><td class="wrngAns">4. Watt</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>951004</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>3</td></tr>
      </table>
    </div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.5 Chemical formula of Quicklime is:</td></tr>
        <tr><td class="rightAns">1. CaO</td></tr>
        <tr><td class="wrngAns">2. Ca(OH)2</td></tr>
        <tr><td class="wrngAns">3. CaCO3</td></tr>
        <tr><td class="wrngAns">4. NaOH</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>951005</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>1</td></tr>
      </table>
    </div>
  </div>
</div>
</body>
</html>`;

export const SAMPLE_PARAMEDICAL_RESPONSE_HTML = `<!doctype html>
<html>
<body>
<div class="grp-cntnr">
  <div class="main-info-pnl">
    <table>
      <tr><td>Roll Number</td><td>332441033770418</td></tr>
      <tr><td>Candidate Name</td><td>SAMPLE PARAMEDICAL ASPIRANT</td></tr>
      <tr><td>Test Center Name</td><td>TCS iON Digital Zone iDZ Lucknow</td></tr>
      <tr><td>Test Date</td><td>25/11/2026</td></tr>
      <tr><td>Test Time</td><td>9:00 AM - 10:30 AM</td></tr>
      <tr><td>Test Name</td><td>RRB Paramedical Categories CEN 05/2026 (Nursing Superintendent)</td></tr>
    </table>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>Professional Ability</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.1 Normal resting heart rate range in a healthy adult is:</td></tr>
        <tr><td class="wrngAns">1. 40–55 bpm</td></tr>
        <tr><td class="rightAns">2. 60–100 bpm</td></tr>
        <tr><td class="wrngAns">3. 110–130 bpm</td></tr>
        <tr><td class="wrngAns">4. 135–160 bpm</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401001</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>2</td></tr>
      </table>
    </div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.2 Which immunoglobulin crosses the human placenta to provide passive immunity to the newborn?</td></tr>
        <tr><td class="wrngAns">1. IgA</td></tr>
        <tr><td class="wrngAns">2. IgM</td></tr>
        <tr><td class="rightAns">3. IgG</td></tr>
        <tr><td class="wrngAns">4. IgE</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401002</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>3</td></tr>
      </table>
    </div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.3 Standard autoclave sterilization temperature and pressure for surgical instruments is:</td></tr>
        <tr><td class="rightAns">1. 121 °C at 15 psi for 15–20 min</td></tr>
        <tr><td class="wrngAns">2. 100 °C at 5 psi for 10 min</td></tr>
        <tr><td class="wrngAns">3. 85 °C at 10 psi for 30 min</td></tr>
        <tr><td class="wrngAns">4. 160 °C dry heat for 5 min</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401003</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>2</td></tr>
      </table>
    </div>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>General Science</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.4 Normal physiological pH of human arterial blood lies between:</td></tr>
        <tr><td class="wrngAns">1. 6.80 – 7.00</td></tr>
        <tr><td class="rightAns">2. 7.35 – 7.45</td></tr>
        <tr><td class="wrngAns">3. 7.80 – 8.10</td></tr>
        <tr><td class="wrngAns">4. 6.20 – 6.50</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401004</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>2</td></tr>
      </table>
    </div>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>General Awareness</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.5 National Rural Health Mission (NRHM) was launched in India in which year?</td></tr>
        <tr><td class="rightAns">1. 2005</td></tr>
        <tr><td class="wrngAns">2. 2010</td></tr>
        <tr><td class="wrngAns">3. 2014</td></tr>
        <tr><td class="wrngAns">4. 2001</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401005</td></tr>
        <tr><td>Status :</td><td>Not Answered</td></tr>
        <tr><td>Chosen Option :</td><td>--</td></tr>
      </table>
    </div>
  </div>
  <div class="section-cntnr">
    <div class="section-lbl"><span>Section : </span><span>General Arithmetic, Intelligence &amp; Reasoning</span></div>
    <div class="question-pnl">
      <table class="questionRowTbl">
        <tr><td>Q.6 A hospital pharmacy stocks 240 vials and dispenses 15% on Monday. How many vials remain?</td></tr>
        <tr><td class="wrngAns">1. 196</td></tr>
        <tr><td class="rightAns">2. 204</td></tr>
        <tr><td class="wrngAns">3. 210</td></tr>
        <tr><td class="wrngAns">4. 225</td></tr>
      </table>
      <table class="menu-tbl">
        <tr><td>Question ID :</td><td>3324401006</td></tr>
        <tr><td>Status :</td><td>Answered</td></tr>
        <tr><td>Chosen Option :</td><td>2</td></tr>
      </table>
    </div>
  </div>
</div>
</body>
</html>`;

function decodeBasicEntities(str = '') {
  return String(str)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripTags(html = '') {
  return decodeBasicEntities(String(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveDigialmSrc(rawSrc = '', origin = 'https://cdn.digialm.com') {
  const s = String(rawSrc || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s) || /^data:/i.test(s)) return s;
  if (s.startsWith('//')) return `https:${s}`;
  const cleanOrigin = String(origin || 'https://cdn.digialm.com').replace(/\/+$/, '');
  return s.startsWith('/') ? `${cleanOrigin}${s}` : `${cleanOrigin}/${s}`;
}

function extractNonMarkerImages(htmlFragment = '', origin = 'https://cdn.digialm.com') {
  const urls = [];
  const imgRe = /<img\b([^>]*)>/gi;
  let m;
  while ((m = imgRe.exec(htmlFragment)) !== null) {
    const attrs = m[1] || '';
    if (/class=["'][^"']*\btick\b[^"']*["']/i.test(attrs)) continue;
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    if (!srcMatch?.[1]) continue;
    const raw = srcMatch[1].trim();
    if (/\/(?:tick|cross)[^/]*\.(?:png|gif|jpe?g|svg)$/i.test(raw)) continue;
    const resolved = resolveDigialmSrc(raw, origin);
    if (resolved && !urls.includes(resolved)) urls.push(resolved);
  }
  return urls;
}

function extractOptionIndex(text = '') {
  const cleaned = String(text || '').replace(/^(?:ans(?:wer)?\s+)/i, '').trim();
  const m = cleaned.match(/^(?:option\s*)?([1-4A-D])(?:\s*[.):\-]|\s|$)/i);
  if (!m) return null;
  const tok = m[1].toUpperCase();
  if (tok >= '1' && tok <= '4') return Number(tok);
  return { A: 1, B: 2, C: 3, D: 4 }[tok] || null;
}

export function classifyBilingualQuestionSubject(qText = '', optionTexts = []) {
  const hay = `${String(qText || '')} ${(Array.isArray(optionTexts) ? optionTexts : []).join(' ')}`.toLowerCase();
  if (
    /nursing|pharmac|pharmacology|posology|antidote|autoclave|steriliz|immunoglobulin|placenta|ecg|electrocardiogram|radiograph|x-ray|x ray|dialysis|audiolog|optometr|pathology|hematolog|haematolog|microbiolog|antiseptic|aseptic|triage|intravenous|parenteral|dosage|tablet|capsule|syringe|catheter|vital signs|blood pressure|malaria|vector|sanitation|epidemiolog|hospital|clinical|patient|surgical|obstetric|pediatric|midwifery|anatom|pharma|नर्सिंग|फार्मा|औषधि|रोगी|अस्पताल|रक्तचाप|ईसीजी|डायलिसिस|जीवाणुनाशक|प्रसव/.test(hay)
  ) {
    return 'Professional Ability';
  }
  if (
    /गोल मेज|पंक्ति में|दाय[ेँ]|बाय[ेँ]|कूट|कोड|दर्पण प्रतिबिंब|जल प्रतिबिंब|श्रृंखला|निष्कर्ष|कथन|पासा|वेन आरेख|रक्त संबंध|आकृति|sitting|circular|row|coded|mirror image|water image|syllogism|statement|conclusion|venn diagram|blood relation|dice|alphabetical|missing number|series/.test(hay) ||
    /(?:^|\s)[a-z]{2,5}\s*:\s*[a-z]{2,5}(?:\s|$)/.test(hay)
  ) {
    return 'Reasoning';
  }
  if (
    /न्यूटन|बल|त्वरण|वेग|संवेग|विद्युत|प्रतिरोध|ओम|वोल्ट|एम्पियर|धारा|ऊर्जा|शक्ति|लेंस|अपवर्तन|परावर्तन|परमाणु|अणु|तत्व|आवर्त|अम्ल|क्षार|लवण|रासायनिक|सूत्र|कोशिका|विटामिन|रोग|हार्मोन|ध्वनि|तरंग|प्रकाश|गुरुत्व|द्रव्यमान|घनत्व|चुंबक|newton|force|velocity|acceleration|momentum|electric|resistance|ohm|volt|ampere|current|energy|power|lens|refraction|atom|molecule|element|periodic|acid|base|chemical|formula|cell|vitamin|disease|sound|frequency|wavelength|gravity|density|magnet/.test(hay)
  ) {
    return 'General Science';
  }
  if (
    /प्रतिशत|लाभ|हानि|ब्याज|चक्रवृद्धि|साधारण ब्याज|अनुपात|समानुपात|औसत|कार्य|चाल|दूरी|रेलगाड़ी|लघुत्तम|महत्तम|क्षेत्रफल|आयतन|परिमाप|त्रिज्या|व्यास|कोण|त्रिभुज|चतुर्भुज|बेलन|शंकु|गोला|समीकरण|सरलीकरण|मूल्य|छूट|घनमूल|वर्गमूल|संख्या|गुणा|भाज|percentage|profit|loss|interest|ratio|proportion|average|lcm|hcf|speed|distance|train|triangle|circle|radius|diameter|volume|area|equation|simplify|\bsin\b|\bcos\b|\btan\b|median|mode|discounted|marked price/.test(hay) ||
    /\d+\s*[+\-×÷*/=%]\s*\d+/.test(hay)
  ) {
    return 'Mathematics';
  }
  if (
    /संविधान|अनुच्छेद|राष्ट्रपति|प्रधानमंत्री|मुख्यमंत्री|राज्यपाल|संसद|लोकसभा|नदी|पर्वत|बांध|योजना|पुरस्कार|खेल|क्रिकेट|ओलंपिक|मुद्रा|राजधानी|दिवस|युद्ध|आंदोलन|इतिहास|संस्कृति|भारत रत्न|constitution|article|president|prime minister|governor|parliament|river|mountain|scheme|yojana|award|prize|cricket|olympic|currency|capital|battle|treaty|census|budget|rbi|isro|drdo|2024|2025|2026/.test(hay)
  ) {
    return 'GA / Current Affairs';
  }
  return 'Quant & Reasoning Mix';
}

export function buildShiftKey(examTitle = '', shiftDate = '', shiftTime = '') {
  const combined = [examTitle, shiftDate, shiftTime].filter(Boolean).join(' ').toLowerCase();
  const slug = combined
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  return slug || 'rrb_general_cbt_shift';
}

export function inferExamPreset(title = '') {
  const t = String(title || '').toLowerCase();
  if (
    t.includes('paramedical') ||
    t.includes('05/2026') ||
    t.includes('04/2024') ||
    t.includes('103377') ||
    t.includes('nursing') ||
    t.includes('pharmacist') ||
    t.includes('malaria inspector') ||
    t.includes('lab assistant') ||
    t.includes('laboratory assistant') ||
    t.includes('radiographer') ||
    t.includes('ecg technician') ||
    t.includes('optometrist') ||
    t.includes('dialysis') ||
    t.includes('audiologist')
  ) {
    return 'paramedical-2026';
  }
  if (t.includes('cbt-2') || t.includes('cbt 2') || t.includes('part a')) return 'cbt2';
  if (t.includes('technician') || t.includes('tech')) return 'tech3-2024';
  if (t.includes('group d') || t.includes('level-1') || t.includes('level 1')) return 'groupd-2025';
  if (t.includes('ug') || t.includes('undergraduate') || t.includes('12th') || t.includes('06/2024')) {
    return 'ntpc-ug-2025';
  }
  if (t.includes('ntpc') || t.includes('graduate') || t.includes('05/2024') || t.includes('06/2025')) {
    return 'ntpc-grad-2025';
  }
  if (t.includes('alp')) return 'alp-cbt1';
  return 'ntpc-grad-2025';
}

function buildSectionSummary(items, positivePerCorrect = 1, negativePerWrong = 1 / 3, countBonus = true) {
  const sectionMap = new Map();
  let totalQuestions = 0;
  let attempted = 0;
  let unattempted = 0;
  let correct = 0;
  let wrong = 0;
  let bonus = 0;
  let unknownKeyCount = 0;
  const detailedQuestions = [];

  items.forEach((item, idx) => {
    const secName = item.section || 'Overall Section';
    if (!sectionMap.has(secName)) {
      sectionMap.set(secName, {
        name: secName,
        total: 0,
        attempted: 0,
        unattempted: 0,
        correct: 0,
        wrong: 0,
        bonus: 0,
        accuracy: 0,
        rawScore: 0,
      });
    }
    const sec = sectionMap.get(secName);
    totalQuestions += 1;
    sec.total += 1;

    const chosen = item.chosenOption;
    const right = item.correctOption;
    let status = 'unattempted';

    if (item.isBonus) {
      bonus += 1;
      sec.bonus += 1;
      status = 'bonus';
    } else if (!chosen || chosen === '--') {
      unattempted += 1;
      sec.unattempted += 1;
      status = 'unattempted';
    } else {
      attempted += 1;
      sec.attempted += 1;

      if (!right) {
        unknownKeyCount += 1;
        status = 'unknown';
      } else if (Number(chosen) === Number(right)) {
        correct += 1;
        sec.correct += 1;
        status = 'correct';
      } else {
        wrong += 1;
        sec.wrong += 1;
        status = 'wrong';
      }
    }

    detailedQuestions.push({
      qNo: idx + 1,
      id: item.id,
      section: secName,
      snippet: item.snippet || '',
      fullQuestion: item.fullQuestion || item.snippet || '',
      options: Array.isArray(item.options) ? item.options : [],
      optionImages: Array.isArray(item.optionImages) ? item.optionImages : [],
      optionIds: Array.isArray(item.optionIds) ? item.optionIds : [],
      questionImages: Array.isArray(item.questionImages) ? item.questionImages : [],
      imageUrl: item.imageUrl || (item.questionImages && item.questionImages[0]) || '',
      chosenOption: chosen,
      correctOption: right,
      status,
      rawStatus: item.rawStatus || '',
    });
  });

  const sectionsList = Array.from(sectionMap.values()).map((sec) => {
    const effectiveCorrect = sec.correct + (countBonus ? sec.bonus : 0);
    const raw = Math.max(0, effectiveCorrect * positivePerCorrect - sec.wrong * negativePerWrong);
    const evalAtt = sec.correct + sec.wrong;
    const secMaxMarks = Number((sec.total * positivePerCorrect).toFixed(2));
    const isQualifying =
      totalQuestions >= 140 && /part\s*[-–:]?\s*b|trade|qualif/i.test(sec.name);
    const qualifyingPct =
      secMaxMarks > 0 ? Number(((raw / secMaxMarks) * 100).toFixed(1)) : 0;

    return {
      ...sec,
      maxMarks: secMaxMarks,
      rawScore: Number(raw.toFixed(2)),
      accuracy: evalAtt > 0 ? Number(((sec.correct / evalAtt) * 100).toFixed(1)) : 0,
      isQualifying,
      qualifyingThresholdPct: 35,
      qualifyingPct,
      qualifyingPassed: isQualifying ? qualifyingPct >= 35 : true,
    };
  });

  // Bilingual Auto-Subject Breakdown when Digialm lumps all exam Qs into 1 section (e.g. RRB ALP CBT-1)
  let subjectBreakdown = null;
  if (sectionsList.length === 1 && totalQuestions >= 20) {
    const subjMap = new Map();
    detailedQuestions.forEach((dq) => {
      const bucket = classifyBilingualQuestionSubject(dq.fullQuestion || dq.snippet, dq.options);
      if (!subjMap.has(bucket)) {
        subjMap.set(bucket, { name: bucket, total: 0, correct: 0, wrong: 0, bonus: 0, unattempted: 0, attempted: 0 });
      }
      const s = subjMap.get(bucket);
      s.total += 1;
      if (dq.status === 'correct') { s.correct += 1; s.attempted += 1; }
      else if (dq.status === 'wrong') { s.wrong += 1; s.attempted += 1; }
      else if (dq.status === 'bonus') { s.bonus += 1; }
      else { s.unattempted += 1; }
    });
    subjectBreakdown = Array.from(subjMap.values())
      .map((s) => {
        const eff = s.correct + (countBonus ? s.bonus : 0);
        const raw = Math.max(0, eff * positivePerCorrect - s.wrong * negativePerWrong);
        const ev = s.correct + s.wrong;
        return {
          ...s,
          rawScore: Number(raw.toFixed(2)),
          accuracy: ev > 0 ? Number(((s.correct / ev) * 100).toFixed(1)) : 0,
        };
      })
      .sort((a, b) => b.total - a.total);
  }

  const qualifyingSections = sectionsList.filter((s) => s.isQualifying);
  const meritSections = sectionsList.filter((s) => !s.isQualifying);
  let meritSummary = null;
  if (qualifyingSections.length > 0 && meritSections.length > 0) {
    const meritQuestions = meritSections.reduce((sum, s) => sum + s.total, 0);
    const meritMaxMarks = Number((meritQuestions * positivePerCorrect).toFixed(2));
    const meritRaw = Number(meritSections.reduce((sum, s) => sum + s.rawScore, 0).toFixed(2));
    const meritCorrect = meritSections.reduce((sum, s) => sum + s.correct, 0);
    const meritWrong = meritSections.reduce((sum, s) => sum + s.wrong, 0);
    const meritBonus = meritSections.reduce((sum, s) => sum + s.bonus, 0);
    const meritSkipped = meritSections.reduce((sum, s) => sum + s.unattempted, 0);
    const meritEval = meritCorrect + meritWrong;
    const qSec = qualifyingSections[0];

    meritSummary = {
      meritQuestions,
      maxMarks: meritMaxMarks,
      rawScore: meritRaw,
      correct: meritCorrect,
      wrong: meritWrong,
      bonus: meritBonus,
      unattempted: meritSkipped,
      accuracy: meritEval > 0 ? Number(((meritCorrect / meritEval) * 100).toFixed(1)) : 0,
      qualifyingName: qSec.name,
      qualifyingScore: qSec.rawScore,
      qualifyingMaxMarks: qSec.maxMarks,
      qualifyingPct: qSec.qualifyingPct,
      qualifyingPassed: qSec.qualifyingPassed,
    };
  }

  const effectiveTotalCorrect = correct + (countBonus ? bonus : 0);
  const positiveMarks = Number((effectiveTotalCorrect * positivePerCorrect).toFixed(2));
  const negativePenalty = Number((wrong * negativePerWrong).toFixed(2));
  const rawScore = Number(Math.max(0, positiveMarks - negativePenalty).toFixed(2));
  const maxPossibleMarks = Number((totalQuestions * positivePerCorrect).toFixed(2));
  const evaluatedAttempted = correct + wrong;
  const accuracy = evaluatedAttempted > 0 ? Number(((correct / evaluatedAttempted) * 100).toFixed(1)) : 0;

  const weakestSection =
    subjectBreakdown && subjectBreakdown.length > 0
      ? [...subjectBreakdown].sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong)[0]?.name || ''
      : meritSections.length > 0
      ? [...meritSections].sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong)[0]?.name || ''
      : sectionsList.length > 0
      ? [...sectionsList].sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong)[0]?.name || ''
      : '';

  return {
    totalQuestions,
    maxMarks: maxPossibleMarks,
    attempted,
    unattempted,
    correct,
    wrong,
    bonus,
    unknownKeyCount,
    positiveMarks,
    negativePenalty,
    negativePerWrong: Number(negativePerWrong.toFixed(4)),
    positivePerCorrect,
    rawScore,
    zeroGuessScore: positiveMarks,
    accuracy,
    weakestSection,
    sections: sectionsList,
    subjectBreakdown,
    meritSummary,
    questions: detailedQuestions,
  };
}

function splitDigialmQuestionBlocks(html) {
  const tokens = [];
  const markerRe =
    /<div\b[^>]*class=["'][^"']*(section-lbl|question-pnl|questionBlock|ques-pnl|question_box)[^"']*["'][^>]*>/gi;
  let match;
  while ((match = markerRe.exec(html)) !== null) {
    const rawCls = match[1].toLowerCase();
    tokens.push({
      type: rawCls === 'section-lbl' ? 'section-lbl' : 'question-pnl',
      index: match.index,
    });
  }
  return tokens;
}

function extractMainInfoFields(rawHtml, sourceOrigin = 'https://cdn.digialm.com') {
  const info = {
    rollNumber: '',
    candidateName: '',
    venue: '',
    examTitle: 'RRB CBT Response Sheet',
    shiftDate: '',
    shiftTime: '',
    examBannerUrl: '',
    examOrgTitle: '',
  };

  const panelMatch = rawHtml.match(/<div\b[^>]*class=["'][^"']*main-info-pnl[^"']*["'][^>]*>([\s\S]*?)<\/table>/i);
  const scope = panelMatch ? panelMatch[1] : rawHtml.slice(0, 12000);

  // Extract official Digialm RRB board banner image & title placed right above metadata <table>
  const preTableHtml = scope.split(/<table\b/i)[0] || '';
  const bannerCandidates = extractNonMarkerImages(preTableHtml, sourceOrigin);
  if (bannerCandidates.length > 0) {
    info.examBannerUrl = bannerCandidates[0];
  } else if (panelMatch && panelMatch.index > 0) {
    const prePanelSlice = rawHtml.slice(Math.max(0, panelMatch.index - 800), panelMatch.index);
    const outerImgs = extractNonMarkerImages(prePanelSlice, sourceOrigin);
    if (outerImgs.length > 0) info.examBannerUrl = outerImgs[outerImgs.length - 1];
  }
  const orgText = stripTags(preTableHtml);
  if (orgText && orgText.length > 4) {
    info.examOrgTitle = orgText.slice(0, 160);
  }
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch;
  while ((trMatch = trRe.exec(scope)) !== null) {
    const tdRe = /<td\b[^>]*>([\s\S]*?)<\/td>/gi;
    const cells = [];
    let tdMatch;
    while ((tdMatch = tdRe.exec(trMatch[1])) !== null) {
      cells.push(stripTags(tdMatch[1]));
    }
    if (cells.length < 2) continue;
    const k = cells[0].toLowerCase();
    const v = cells[1].trim();
    if (!v) continue;

    if (k.includes('roll') || k.includes('participant id') || k.includes('registration') || k.includes('अनुक्रमांक')) {
      info.rollNumber = v.slice(0, 40);
    } else if (k.includes('candidate name') || k.includes('participant name') || k.includes('applicant') || k.includes('उम्मीदवार') || k.includes('अभ्यर्थी')) {
      info.candidateName = v.slice(0, 60);
    } else if (k.includes('center') || k.includes('centre') || k.includes('venue') || k.includes('केंद्र')) {
      info.venue = v.slice(0, 80);
    } else if (k.includes('test name') || k.includes('exam name') || k.includes('subject') || k.includes('post name') || k.includes('परीक्षा का नाम')) {
      info.examTitle = v.slice(0, 120);
    } else if (k.includes('test date') || k.includes('exam date') || k.includes('तिथि') || /^\d{2}\/\d{2}\/\d{4}$/.test(v)) {
      info.shiftDate = v.slice(0, 40);
    } else if (k.includes('test time') || k.includes('exam time') || k.includes('shift time') || k.includes('समय')) {
      info.shiftTime = v.slice(0, 40);
    }
  }

  if (info.examTitle === 'RRB CBT Response Sheet') {
    const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleMatch && stripTags(titleMatch[1])) {
      info.examTitle = stripTags(titleMatch[1]).slice(0, 120);
    }
  }
  return info;
}

function parseDigialmHtmlString(rawHtml, positivePerCorrect, negativePerWrong, options = {}) {
  const tokens = splitDigialmQuestionBlocks(rawHtml);
  if (!tokens.length) return null;

  const {
    countMarkedReviewAsAttempted = true,
    countBonus = true,
    sourceOrigin = 'https://cdn.digialm.com',
  } = options;
  const candInfo = extractMainInfoFields(rawHtml, sourceOrigin);

  let currentSection = 'General / Overall';
  const items = [];
  let totalRightTagCount = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const start = tokens[i].index;
    const end = i + 1 < tokens.length ? tokens[i + 1].index : rawHtml.length;
    const slice = rawHtml.slice(start, end);

    if (tokens[i].type === 'section-lbl') {
      const text = stripTags(slice).replace(/^section\s*:\s*/i, '').trim();
      if (text) currentSection = text.slice(0, 80);
      continue;
    }

    const qIdMatch = slice.match(/(?:Question\s*ID|प्रश्न\s*(?:आईडी|संख्या))\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
    const chosenMatch = slice.match(/(?:Chosen\s*Option|दिया\s*गया\s*उत्तर|चुना\s*गया\s*विकल्प)\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
    const statusMatch = slice.match(/(?:Status|स्थिति)\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
    const rawStatus = statusMatch ? stripTags(statusMatch[1]) : '';
    const statusLower = rawStatus.toLowerCase();

    const optionIds = [];
    for (let o = 1; o <= 4; o += 1) {
      const oidRe = new RegExp(`Option\\s*${o}\\s*ID\\s*:\\s*<\\/td>\\s*<td[^>]*>([\\s\\S]*?)<\\/td>`, 'i');
      const om = slice.match(oidRe);
      if (om) optionIds[o - 1] = stripTags(om[1]);
    }

    let chosenOption = null;
    if (chosenMatch) {
      const cText = stripTags(chosenMatch[1]);
      if (cText && cText !== '--' && cText !== '-') {
        const numMatch = cText.match(/[1-4A-D]/i);
        if (numMatch) {
          const ch = numMatch[0].toUpperCase();
          chosenOption = ch >= '1' && ch <= '4' ? Number(ch) : { A: 1, B: 2, C: 3, D: 4 }[ch];
        }
      }
    }

    const isNotAnswered =
      statusLower.includes('not answered') ||
      statusLower.includes('not attempted') ||
      statusLower.includes('अनुत्तरित');
    const isMarkedOnly = statusLower === 'marked for review';
    if (isNotAnswered || (isMarkedOnly && !countMarkedReviewAsAttempted)) {
      chosenOption = null;
    }

    // Extract prompt, ALL non-tick images, AND individual option cells directly (immune to TCS nested <tr><tr>!)
    let snippet = '';
    let fullQuestion = '';
    let questionImages = [];
    const extractedOptions = ['', '', '', ''];
    const optionImages = ['', '', '', ''];
    let correctOption = null;
    let hasRightCell = false;

    const qRowStartMatch = slice.match(/<table\b[^>]*class=["'][^"']*questionRowTbl[^"']*["'][^>]*>/i);
    const menuStartIdx = slice.search(/<table\b[^>]*class=["'][^"']*menu-tbl[^"']*["'][^>]*>/i);
    let scanScope = slice;
    if (qRowStartMatch) {
      const startAt = qRowStartMatch.index + qRowStartMatch[0].length;
      const endAt = menuStartIdx > startAt ? menuStartIdx : slice.length;
      scanScope = slice.slice(startAt, endAt);
    } else if (menuStartIdx > 0) {
      scanScope = slice.slice(0, menuStartIdx);
    }

    const firstOptPos = scanScope.search(/<td\b[^>]*class=["'][^"']*(?:rightAns|wrngAns)[^"']*["']/i);
    const promptZone = firstOptPos > 0 ? scanScope.slice(0, firstOptPos) : scanScope;

    questionImages = extractNonMarkerImages(promptZone, sourceOrigin);

    // Strip nested sub-tables gently to plain row text BEFORE matching outer prompt TDs (prevents losing table captions or duplicating inner cells)
    const cleanPromptHtml = promptZone.replace(
      /<table\b[^>]*>([\s\S]*?)<\/table>/gi,
      (_, innerTbl) => {
        const rows = [...innerTbl.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((rm) =>
          [...rm[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)]
            .map((cm) => stripTags(cm[1]))
            .filter(Boolean)
            .join(' | ')
        );
        return rows.length ? ` [${rows.join(' ; ')}] ` : ' ';
      }
    );
    const promptCells = [...cleanPromptHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)]
      .map((m) => stripTags(m[1]))
      .filter((txt) => txt && !/^(?:Q\.\s*\d+|Ans|Answer)$/i.test(txt));
    fullQuestion = promptCells.join(' ').replace(/\s+/g, ' ').trim();
    if (!fullQuestion) {
      const firstQ = scanScope.match(/Q\.\s*\d+[\s\S]{5,280}/i);
      fullQuestion = stripTags(firstQ ? firstQ[0] : '').slice(0, 280);
    }
    snippet = fullQuestion.slice(0, 165);

    const tdRe = /<td([^>]*)>([\s\S]*?)<\/td>/gi;
    let tdMatch;
    while ((tdMatch = tdRe.exec(scanScope)) !== null) {
      const attrs = tdMatch[1] || '';
      const inner = tdMatch[2] || '';
      const isRightTd =
        /class=["'][^"']*rightAns[^"']*["']/i.test(attrs) ||
        /color:\s*(?:green|#008000|#047857|#16a34a)/i.test(attrs) ||
        /\/tick[^"']*\.(png|gif|svg)/i.test(inner);
      const isWrongTd = /class=["'][^"']*wrngAns[^"']*["']/i.test(attrs);
      if (!isRightTd && !isWrongTd) continue;

      const cellTxt = stripTags(inner);
      const idx = extractOptionIndex(cellTxt);
      const optImgs = extractNonMarkerImages(inner, sourceOrigin);
      if (idx && idx >= 1 && idx <= 4) {
        extractedOptions[idx - 1] = cellTxt.replace(/^(?:option\s*)?[1-4A-D]\s*[.):\-]\s*/i, '').trim();
        if (optImgs[0]) optionImages[idx - 1] = optImgs[0];
      }
      if (isRightTd) {
        hasRightCell = true;
        totalRightTagCount += 1;
        if (idx && !correctOption) {
          correctOption = idx;
        }
      }
    }

    const imageUrl = questionImages[0] || '';

    // Official dropped/bonus questions have discrepancy notice OR missing rightAns
    const isBonus =
      (!hasRightCell && /discrepancy|ignored|dropped|bonus|full marks awarded/i.test(slice)) ||
      (hasRightCell && !correctOption);

    items.push({
      id: qIdMatch ? stripTags(qIdMatch[1]) : String(items.length + 1),
      section: currentSection,
      snippet,
      fullQuestion,
      options: extractedOptions,
      optionImages,
      optionIds,
      questionImages,
      imageUrl,
      chosenOption,
      correctOption,
      isBonus,
      hasRightCell,
      rawStatus,
    });
  }

  // If the exam sheet DOES include rightAns tags across most questions, any isolated question
  // missing rightAns was dropped/ignored by Digialm even if wording differs.
  if (totalRightTagCount > 0) {
    items.forEach((it) => {
      if (!it.hasRightCell && !it.correctOption) {
        it.isBonus = true;
      }
    });
  }

  if (!items.length) return null;

  const summary = buildSectionSummary(items, positivePerCorrect, negativePerWrong, countBonus);
  const warnings = [];
  if (summary.unknownKeyCount > 0 && summary.correct === 0 && summary.wrong === 0 && summary.bonus === 0) {
    warnings.push(
      'Attempted/Unattempted count detected, but right-answer tags (rightAns / tick icon) were missing in this HTML.'
    );
  }

  const shiftKey = buildShiftKey(candInfo.examTitle, candInfo.shiftDate, candInfo.shiftTime);
  const examPreset = inferExamPreset(candInfo.examTitle);

  return {
    format: 'digialm_html',
    ...candInfo,
    shiftKey,
    examPreset,
    ...summary,
    warnings,
  };
}

function parsePlainResponseText(rawText, positivePerCorrect, negativePerWrong, options = {}) {
  const clean = String(rawText || '').replace(/\r/g, '');
  if (!clean.trim()) return null;

  const blocks = clean
    .split(/(?=(?:^|\n)\s*(?:Q\.\s*\d+\b|Question\s*ID\s*:))/i)
    .filter((b) => /(?:Question\s*ID\s*:|Chosen\s*Option\s*:|Status\s*:)/i.test(b));

  if (!blocks.length) return null;

  const { countMarkedReviewAsAttempted = true, countBonus = true } = options;
  const items = blocks.map((blk, i) => {
    const idMatch = blk.match(/Question\s*ID\s*:\s*([A-Za-z0-9_-]+)/i);
    const chosenMatch = blk.match(/Chosen\s*Option\s*:\s*([1-4A-D]|--|-)/i);
    const statusMatch = blk.match(/Status\s*:\s*([^\n]+)/i);
    const rightMatch = blk.match(/(?:Correct\s*(?:Option|Answer)|Right\s*Answer)\s*:\s*([1-4A-D])/i);
    const rawStatus = statusMatch ? statusMatch[1].trim() : '';

    let chosenOption = null;
    if (chosenMatch && chosenMatch[1] !== '--' && chosenMatch[1] !== '-') {
      const ch = chosenMatch[1].toUpperCase();
      chosenOption = ch >= '1' && ch <= '4' ? Number(ch) : { A: 1, B: 2, C: 3, D: 4 }[ch];
    }
    if (statusMatch && (/not\s*answered|not\s*attempted/i.test(rawStatus) || (/^marked for review$/i.test(rawStatus) && !countMarkedReviewAsAttempted))) {
      chosenOption = null;
    }

    let correctOption = null;
    if (rightMatch) {
      const rch = rightMatch[1].toUpperCase();
      correctOption = rch >= '1' && rch <= '4' ? Number(rch) : { A: 1, B: 2, C: 3, D: 4 }[rch];
    }

    const firstLine = blk.split('\n').find((l) => l.trim().length > 8 && !/^(Question ID|Status|Chosen)/i.test(l.trim())) || '';

    return {
      id: idMatch ? idMatch[1] : String(i + 1),
      section: 'Pasted Response Text',
      snippet: firstLine.trim().slice(0, 160),
      chosenOption,
      correctOption,
      isBonus: false,
      rawStatus,
    };
  });

  const summary = buildSectionSummary(items, positivePerCorrect, negativePerWrong, countBonus);
  const warnings = [];
  if (summary.unknownKeyCount > 0) {
    warnings.push(
      'Plain copied text from Chrome drops Digialm green/red answer tags unless "Correct Option: X" appears. For exact Right/Wrong marks, paste your official Digialm URL directly above or upload the saved .html file!'
    );
  }

  return {
    format: 'text',
    rollNumber: '',
    candidateName: '',
    venue: '',
    examTitle: 'Pasted RRB Response Text',
    shiftDate: '',
    shiftTime: '',
    shiftKey: 'rrb_pasted_response_shift',
    examPreset: inferExamPreset(clean.slice(0, 400)),
    ...summary,
    warnings,
  };
}

/**
 * Parse RRB Digialm HTML or pasted response text with configurable negative marking,
 * bonus question credit & marked-for-review rules.
 */
export function parseRrbAnswerKey(
  rawInput,
  {
    positivePerCorrect = 1,
    negativePerWrong = 1 / 3,
    countMarkedReviewAsAttempted = true,
    countBonus = true,
    sourceOrigin = 'https://cdn.digialm.com',
  } = {}
) {
  const input = String(rawInput || '').trim();
  if (!input) return null;

  if (/<[a-z][\s\S]*>/i.test(input)) {
    const parsedHtml = parseDigialmHtmlString(input, positivePerCorrect, negativePerWrong, {
      countMarkedReviewAsAttempted,
      countBonus,
      sourceOrigin,
    });
    if (parsedHtml) return parsedHtml;
  }

  return parsePlainResponseText(input, positivePerCorrect, negativePerWrong, {
    countMarkedReviewAsAttempted,
    countBonus,
  });
}
