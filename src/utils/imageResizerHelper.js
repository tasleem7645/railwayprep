// Pure helpers & presets for Railway Exam Photo / Signature KB resizing (client-side HTML5 Canvas)

export const RRB_IMAGE_PRESETS = {
  photo: {
    id: 'photo',
    label: 'RRB Passport Photo (20–50 KB)',
    width: 320,
    height: 400,
    minKb: 20,
    maxKb: 50,
    targetKb: 42,
    note: 'Standard 3.5cm × 4.5cm portrait JPEG (20 KB to 50 KB) for RRB ALP / NTPC / Group D / Tech forms.',
  },
  photoWide: {
    id: 'photoWide',
    label: 'Extended Photo Preset (30–70 KB)',
    width: 350,
    height: 450,
    minKb: 30,
    maxKb: 70,
    targetKb: 55,
    note: 'Suitable when a Railway or SSC form specifies 30–70 KB passport photo size.',
  },
  signature: {
    id: 'signature',
    label: 'RRB Signature (10–40 KB)',
    width: 350,
    height: 150,
    minKb: 10,
    maxKb: 40,
    targetKb: 26,
    note: 'Black ink on white paper horizontal signature JPEG (10 KB to 40 KB).',
  },
  custom: {
    id: 'custom',
    label: 'Custom Dimensions & Max KB',
    width: 400,
    height: 400,
    minKb: 5,
    maxKb: 100,
    targetKb: 80,
    note: 'Customize pixel width, height, and max KB target for any exam portal.',
  },
};

export function formatFileBytes(bytes = 0) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  return `${(b / 1024).toFixed(1)} KB`;
}

/**
 * Compute fitted draw geometry inside exact target canvas dimensions without distortion.
 * Mode 'cover' crops cleanly to fill passport boxes; 'contain' preserves full signature ink.
 */
export function computeCanvasDrawBox(srcW, srcH, targetW, targetH, mode = 'contain') {
  const safeSrcW = Math.max(1, Number(srcW) || 1);
  const safeSrcH = Math.max(1, Number(srcH) || 1);
  const safeTgtW = Math.max(1, Number(targetW) || 1);
  const safeTgtH = Math.max(1, Number(targetH) || 1);

  const scale =
    mode === 'cover'
      ? Math.max(safeTgtW / safeSrcW, safeTgtH / safeSrcH)
      : Math.min(safeTgtW / safeSrcW, safeTgtH / safeSrcH);

  const drawW = Math.round(safeSrcW * scale);
  const drawH = Math.round(safeSrcH * scale);
  const offsetX = Math.round((safeTgtW - drawW) / 2);
  const offsetY = Math.round((safeTgtH - drawH) / 2);

  return { drawW, drawH, offsetX, offsetY };
}

function renderToJpegBlob(imgElement, width, height, quality, { fitMode = 'contain', enhanceSignature = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return Promise.reject(new Error('Canvas 2D context unavailable.'));
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  if (enhanceSignature) {
    ctx.filter = 'grayscale(100%) contrast(145%) brightness(108%)';
  }

  const naturalW = imgElement.naturalWidth || imgElement.width || width;
  const naturalH = imgElement.naturalHeight || imgElement.height || height;
  const box = computeCanvasDrawBox(naturalW, naturalH, width, height, fitMode);
  ctx.drawImage(imgElement, box.offsetX, box.offsetY, box.drawW, box.drawH);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to encode JPEG image.'));
        else resolve(blob);
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Compress an uploaded image element to exact target dimensions & KB budget using binary search.
 */
export async function compressImageForRrb(
  imgElement,
  { width = 320, height = 400, minKb = 20, maxKb = 50, fitMode = 'contain', enhanceSignature = false } = {}
) {
  const maxBytes = Math.max(4, Number(maxKb) || 50) * 1024;
  const minBytes = Math.max(1, Number(minKb) || 5) * 1024;

  let lo = 0.15;
  let hi = 0.96;
  let bestBlob = null;

  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const blob = await renderToJpegBlob(imgElement, width, height, mid, { fitMode, enhanceSignature });
    if (blob.size <= maxBytes) {
      bestBlob = blob;
      lo = mid;
      if (blob.size >= minBytes && maxBytes - blob.size < 4096) break;
    } else {
      hi = mid;
    }
  }

  // Fallback if even minimum quality slightly exceeds maxBytes
  if (!bestBlob) {
    bestBlob = await renderToJpegBlob(imgElement, width, height, 0.12, { fitMode, enhanceSignature });
  }

  return {
    blob: bestBlob,
    sizeBytes: bestBlob.size,
    sizeKb: Number((bestBlob.size / 1024).toFixed(1)),
    width,
    height,
    withinRange: bestBlob.size <= maxBytes && bestBlob.size >= minBytes,
  };
}
