/**
 * RailwayPrep PRO — 4-Archetype Visual Infographic SVG Engine
 * Pure dual-theme (Dark Web UI + Light A4 Print PDF) bilingual vector engine:
 *   1. 'hub_wheel'      -> Central ring + 5-8 radial circular icon/fact nodes
 *   2. 'petal_mindmap'  -> Central concept medallion + color-coded flower/petal cards
 *   3. 'layered_stack'  -> Top-tier anchor -> branching tree -> categorized vertical columns
 *   4. 'spine_timeline' -> Vertical dotted spine + alternating 01..N numbered left/right cards
 */

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pick(val, lang = 'hi') {
  if (val == null) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return String(val[lang] || val.hi || val.en || '');
}

const ACCENT_MAP = {
  dark: {
    bg: '#080E1E',
    surface: '#0F172A',
    surfaceAlt: '#131F38',
    border: '#26344D',
    ink: '#F8FAFC',
    muted: '#CBD5E1',
    spine: '#475569',
    teal: { main: '#14B8A6', bg: '#082F33', text: '#5EEAD4' },
    sky: { main: '#38BDF8', bg: '#0B2942', text: '#7DD3FC' },
    emerald: { main: '#10B981', bg: '#072E22', text: '#6EE7B7' },
    amber: { main: '#F59E0B', bg: '#352208', text: '#FDE68A' },
    violet: { main: '#A855F7', bg: '#2A1449', text: '#E9D5FF' },
    rose: { main: '#FB7185', bg: '#3B1020', text: '#FECDD3' },
    orange: { main: '#FB923C', bg: '#3A1909', text: '#FED7AA' },
    indigo: { main: '#6366F1', bg: '#1A1E4A', text: '#C7D2FE' },
  },
  light: {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceAlt: '#F1F5F9',
    border: '#CBD5E1',
    ink: '#0F172A',
    muted: '#475569',
    spine: '#94A3B8',
    teal: { main: '#0D9488', bg: '#CCFBF1', text: '#0F766E' },
    sky: { main: '#0284C7', bg: '#E0F2FE', text: '#0369A1' },
    emerald: { main: '#059669', bg: '#D1FAE5', text: '#047857' },
    amber: { main: '#D97706', bg: '#FEF3C7', text: '#B45309' },
    violet: { main: '#7C3AED', bg: '#EDE9FE', text: '#6D28D9' },
    rose: { main: '#E11D48', bg: '#FFE4E6', text: '#BE123C' },
    orange: { main: '#EA580C', bg: '#FFEDD5', text: '#C2410C' },
    indigo: { main: '#4F46E5', bg: '#E0E7FF', text: '#4338CA' },
  },
};

const PALETTE_CYCLE = ['teal', 'sky', 'emerald', 'amber', 'violet', 'rose', 'orange', 'indigo'];

function getTone(pal, colorKey, idx = 0) {
  const k = colorKey && pal[colorKey] ? colorKey : PALETTE_CYCLE[idx % PALETTE_CYCLE.length];
  return pal[k];
}

