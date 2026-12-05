/**
 * Dependency-free ISO/IEC 18004 QR Code Matrix Generator (Versions 1-6, Byte Mode, EC Level L/M)
 * Renders crisp scannable QR codes onto HTML5 Canvas with zero external API calls.
 */

// GF(256) exp/log tables with primitive polynomial 0x11d (285)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecCount) {
  let poly = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(dataBytes, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(dataBytes.length + ecCount);
  res.set(dataBytes, 0);
  for (let i = 0; i < dataBytes.length; i += 1) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(dataBytes.length);
}

// Version specs at EC Level L (single block for v1..v2, 1 block v3..v4, 2 blocks v5..v6)
const QR_VERSIONS_L = [
  { v: 1, size: 21, totalBytes: 26, dataBytes: 19, ecPerBlock: 7, blocks: [19], align: [] },
  { v: 2, size: 25, totalBytes: 44, dataBytes: 34, ecPerBlock: 10, blocks: [34], align: [6, 18] },
  { v: 3, size: 29, totalBytes: 70, dataBytes: 55, ecPerBlock: 15, blocks: [55], align: [6, 22] },
  { v: 4, size: 33, totalBytes: 100, dataBytes: 80, ecPerBlock: 20, blocks: [80], align: [6, 26] },
  { v: 5, size: 37, totalBytes: 134, dataBytes: 108, ecPerBlock: 26, blocks: [108], align: [6, 30] },
  { v: 6, size: 41, totalBytes: 172, dataBytes: 136, ecPerBlock: 18, blocks: [68, 68], align: [6, 34] },
];

function encodeByteCodewords(text, spec) {
  const bytes = Array.from(new TextEncoder().encode(text));
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };

  // Mode indicator: 0100 (Byte mode)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const capBits = spec.dataBytes * 8;
  const term = Math.min(4, capBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < capBits) {
    pushBits(pads[padIdx % 2], 8);
    padIdx += 1;
  }

  const codewords = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < spec.dataBytes; i += 1) {
    let v = 0;
    for (let b = 0; b < 8; b += 1) v = (v << 1) | bits[i * 8 + b];
    codewords[i] = v;
  }
  return codewords;
}

function buildFinalBitStream(codewords, spec) {
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const blkLen of spec.blocks) {
    const slice = codewords.slice(offset, offset + blkLen);
    offset += blkLen;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEc(slice, spec.ecPerBlock));
  }

  const outBytes = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) outBytes.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (const ec of ecBlocks) outBytes.push(ec[i]);
  }

  const bits = [];
  for (const b of outBytes) {
    for (let i = 7; i >= 0; i -= 1) bits.push((b >> i) & 1);
  }
  // Remainder bits (7 zeros for v2..v6, 0 for v1)
  const rem = spec.v >= 2 && spec.v <= 6 ? 7 : 0;
  for (let i = 0; i < rem; i += 1) bits.push(0);
  return bits;
}

function placeFinder(grid, fixed, r0, c0) {
  const size = grid.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const isSeparator = dr === -1 || dr === 7 || dc === -1 || dc === 7;
      const inOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      grid[r][c] = !isSeparator && (inOuter || inInner) ? 1 : 0;
      fixed[r][c] = true;
    }
  }
}

function placeAlignment(grid, fixed, r0, c0) {
  if (fixed[r0][c0]) return;
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
      grid[r][c] = isDark ? 1 : 0;
      fixed[r][c] = true;
    }
  }
}

// 15-bit BCH format string for EC Level L (01) + Mask (0..7)
const FORMAT_STRINGS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

