import React, { useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Download,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  RRB_IMAGE_PRESETS,
  compressImageForRrb,
  formatFileBytes,
} from '../utils/imageResizerHelper';
import { trackEvent } from '../utils/googleServices';

export default function PhotoSignatureResizerPanel() {
  const [presetKey, setPresetKey] = useState('photo');
  const [customWidth, setCustomWidth] = useState(320);
  const [customHeight, setCustomHeight] = useState(400);
  const [customMinKb, setCustomMinKb] = useState(20);
  const [customMaxKb, setCustomMaxKb] = useState(50);
  const [fitMode, setFitMode] = useState('contain'); // 'contain' | 'cover'
  const [enhanceSignature, setEnhanceSignature] = useState(false);

  const [sourceInfo, setSourceInfo] = useState(null); // { name, bytes, width, height, url }
  const [outputInfo, setOutputInfo] = useState(null); // { blob, url, sizeBytes, sizeKb, width, height, withinRange }
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef(null);
  const imgObjRef = useRef(null);

  const activePreset = RRB_IMAGE_PRESETS[presetKey] || RRB_IMAGE_PRESETS.photo;

  const targetW = presetKey === 'custom' ? Math.max(80, Math.min(2000, Number(customWidth) || 320)) : activePreset.width;
  const targetH = presetKey === 'custom' ? Math.max(50, Math.min(2000, Number(customHeight) || 400)) : activePreset.height;
  const targetMinKb = presetKey === 'custom' ? Math.max(1, Number(customMinKb) || 5) : activePreset.minKb;
  const targetMaxKb = presetKey === 'custom' ? Math.max(targetMinKb + 2, Number(customMaxKb) || 50) : activePreset.maxKb;

  const runCompression = async (imgEl, overrides = {}) => {
    if (!imgEl) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await compressImageForRrb(imgEl, {
        width: overrides.width ?? targetW,
        height: overrides.height ?? targetH,
        minKb: overrides.minKb ?? targetMinKb,
        maxKb: overrides.maxKb ?? targetMaxKb,
        fitMode: overrides.fitMode ?? fitMode,
        enhanceSignature: overrides.enhanceSignature ?? enhanceSignature,
      });

      setOutputInfo((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return {
          ...res,
          url: URL.createObjectURL(res.blob),
        };
      });

      trackEvent('photo_resizer_success', {
        preset: overrides.presetKey ?? presetKey,
        output_kb: res.sizeKb,
        within_range: res.withinRange,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Something went wrong while processing the image.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (imgObjRef.current) {
      runCompression(imgObjRef.current);
    }
  }, [presetKey, customWidth, customHeight, customMinKb, customMaxKb, fitMode, enhanceSignature]);

  useEffect(() => {
    return () => {
      if (sourceInfo?.url) URL.revokeObjectURL(sourceInfo.url);
      if (outputInfo?.url) URL.revokeObjectURL(outputInfo.url);
    };
  }, []);

  const loadFromImageUrl = (url, name, sizeBytes) => {
    const img = new Image();
    img.onload = () => {
      imgObjRef.current = img;
      setSourceInfo((prev) => {
        if (prev?.url && prev.url !== url) URL.revokeObjectURL(prev.url);
        return {
          name,
          bytes: sizeBytes,
          width: img.naturalWidth,
          height: img.naturalHeight,
          url,
        };
      });
      runCompression(img);
    };
    img.onerror = () => {
      setErrorMsg('Please choose a valid JPG, PNG or WebP image.');
    };
    img.src = url;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('The file must be smaller than 20 MB.');
      return;
    }
    const objUrl = URL.createObjectURL(file);
    loadFromImageUrl(objUrl, file.name, file.size);
  };

  const handleLoadSamplePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1100;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle synthetic portrait avatar + photo paper texture (so sample compression is realistic ~120 KB)
    const grad = ctx.createLinearGradient(0, 0, 900, 1100);
    grad.addColorStop(0, '#e2e8f0');
    grad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = grad;
    ctx.fillRect(40, 40, 820, 1020);

    ctx.fillStyle = '#102a43';
    ctx.beginPath();
    ctx.arc(450, 390, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(450, 820, 260, 210, 0, Math.PI, 0, false);
    ctx.fill();

    ctx.fillStyle = '#c24e0a';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAMPLE RRB ASPIRANT PHOTO', 450, 1005);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        loadFromImageUrl(url, 'Sample_HighRes_Photo.jpg', blob.size);
      },
      'image/jpeg',
      0.95
    );
  };

  const handlePresetSwitch = (key) => {
    setPresetKey(key);
    if (key === 'signature') {
      setFitMode('contain');
      setEnhanceSignature(true);
    } else if (key === 'photo' || key === 'photoWide') {
      setFitMode('cover');
      setEnhanceSignature(false);
    }
  };

  const handleDownload = () => {
    if (!outputInfo?.url) return;
    const suffix = presetKey === 'signature' ? 'RRB_Signature' : 'RRB_Photo';
    const a = document.createElement('a');
    a.href = outputInfo.url;
    a.download = `${suffix}_${outputInfo.width}x${outputInfo.height}_${outputInfo.sizeKb}KB.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    imgObjRef.current = null;
    if (sourceInfo?.url) URL.revokeObjectURL(sourceInfo.url);
    if (outputInfo?.url) URL.revokeObjectURL(outputInfo.url);
    setSourceInfo(null);
    setOutputInfo(null);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="rp-tool-a grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Presets & Upload Controls */}
      <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-teal-400" />
              <span>RRB Photo &amp; Signature KB Resizer</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Prepare your photo (20-50 KB) and signature (10-40 KB) in the exact JPG size required for the railway application form. Processing is fully offline and private.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSamplePhoto}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Try Sample Photo</span>
          </button>
        </div>

        {/* Preset Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {Object.values(RRB_IMAGE_PRESETS).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetSwitch(p.id)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                presetKey === p.id
                  ? 'bg-teal-500/15 border-teal-400 text-white shadow-md shadow-teal-950/40'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-black">{p.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {p.width}×{p.height}px • Target {p.minKb}–{p.maxKb} KB
              </div>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-slate-400 bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2">
          <strong className="text-teal-300">Rule:</strong> {activePreset.note}
        </p>

        {/* Custom Dimensions Box */}
        {presetKey === 'custom' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Width (px)</label>
              <input
                type="number"
                value={customWidth}
                onChange={(e) => setCustomWidth(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Height (px)</label>
              <input
                type="number"
                value={customHeight}
                onChange={(e) => setCustomHeight(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Min KB</label>
              <input
                type="number"
                value={customMinKb}
                onChange={(e) => setCustomMinKb(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Max KB</label>
              <input
                type="number"
                value={customMaxKb}
                onChange={(e) => setCustomMaxKb(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
              />
            </div>
          </div>
        )}

        {/* Fit & Signature Options */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-teal-400" />
            <span className="text-slate-400 font-bold">Fit:</span>
            <button
              type="button"
              onClick={() => setFitMode('contain')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                fitMode === 'contain' ? 'bg-teal-500 text-slate-950' : 'bg-slate-950 text-slate-300 border border-slate-800'
              }`}
            >
              No Crop (White Margin)
            </button>
            <button
              type="button"
              onClick={() => setFitMode('cover')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                fitMode === 'cover' ? 'bg-teal-500 text-slate-950' : 'bg-slate-950 text-slate-300 border border-slate-800'
              }`}
            >
              Fill Box (Smart Crop)
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-slate-300 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={enhanceSignature}
              onChange={(e) => setEnhanceSignature(e.target.checked)}
              className="accent-teal-500"
            />
            <span>Dark Ink / White Paper Filter (Sign)</span>
          </label>
        </div>

        {/* File Picker CTA */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-lg shadow-teal-950/40"
          >
            <Upload className="w-4 h-4" />
            <span>{sourceInfo ? 'Choose Another Image' : 'Select Photo or Signature'}</span>
          </button>
          {sourceInfo && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Right: Output Preview & Download */}
      <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-900 border border-teal-500/30 rounded-3xl p-4 sm:p-8 shadow-2xl space-y-5">
        {outputInfo && sourceInfo ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                Form-Ready JPEG Output
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 border ${
                  outputInfo.withinRange
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {outputInfo.withinRange ? 'RRB Limit Passed' : 'Size Adjusted'}
              </span>
            </div>

            <div className="rounded-2xl bg-white p-3 flex items-center justify-center border border-slate-700 min-h-[180px]">
              <img
                src={outputInfo.url}
                alt="Compressed RRB Output Preview"
                className="max-h-56 max-w-full w-auto object-contain rounded shadow"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] text-slate-400">Original Image</div>
                <div className="font-bold text-slate-200 mt-0.5">{formatFileBytes(sourceInfo.bytes)}</div>
                <div className="text-[11px] text-slate-400">
                  {sourceInfo.width}×{sourceInfo.height}px
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/35">
                <div className="text-[10px] text-emerald-300 font-bold">New RRB .JPG</div>
                <div className="font-black text-white text-base mt-0.5">{outputInfo.sizeKb} KB</div>
                <div className="text-[11px] text-emerald-400">
                  {outputInfo.width}×{outputInfo.height}px
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{busy ? 'Compressing...' : `Download ${outputInfo.sizeKb} KB .JPG`}</span>
            </button>
          </>
        ) : (
          <div className="py-12 text-center space-y-3">
            <ImageIcon className="w-10 h-10 text-teal-400/70 mx-auto" />
            <div className="text-sm font-black text-white">Ready JPEG Preview Appears Here</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Choose your photo or signature, or tap <strong>Try Sample Photo</strong>. Your image is never uploaded; everything is processed on your device.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
