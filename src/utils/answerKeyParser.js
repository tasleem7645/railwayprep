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

function extractOptionIndex(text = '') {
  const m = String(text)
    .trim()
    .match(/^(?:option\s*)?([1-4A-D])(?:\s*[.):\-]|\s|$)/i);
  if (!m) return null;
  const tok = m[1].toUpperCase();
  if (tok >= '1' && tok <= '4') return Number(tok);
  const letterMap = { A: 1, B: 2, C: 3, D: 4 };
  return letterMap[tok] || null;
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
      imageUrl: item.imageUrl || '',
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
    meritSections.length > 0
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

function extractMainInfoFields(rawHtml) {
  const info = {
    rollNumber: '',
    candidateName: '',
    venue: '',
    examTitle: 'RRB CBT Response Sheet',
    shiftDate: '',
    shiftTime: '',
  };

  const panelMatch = rawHtml.match(/<div\b[^>]*class=["'][^"']*main-info-pnl[^"']*["'][^>]*>([\s\S]*?)<\/table>/i);
  const scope = panelMatch ? panelMatch[1] : rawHtml.slice(0, 12000);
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

  const { countMarkedReviewAsAttempted = true, countBonus = true } = options;
  const candInfo = extractMainInfoFields(rawHtml);

  let currentSection = 'General / Overall';
  const items = [];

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

    // Extract clean prompt text, all 4 options & optional question diagram inside questionRowTbl
    let snippet = '';
    let fullQuestion = '';
    let imageUrl = '';
    const extractedOptions = [];
    const qRowMatch = slice.match(/<table\b[^>]*class=["'][^"']*questionRowTbl[^"']*["'][^>]*>([\s\S]*?)<\/table>/i);
    if (qRowMatch) {
      const qHtml = qRowMatch[1];
      const imgMatch = qHtml.match(/<img\b[^>]*src=["']([^"']+)["']/i);
      if (imgMatch && imgMatch[1] && !/tick|cross|right|wrong/i.test(imgMatch[1])) {
        imageUrl = imgMatch[1].trim();
      }
      const trs = qHtml.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
      const promptParts = [];
      for (const tr of trs) {
        const cleanRow = stripTags(tr);
        if (!cleanRow) continue;
        const optIdx = extractOptionIndex(cleanRow);
        const isOptClass = /class=["'][^"']*(?:rightAns|wrngAns)[^"']*["']/i.test(tr);
        if (optIdx && (isOptClass || /^[1-4A-D]\s*[.):]/.test(cleanRow))) {
          extractedOptions[optIdx - 1] = cleanRow.replace(/^(?:option\s*)?[1-4A-D]\s*[.):\-]\s*/i, '').trim();
        } else if (!/^(?:Ans|Q\.\s*\d+\s*Ans)$/i.test(cleanRow)) {
          promptParts.push(cleanRow);
        }
      }
      fullQuestion = promptParts.join(' ').trim();
      if (!fullQuestion) {
        const firstQ = qHtml.match(/Q\.\s*\d+[\s\S]{5,280}/i);
        fullQuestion = stripTags(firstQ ? firstQ[0] : qHtml);
      }
      snippet = fullQuestion.slice(0, 165);
    }

    let correctOption = null;
    let hasRightCell = false;
    const tdRe = /<td([^>]*)>([\s\S]*?)<\/td>/gi;
    let tdMatch;
    while ((tdMatch = tdRe.exec(slice)) !== null) {
      const attrs = tdMatch[1] || '';
      const inner = tdMatch[2] || '';
      const isRightTd =
        /class=["'][^"']*rightAns[^"']*["']/i.test(attrs) ||
        /color:\s*(?:green|#008000|#047857|#16a34a)/i.test(attrs) ||
        /tick[^"']*\.(png|gif|svg)/i.test(inner);
      if (isRightTd) {
        hasRightCell = true;
        const idx = extractOptionIndex(stripTags(inner));
        if (idx) {
          correctOption = idx;
          break;
        }
      }
    }

    // Official dropped/bonus questions have zero rightAns or explicit "drop / bonus / ignored" notice
    const isBonus =
      (!hasRightCell && /discrepancy|ignored|dropped|bonus|full marks awarded/i.test(slice)) ||
      (hasRightCell && !correctOption);

    items.push({
      id: qIdMatch ? stripTags(qIdMatch[1]) : String(items.length + 1),
      section: currentSection,
      snippet,
      fullQuestion,
      options: extractedOptions,
      imageUrl,
      chosenOption,
      correctOption,
      isBonus,
      rawStatus,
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
  } = {}
) {
  const input = String(rawInput || '').trim();
  if (!input) return null;

  if (/<[a-z][\s\S]*>/i.test(input)) {
    const parsedHtml = parseDigialmHtmlString(input, positivePerCorrect, negativePerWrong, {
      countMarkedReviewAsAttempted,
      countBonus,
    });
    if (parsedHtml) return parsedHtml;
  }

  return parsePlainResponseText(input, positivePerCorrect, negativePerWrong, {
    countMarkedReviewAsAttempted,
    countBonus,
  });
}