function applyFormat(grid, fixed, maskId) {
  const n = grid.length;
  const fmt = FORMAT_STRINGS_L[maskId];

  // ISO/IEC 18004: bit 14 (MSB) -> (8,0)/(n-1,8) ... bit 0 (LSB) -> (0,8)/(8,n-1)
  const stripA = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const stripB = [
    [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
    [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
  ];

  for (let idx = 0; idx < 15; idx += 1) {
    const bit = (fmt >> (14 - idx)) & 1;
    const [rA, cA] = stripA[idx];
    const [rB, cB] = stripB[idx];
    grid[rA][cA] = bit;
    fixed[rA][cA] = true;
    grid[rB][cB] = bit;
    fixed[rB][cB] = true;
  }
}

function maskBit(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function evaluatePenalty(grid) {
  const n = grid.length;
  let score = 0;
  // Rule 1: 5+ adjacent same-color modules
  for (let r = 0; r < n; r += 1) {
    let runR = 1;
    let runC = 1;
    for (let i = 1; i < n; i += 1) {
      runR = grid[r][i] === grid[r][i - 1] ? runR + 1 : 1;
      if (runR === 5) score += 3;
      else if (runR > 5) score += 1;

      runC = grid[i][r] === grid[i - 1][r] ? runC + 1 : 1;
      if (runC === 5) score += 3;
      else if (runC > 5) score += 1;
    }
  }
  // Rule 2: 2x2 uniform blocks
  for (let r = 0; r < n - 1; r += 1) {
    for (let c = 0; c < n - 1; c += 1) {
      const s = grid[r][c] + grid[r][c + 1] + grid[r + 1][c] + grid[r + 1][c + 1];
      if (s === 0 || s === 4) score += 3;
    }
  }
  return score;
}

export function generateQrMatrix(text) {
  const str = String(text || 'https://railwayprep.com/tools/rrb-answer-key-calculator');
  const byteLen = new TextEncoder().encode(str).length;
  // Total header+count overhead = 2 bytes in Byte mode
  const spec = QR_VERSIONS_L.find((s) => byteLen + 2 <= s.dataBytes) || QR_VERSIONS_L[QR_VERSIONS_L.length - 1];
  const clipped = byteLen + 2 <= spec.dataBytes ? str : str.slice(0, spec.dataBytes - 2);

  const codewords = encodeByteCodewords(clipped, spec);
  const bits = buildFinalBitStream(codewords, spec);

  const n = spec.size;
  const baseGrid = Array.from({ length: n }, () => new Uint8Array(n));
  const fixed = Array.from({ length: n }, () => new Array(n).fill(false));

  placeFinder(baseGrid, fixed, 0, 0);
  placeFinder(baseGrid, fixed, 0, n - 7);
  placeFinder(baseGrid, fixed, n - 7, 0);

  for (const r of spec.align) {
    for (const c of spec.align) {
      placeAlignment(baseGrid, fixed, r, c);
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    if (!fixed[6][i]) {
      baseGrid[6][i] = i % 2 === 0 ? 1 : 0;
      fixed[6][i] = true;
    }
    if (!fixed[i][6]) {
      baseGrid[i][6] = i % 2 === 0 ? 1 : 0;
      fixed[i][6] = true;
    }
  }

  // Mandatory dark module + reserve format strips
  baseGrid[4 * spec.v + 9][8] = 1;
  fixed[4 * spec.v + 9][8] = true;
  applyFormat(baseGrid, fixed, 0);

  // Data bit zigzag placement
  let bitIdx = 0;
  let up = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let i = 0; i < n; i += 1) {
      const r = up ? n - 1 - i : i;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!fixed[r][c]) {
          baseGrid[r][c] = bitIdx < bits.length ? bits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    up = !up;
  }

  // Pick optimal mask pattern (0..7)
  let bestGrid = null;
  let bestScore = Infinity;
  for (let maskId = 0; maskId < 8; maskId += 1) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (fixed[r][c] ? val : maskBit(maskId, r, c) ? val ^ 1 : val))
    );
    applyFormat(candidate, fixed, maskId);
    const sc = evaluatePenalty(candidate);
    if (sc < bestScore) {
      bestScore = sc;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}

export function drawQrCodeOnCanvas(ctx, text, x, y, boxSize = 112, fg = '#0F172A', bg = '#FFFFFF') {
  const matrix = generateQrMatrix(text);
  const n = matrix.length;
  const quiet = 2;
  const modSize = boxSize / (n + quiet * 2);

  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  const r = 14;
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + boxSize - r, y);
  ctx.quadraticCurveTo(x + boxSize, y, x + boxSize, y + r);
  ctx.lineTo(x + boxSize, y + boxSize - r);
  ctx.quadraticCurveTo(x + boxSize, y + boxSize, x + boxSize - r, y + boxSize);
  ctx.lineTo(x + r, y + boxSize);
  ctx.quadraticCurveTo(x, y + boxSize, x, y + boxSize - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = fg;
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      if (matrix[row][col]) {
        const px = Math.floor(x + (col + quiet) * modSize);
        const py = Math.floor(y + (row + quiet) * modSize);
        const pw = Math.ceil((col + quiet + 1) * modSize) - Math.floor((col + quiet) * modSize);
        const ph = Math.ceil((row + quiet + 1) * modSize) - Math.floor((row + quiet) * modSize);
        ctx.fillRect(px, py, pw, ph);
      }
    }
  }
  ctx.restore();
}
