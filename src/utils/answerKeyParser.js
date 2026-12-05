// Client-side parser for RRB Digialm / TCS iON Answer Key Response Sheets (.html or pasted text)

export const SAMPLE_RRB_RESPONSE_HTML = `<!doctype html>
<html>
<body>
<div class="grp-cntnr">
  <div class="main-info-pnl">
    <table><tr><td>Test Name</td><td>RRB ALP CEN 01/2026 CBT-1 Sample Shift</td></tr></table>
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

function buildSectionSummary(items, positivePerCorrect = 1, negativePerWrong = 1 / 3) {
  const sectionMap = new Map();
  let totalQuestions = 0;
  let attempted = 0;
  let unattempted = 0;
  let correct = 0;
  let wrong = 0;
  let unknownKeyCount = 0;

  for (const item of items) {
    const secName = item.section || 'Overall Section';
    if (!sectionMap.has(secName)) {
      sectionMap.set(secName, {
        name: secName,
        total: 0,
        attempted: 0,
        unattempted: 0,
        correct: 0,
        wrong: 0,
        rawScore: 0,
      });
    }
    const sec = sectionMap.get(secName);
    totalQuestions += 1;
    sec.total += 1;

    const chosen = item.chosenOption;
    const right = item.correctOption;

    if (!chosen || chosen === '--') {
      unattempted += 1;
      sec.unattempted += 1;
      continue;
    }

    attempted += 1;
    sec.attempted += 1;

    if (!right) {
      unknownKeyCount += 1;
      continue;
    }

    if (Number(chosen) === Number(right)) {
      correct += 1;
      sec.correct += 1;
    } else {
      wrong += 1;
      sec.wrong += 1;
    }
  }

  for (const sec of sectionMap.values()) {
    sec.rawScore = Number(
      Math.max(0, sec.correct * positivePerCorrect - sec.wrong * negativePerWrong).toFixed(2)
    );
  }

  const positiveMarks = Number((correct * positivePerCorrect).toFixed(2));
  const negativePenalty = Number((wrong * negativePerWrong).toFixed(2));
  const rawScore = Number(Math.max(0, positiveMarks - negativePenalty).toFixed(2));
  const evaluatedAttempted = correct + wrong;
  const accuracy = evaluatedAttempted > 0 ? Number(((correct / evaluatedAttempted) * 100).toFixed(1)) : 0;

  return {
    totalQuestions,
    attempted,
    unattempted,
    correct,
    wrong,
    unknownKeyCount,
    positiveMarks,
    negativePenalty,
    rawScore,
    accuracy,
    sections: Array.from(sectionMap.values()),
  };
}

function splitDigialmQuestionBlocks(html) {
  const tokens = [];
  const markerRe = /<div\b[^>]*class=["'][^"']*(section-lbl|question-pnl)[^"']*["'][^>]*>/gi;
  let match;
  while ((match = markerRe.exec(html)) !== null) {
    tokens.push({
      type: match[1].toLowerCase(),
      index: match.index,
    });
  }
  return tokens;
}

function parseDigialmHtmlString(rawHtml, positivePerCorrect, negativePerWrong) {
  const tokens = splitDigialmQuestionBlocks(rawHtml);
  if (!tokens.length) return null;

  let examTitle = 'RRB CBT Response Sheet';
  const titleMatch = rawHtml.match(/Test\s*Name\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i) ||
    rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch && stripTags(titleMatch[1])) {
    examTitle = stripTags(titleMatch[1]).slice(0, 120);
  }

  const dateMatch = rawHtml.match(/(?:Test|Exam)\s*Date\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
  const timeMatch = rawHtml.match(/(?:Test|Exam|Shift)\s*Time\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
  const shiftDate = dateMatch ? stripTags(dateMatch[1]).slice(0, 40) : '';
  const shiftTime = timeMatch ? stripTags(timeMatch[1]).slice(0, 40) : '';

  let currentSection = 'General / Overall';
  const items = [];

  for (let i = 0; i < tokens.length; i++) {
    const start = tokens[i].index;
    const end = i + 1 < tokens.length ? tokens[i + 1].index : rawHtml.length;
    const slice = rawHtml.slice(start, end);

    if (tokens[i].type === 'section-lbl') {
      const text = stripTags(slice).replace(/^section\s*:\s*/i, '').trim();
      if (text) currentSection = text.slice(0, 80);
      continue;
    }

    // Parse single question-pnl chunk
    const qIdMatch = slice.match(/Question\s*ID\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
    const chosenMatch = slice.match(/Chosen\s*Option\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
    const statusMatch = slice.match(/Status\s*:\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i);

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
    const statusText = statusMatch ? stripTags(statusMatch[1]).toLowerCase() : '';
    if (statusText.includes('not answered') || statusText.includes('not attempted')) {
      chosenOption = null;
    }

    // Find correct option: td with class="rightAns" or img tick inside td
    let correctOption = null;
    const tdRe = /<td([^>]*)>([\s\S]*?)<\/td>/gi;
    let tdMatch;
    while ((tdMatch = tdRe.exec(slice)) !== null) {
      const attrs = tdMatch[1] || '';
      const inner = tdMatch[2] || '';
      const isRightTd =
        /class=["'][^"']*rightAns[^"']*["']/i.test(attrs) ||
        /tick[^"']*\.(png|gif|svg)/i.test(inner);
      if (isRightTd) {
        const idx = extractOptionIndex(stripTags(inner));
        if (idx) {
          correctOption = idx;
          break;
        }
      }
    }

    items.push({
      id: qIdMatch ? stripTags(qIdMatch[1]) : String(items.length + 1),
      section: currentSection,
      chosenOption,
      correctOption,
    });
  }

  if (!items.length) return null;

  const summary = buildSectionSummary(items, positivePerCorrect, negativePerWrong);
  const warnings = [];
  if (summary.unknownKeyCount > 0 && summary.correct === 0 && summary.wrong === 0) {
    warnings.push(
      'Attempted/Unattempted count detected, but right-answer tags (rightAns / tick icon) were missing in this HTML.'
    );
  }

  const shiftKey = buildShiftKey(examTitle, shiftDate, shiftTime);
  const examPreset = inferExamPreset(examTitle);

  return {
    format: 'digialm_html',
    examTitle,
    shiftDate,
    shiftTime,
    shiftKey,
    examPreset,
    ...summary,
    warnings,
  };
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

function parsePlainResponseText(rawText, positivePerCorrect, negativePerWrong) {
  const clean = String(rawText || '').replace(/\r/g, '');
  if (!clean.trim()) return null;

  // Match blocks either separated by Q.<num> or Question ID :
  const blocks = clean
    .split(/(?=(?:^|\n)\s*(?:Q\.\s*\d+\b|Question\s*ID\s*:))/i)
    .filter((b) => /(?:Question\s*ID\s*:|Chosen\s*Option\s*:|Status\s*:)/i.test(b));

  if (!blocks.length) return null;

  const items = blocks.map((blk, i) => {
    const idMatch = blk.match(/Question\s*ID\s*:\s*([A-Za-z0-9_-]+)/i);
    const chosenMatch = blk.match(/Chosen\s*Option\s*:\s*([1-4A-D]|--|-)/i);
    const statusMatch = blk.match(/Status\s*:\s*([^\n]+)/i);
    const rightMatch = blk.match(/(?:Correct\s*(?:Option|Answer)|Right\s*Answer)\s*:\s*([1-4A-D])/i);

    let chosenOption = null;
    if (chosenMatch && chosenMatch[1] !== '--' && chosenMatch[1] !== '-') {
      const ch = chosenMatch[1].toUpperCase();
      chosenOption = ch >= '1' && ch <= '4' ? Number(ch) : { A: 1, B: 2, C: 3, D: 4 }[ch];
    }
    if (statusMatch && /not\s*answered|not\s*attempted/i.test(statusMatch[1])) {
      chosenOption = null;
    }

    let correctOption = null;
    if (rightMatch) {
      const rch = rightMatch[1].toUpperCase();
      correctOption = rch >= '1' && rch <= '4' ? Number(rch) : { A: 1, B: 2, C: 3, D: 4 }[rch];
    }

    return {
      id: idMatch ? idMatch[1] : String(i + 1),
      section: 'Pasted Response Text',
      chosenOption,
      correctOption,
    };
  });

  const summary = buildSectionSummary(items, positivePerCorrect, negativePerWrong);
  const warnings = [];
  if (summary.unknownKeyCount > 0) {
    warnings.push(
      'Plain copied text from Chrome drops Digialm green/red answer tags unless "Correct Option: X" appears. For exact Right/Wrong marks, save/download the RRB Answer Key page as an .html file in Chrome and upload it above!'
    );
  }

  return {
    format: 'text',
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
 * Parse RRB Digialm HTML or pasted response text with configurable negative marking.
 */
export function parseRrbAnswerKey(rawInput, { positivePerCorrect = 1, negativePerWrong = 1 / 3 } = {}) {
  const input = String(rawInput || '').trim();
  if (!input) return null;

  if (/<[a-z][\s\S]*>/i.test(input)) {
    const parsedHtml = parseDigialmHtmlString(input, positivePerCorrect, negativePerWrong);
    if (parsedHtml) return parsedHtml;
  }

  return parsePlainResponseText(input, positivePerCorrect, negativePerWrong);
}