function wrapLines(text, maxChars = 26, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? `${w.slice(0, maxChars - 1)}…` : w;
      if (lines.length >= maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines.slice(0, maxLines);
}

function renderLines(lines, x, startY, lineHeight, attrs = '') {
  return lines
    .map((ln, idx) => `<text x="${x}" y="${startY + idx * lineHeight}" ${attrs}>${esc(ln)}</text>`)
    .join('');
}

// 1. HUB WHEEL (Ref #8 Style: Central Hub + Circular Radial Satellites)
function renderHubWheel(spec, pal, lang) {
  const nodes = (spec.nodes || []).slice(0, 8);
  const count = Math.max(nodes.length, 1);
  const W = 840;
  const H = 560;
  const cx = 420;
  const cy = 305;
  const orbitR = count <= 6 ? 196 : 206;
  const satR = count <= 6 ? 62 : 56;
  const ringR = orbitR;

  const title = pick(spec.title, lang);
  const subtitle = pick(spec.subtitle, lang);
  const centerTitle = pick(spec.center?.title, lang);
  const centerSub = pick(spec.center?.subtitle, lang);
  const centerBadge = pick(spec.center?.badge, lang);

  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;font-family:'Plus Jakarta Sans','Noto Sans Devanagari',system-ui,sans-serif;">
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${pal.bg}" stroke="${pal.border}" stroke-width="1.5"/>
      <text x="${cx}" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="${pal.ink}">${esc(title)}</text>
      ${subtitle ? `<text x="${cx}" y="58" text-anchor="middle" font-size="11.5" font-weight="600" fill="${pal.muted}">${esc(subtitle)}</text>` : ''}

      <!-- Outer Orbit Track -->
      <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="${pal.border}" stroke-width="28" stroke-opacity="0.5"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="${pal.teal.main}" stroke-width="2" stroke-dasharray="6 5" stroke-opacity="0.65"/>

      ${nodes
        .map((node, idx) => {
          const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
          const nx = Math.round(cx + orbitR * Math.cos(angle));
          const ny = Math.round(cy + orbitR * Math.sin(angle));
          const tone = getTone(pal, node.color, idx);
          const nTitle = wrapLines(pick(node.title, lang), 15, 2);
          const nSub = wrapLines(pick(node.sub, lang), 18, 2);
          const badgeTxt = pick(node.badge, lang) || String(idx + 1);

          return `
            <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${tone.main}" stroke-width="2" stroke-opacity="0.45"/>
            <circle cx="${nx}" cy="${ny}" r="${satR}" fill="${pal.surface}" stroke="${tone.main}" stroke-width="2.5"/>
            <circle cx="${nx}" cy="${ny - satR + 12}" r="14" fill="${tone.main}"/>
            <text x="${nx}" y="${ny - satR + 16}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#090E1A">${esc(badgeTxt.slice(0, 4))}</text>
            ${renderLines(nTitle, nx, ny - 10, 14, `text-anchor="middle" font-size="11.2" font-weight="800" fill="${pal.ink}"`)}
            ${renderLines(nSub, nx, ny + (nTitle.length > 1 ? 18 : 10), 12, `text-anchor="middle" font-size="9.6" font-weight="600" fill="${tone.text}"`)}
          `;
        })
        .join('')}

      <!-- Central Hub Medallion -->
      <circle cx="${cx}" cy="${cy}" r="94" fill="${pal.surfaceAlt}" stroke="${pal.teal.main}" stroke-width="3.5"/>
      <circle cx="${cx}" cy="${cy}" r="84" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1"/>
      ${centerBadge ? `
        <rect x="${cx - 46}" y="${cy - 54}" width="92" height="20" rx="10" fill="${pal.teal.bg}" stroke="${pal.teal.main}" stroke-width="1"/>
        <text x="${cx}" y="${cy - 40}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${pal.teal.text}">${esc(centerBadge)}</text>
      ` : ''}
      ${renderLines(wrapLines(centerTitle, 16, 2), cx, cy - 8, 18, `text-anchor="middle" font-size="15" font-weight="900" fill="${pal.ink}"`)}
      ${renderLines(wrapLines(centerSub, 22, 2), cx, cy + 28, 13, `text-anchor="middle" font-size="10.5" font-weight="600" fill="${pal.muted}"`)}
    </svg>
  `;
}

// 2. PETAL MIND-MAP (Ref #9 Style: Flower / Leaf Petals with Outer Colored Medallions)
function renderPetalMindmap(spec, pal, lang) {
  const nodes = (spec.nodes || []).slice(0, 8);
  const count = Math.max(nodes.length, 1);
  const W = 840;
  const H = 560;
  const cx = 420;
  const cy = 305;
  const petalDist = 178;
  const title = pick(spec.title, lang);
  const subtitle = pick(spec.subtitle, lang);
  const centerTitle = pick(spec.center?.title, lang);
  const centerSub = pick(spec.center?.subtitle, lang);

  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;font-family:'Plus Jakarta Sans','Noto Sans Devanagari',system-ui,sans-serif;">
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${pal.bg}" stroke="${pal.border}" stroke-width="1.5"/>
      <text x="${cx}" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="${pal.ink}">${esc(title)}</text>
      ${subtitle ? `<text x="${cx}" y="58" text-anchor="middle" font-size="11.5" font-weight="600" fill="${pal.muted}">${esc(subtitle)}</text>` : ''}

      ${nodes
        .map((node, idx) => {
          const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
          const px = Math.round(cx + petalDist * Math.cos(angle));
          const py = Math.round(cy + petalDist * Math.sin(angle));
          const mx = Math.round(cx + (petalDist + 62) * Math.cos(angle));
          const my = Math.round(cy + (petalDist + 62) * Math.sin(angle));
          const tone = getTone(pal, node.color, idx);
          const nTitle = wrapLines(pick(node.title, lang), 17, 2);
          const nSub = wrapLines(pick(node.sub, lang), 20, 2);
          const badgeTxt = pick(node.badge, lang) || String(idx + 1);

          return `
            <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="${tone.main}" stroke-width="3" stroke-opacity="0.45"/>
            <rect x="${px - 82}" y="${py - 40}" width="164" height="80" rx="22" fill="${tone.bg}" stroke="${tone.main}" stroke-width="2.2"/>
            ${renderLines(nTitle, px, py - 12, 14, `text-anchor="middle" font-size="11.5" font-weight="800" fill="${pal.ink}"`)}
            ${renderLines(nSub, px, py + 14, 12.5, `text-anchor="middle" font-size="10" font-weight="600" fill="${tone.text}"`)}
            <circle cx="${mx}" cy="${my}" r="18" fill="${pal.surface}" stroke="${tone.main}" stroke-width="3"/>
            <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${tone.text}">${esc(badgeTxt.slice(0, 4))}</text>
          `;
        })
        .join('')}

      <circle cx="${cx}" cy="${cy}" r="74" fill="${pal.surfaceAlt}" stroke="${pal.amber.main}" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="65" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1"/>
      ${renderLines(wrapLines(centerTitle, 14, 2), cx, cy - 10, 17, `text-anchor="middle" font-size="14" font-weight="900" fill="${pal.ink}"`)}
      ${renderLines(wrapLines(centerSub, 18, 2), cx, cy + 20, 12.5, `text-anchor="middle" font-size="10" font-weight="700" fill="${pal.amber.text}"`)}
    </svg>
  `;
}

// 3. LAYERED ARCHITECTURE TREE / STACK (Ref #10 Style: Top Tier -> Hub -> Colored Category Columns)
function renderLayeredStack(spec, pal, lang) {
  const topCards = (spec.topCards || []).slice(0, 5);
  const columns = (spec.columns || []).slice(0, 5);
  const maxItems = Math.max(1, ...columns.map((c) => (c.items || []).length));
  const W = 860;
  const topY = 74;
  const hubY = topCards.length ? 168 : 78;
  const colHeaderY = hubY + 56;
  const itemH = 74;
  const itemGap = 10;
  const H = colHeaderY + 46 + maxItems * (itemH + itemGap) + 22;

  const title = pick(spec.title, lang);
  const subtitle = pick(spec.subtitle, lang);
  const hubLabel = pick(spec.hubLabel, lang) || 'ARCHITECTURE';

  const padX = 24;
  const usableW = W - padX * 2;
  const topCount = Math.max(topCards.length, 1);
  const topGap = 10;
  const topCardW = (usableW - topGap * (topCount - 1)) / topCount;

  const colCount = Math.max(columns.length, 1);
  const colGap = 12;
  const colW = (usableW - colGap * (colCount - 1)) / colCount;

  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;font-family:'Plus Jakarta Sans','Noto Sans Devanagari',system-ui,sans-serif;">
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${pal.bg}" stroke="${pal.border}" stroke-width="1.5"/>
      <text x="${W / 2}" y="34" text-anchor="middle" font-size="18.5" font-weight="800" fill="${pal.ink}">${esc(title)}</text>
      ${subtitle ? `<text x="${W / 2}" y="55" text-anchor="middle" font-size="11.5" font-weight="600" fill="${pal.muted}">${esc(subtitle)}</text>` : ''}

      ${topCards
        .map((card, i) => {
          const x = Math.round(padX + i * (topCardW + topGap));
          const tone = getTone(pal, card.color, i);
          const cTitle = wrapLines(pick(card.title, lang), 18, 1);
          const cSub = wrapLines(pick(card.sub, lang), 21, 2);
          return `
            <rect x="${x}" y="${topY}" width="${Math.round(topCardW)}" height="70" rx="12" fill="${tone.bg}" stroke="${tone.main}" stroke-width="1.6"/>
            <text x="${Math.round(x + topCardW / 2)}" y="${topY + 23}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${pal.ink}">${esc(cTitle[0] || '')}</text>
            ${renderLines(cSub, Math.round(x + topCardW / 2), topY + 41, 13, `text-anchor="middle" font-size="9.8" font-weight="600" fill="${tone.text}"`)}
          `;
        })
        .join('')}

      ${topCards.length ? `<line x1="${W / 2}" y1="${topY + 70}" x2="${W / 2}" y2="${hubY}" stroke="${pal.teal.main}" stroke-width="2"/>` : ''}

      <!-- Center Connector Hub -->
      <rect x="${W / 2 - 95}" y="${hubY}" width="190" height="30" rx="15" fill="${pal.surfaceAlt}" stroke="${pal.teal.main}" stroke-width="1.8"/>
      <text x="${W / 2}" y="${hubY + 19}" text-anchor="middle" font-size="11" font-weight="900" fill="${pal.teal.text}">${esc(hubLabel)}</text>

      <!-- Branching Lines to Columns -->
      ${columns
        .map((col, ci) => {
          const cx = Math.round(padX + ci * (colW + colGap) + colW / 2);
          const tone = getTone(pal, col.color, ci);
          const items = col.items || [];
          return `
            <path d="M ${W / 2} ${hubY + 30} L ${W / 2} ${hubY + 42} L ${cx} ${hubY + 42} L ${cx} ${colHeaderY}" fill="none" stroke="${tone.main}" stroke-width="1.8" stroke-opacity="0.75"/>
            <rect x="${Math.round(padX + ci * (colW + colGap))}" y="${colHeaderY}" width="${Math.round(colW)}" height="34" rx="10" fill="${tone.main}"/>
            <text x="${cx}" y="${colHeaderY + 21}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#090E1A">${esc(pick(col.header, lang))}</text>
            ${items
              .map((it, ii) => {
                const ix = Math.round(padX + ci * (colW + colGap));
                const iy = colHeaderY + 44 + ii * (itemH + itemGap);
                const iTitle = wrapLines(pick(it.title, lang), 18, 1);
                const iSub = wrapLines(pick(it.sub, lang), 21, 2);
                const tag = pick(it.badge, lang);
                return `
                  <rect x="${ix}" y="${iy}" width="${Math.round(colW)}" height="${itemH}" rx="12" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1.3"/>
                  <rect x="${ix}" y="${iy}" width="5" height="${itemH}" rx="2.5" fill="${tone.main}"/>
                  <text x="${ix + 14}" y="${iy + 23}" font-size="11.2" font-weight="800" fill="${pal.ink}">${esc(iTitle[0] || '')}</text>
                  ${tag ? `<text x="${ix + Math.round(colW) - 10}" y="${iy + 23}" text-anchor="end" font-size="9" font-weight="800" fill="${tone.text}">${esc(tag)}</text>` : ''}
                  ${renderLines(iSub, ix + 14, iy + 42, 13.5, `font-size="9.8" font-weight="600" fill="${pal.muted}"`)}
                `;
              })
              .join('')}
          `;
        })
        .join('')}
    </svg>
  `;
}

// 4. SPINE TIMELINE / ALTERNATING NUMBERED GRID (Ref #11 Style)
function renderSpineTimeline(spec, pal, lang) {
  const items = (spec.items || []).slice(0, 12);
  const rows = Math.ceil(items.length / 2);
  const W = 860;
  const startY = 82;
  const rowH = 82;
  const rowGap = 14;
  const H = startY + Math.max(rows, 1) * (rowH + rowGap) + 22;
  const cx = W / 2;

  const title = pick(spec.title, lang);
  const subtitle = pick(spec.subtitle, lang);
  const hubBadge = pick(spec.hubBadge, lang) || 'CORE';

  const cardW = 324;
  const leftX = 36;
  const rightX = W - 36 - cardW;
  const hubRow = Math.floor(rows / 2);
  const hubY = startY + hubRow * (rowH + rowGap) + rowH / 2;

  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;font-family:'Plus Jakarta Sans','Noto Sans Devanagari',system-ui,sans-serif;">
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${pal.bg}" stroke="${pal.border}" stroke-width="1.5"/>
      <text x="${cx}" y="34" text-anchor="middle" font-size="18.5" font-weight="800" fill="${pal.ink}">${esc(title)}</text>
      ${subtitle ? `<text x="${cx}" y="55" text-anchor="middle" font-size="11.5" font-weight="600" fill="${pal.muted}">${esc(subtitle)}</text>` : ''}

      <!-- Vertical Dotted Spine -->
      <line x1="${cx}" y1="${startY + 24}" x2="${cx}" y2="${H - 40}" stroke="${pal.spine}" stroke-width="2" stroke-dasharray="4 4"/>

      ${items
        .map((item, idx) => {
          const row = Math.floor(idx / 2);
          const isLeft = idx % 2 === 0;
          const x = isLeft ? leftX : rightX;
          const y = startY + row * (rowH + rowGap);
          const midY = y + rowH / 2;
          const tone = getTone(pal, item.color, idx);
          const numStr = String(idx + 1).padStart(2, '0');
          const iTitle = wrapLines(pick(item.title, lang), 24, 1);
          const iSub = wrapLines(pick(item.sub, lang), 33, 2);

          const iconX = isLeft ? x + cardW - 34 : x + 34;
          const textX = isLeft ? x + 16 : x + 70;
          const connStartX = isLeft ? x + cardW : x;

          return `
            <line x1="${connStartX}" y1="${midY}" x2="${cx}" y2="${midY}" stroke="${tone.main}" stroke-width="1.8" stroke-dasharray="3 3"/>
            <circle cx="${cx}" cy="${midY}" r="5" fill="${tone.main}" stroke="${pal.bg}" stroke-width="1.5"/>
            <rect x="${x}" y="${y}" width="${cardW}" height="${rowH}" rx="16" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1.4"/>
            <rect x="${textX}" y="${y + 12}" width="26" height="17" rx="5" fill="${tone.main}"/>
            <text x="${textX + 13}" y="${y + 24}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#090E1A">${numStr}</text>
            <text x="${textX + 34}" y="${y + 24}" font-size="12" font-weight="800" fill="${pal.ink}">${esc(iTitle[0] || '')}</text>
            ${renderLines(iSub, textX, y + 46, 14, `font-size="10.2" font-weight="600" fill="${pal.muted}"`)}
            <circle cx="${iconX}" cy="${midY}" r="22" fill="${tone.bg}" stroke="${tone.main}" stroke-width="2.2"/>
            <text x="${iconX}" y="${midY + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="${tone.text}">${esc(pick(item.badge, lang) || numStr)}</text>
          `;
        })
        .join('')}

      <!-- Center Spine Emblem -->
      <circle cx="${cx}" cy="${hubY}" r="34" fill="${pal.surfaceAlt}" stroke="${pal.teal.main}" stroke-width="3"/>
      <text x="${cx}" y="${hubY + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${pal.teal.text}">${esc(hubBadge.slice(0, 8))}</text>
    </svg>
  `;
}

export function renderInfographicSvg(spec, { lang = 'hi', theme = 'dark' } = {}) {
  if (!spec || !spec.type) return '';
  const pal = ACCENT_MAP[theme === 'light' ? 'light' : 'dark'];
  if (spec.type === 'hub_wheel') return renderHubWheel(spec, pal, lang);
  if (spec.type === 'petal_mindmap') return renderPetalMindmap(spec, pal, lang);
  if (spec.type === 'layered_stack') return renderLayeredStack(spec, pal, lang);
  if (spec.type === 'spine_timeline') return renderSpineTimeline(spec, pal, lang);
  return '';
}
