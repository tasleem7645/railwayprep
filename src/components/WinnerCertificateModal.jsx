import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Download, Printer, Share2, ShieldCheck, X } from 'lucide-react';
import {
  CERTIFICATE_TIERS,
  deriveWinnerTier,
  generateWinnerCertificateImage,
} from '../utils/winnerCertificateGenerator';
import { trackEvent } from '../utils/googleServices';

export default function WinnerCertificateModal({
  studentName = 'Railway Aspirant',
  eventTitle = 'All-India Live CBT Test',
  targetExam = 'Railway CBT',
  rrbZone = '',
  rank = 1,
  totalParticipants = 1,
  scoreDisplay = '',
  accuracy = null,
  percentile = null,
  awardedDateText = '',
  certCode = '',
  tierKey = null,
  onClose,
}) {
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const tier =
    (tierKey && CERTIFICATE_TIERS[tierKey]) ||
    deriveWinnerTier({ rank, totalParticipants, percentile }) ||
    CERTIFICATE_TIERS.TOP_10_MERIT;

  useEffect(() => {
    let active = true;
    setLoading(true);
    generateWinnerCertificateImage({
      studentName,
      eventTitle,
      targetExam,
      rrbZone,
      rank,
      totalParticipants,
      scoreDisplay,
      accuracy,
      percentile,
      awardedDateText,
      certCode,
      tierKey: tier.key,
    })
      .then((res) => {
        if (active) {
          setAsset(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [studentName, eventTitle, targetExam, rrbZone, rank, totalParticipants, scoreDisplay, accuracy, percentile, awardedDateText, certCode, tier.key]);

  const handleDownloadPng = () => {
    if (!asset?.dataUrl) return;
    trackEvent('winner_certificate_download', { tier: tier.key, rank });
    const a = document.createElement('a');
    a.href = asset.dataUrl;
    a.download = asset.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrint = () => {
    if (!asset?.dataUrl) return;
    const win = window.open('', '_blank', 'width=1100,height=800');
    if (!win) {
      handleDownloadPng();
      return;
    }
    win.document.write(
      `<!doctype html><html><head><title>RailwayPrep Certificate ${asset.certCode}</title><style>@page{size:landscape;margin:8mm;}body{margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#fff;}img{max-width:100%;max-height:100vh;object-fit:contain;}</style></head><body><img src="${asset.dataUrl}" onload="setTimeout(function(){window.print()},120)" /></body></html>`
    );
    win.document.close();
  };

  const shareText = `🏆 Earned the ${tier.badge} Certificate on RailwayPrep!\nEvent: ${eventTitle}\nScore: ${scoreDisplay || 'Verified'}${rank ? ` • Rank #${rank}` : ''}\nVerification ID: ${asset?.certCode || certCode || 'Verified'}\nJoin today's Mixed All-India Live Test: https://railwayprep.com/live-tests`;

  const handleShare = async () => {
    try {
      if (asset?.blob && navigator.canShare) {
        const file = new File([asset.blob], asset.fileName || 'RailwayPrep_Certificate.png', {
          type: 'image/png',
        });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `RailwayPrep ${tier.badge}`,
            text: shareText,
            files: [file],
          });
          return;
        }
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0E14]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Official Winner Certificate"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-2xl overflow-hidden my-auto">
        {/* Top bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#181B22] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-5 h-5 text-[#FBBF24] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#FDBA74] truncate">
                {tier.badge}
              </p>
              <h2 className="text-[15px] font-extrabold text-white truncate">
                Verified Merit Certificate
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificate Canvas Preview */}
        <div className="p-4 sm:p-5 space-y-4 bg-[#FAF9F6] dark:bg-[#0B0E14]">
          <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-2 sm:p-3 flex items-center justify-center min-h-[220px]">
            {loading ? (
              <div className="py-16 text-center text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                Generating verified certificate &amp; QR code…
              </div>
            ) : asset?.dataUrl ? (
              <img
                src={asset.dataUrl}
                alt={`Official RailwayPrep Certificate for ${studentName}`}
                className="w-full h-auto rounded-lg shadow-xs"
              />
            ) : (
              <div className="py-12 text-center text-xs text-red-600">
                Could not generate certificate preview.
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              Verification ID: <strong className="font-mono text-[#EA580C]">{asset?.certCode || 'RP-VERIFIED'}</strong>
            </span>
            <span>Official 1400×1000 HD Landscape PNG / PDF</span>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={!asset?.dataUrl}
              onClick={handleDownloadPng}
              className="min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              disabled={!asset?.dataUrl}
              onClick={handlePrint}
              className="min-h-[44px] px-4 rounded-xl bg-[#181B22] dark:bg-[#252B3B] hover:bg-[#252936] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              disabled={!asset?.dataUrl}
              onClick={handleShare}
              className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#16A34A] text-[#111827] dark:text-[#F8FAFC] text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Share2 className="w-4 h-4 text-[#16A34A]" />}
              <span>{copied ? 'Details Copied!' : 'Share Achievement'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
