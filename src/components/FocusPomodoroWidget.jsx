import React, { useState, useEffect, useRef } from 'react';
import { Timer, Volume2, VolumeX, Play, Pause, RotateCcw, X } from 'lucide-react';

export default function FocusPomodoroWidget({ onClose }) {
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [rainOn, setRainOn] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const toggleRainAudio = () => {
    if (rainOn) {
      if (audioRef.current) {
        try {
          audioRef.current.ctx.close();
        } catch {}
        audioRef.current = null;
      }
      setRainOn(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.8;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;

      const gain = ctx.createGain();
      gain.gain.value = 0.07;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(0);
      audioRef.current = { ctx, noise };
      setRainOn(true);
    } catch {
      setRainOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.ctx.close();
        } catch {}
      }
    };
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-[calc(var(--rp-ai-bottom,80px)+64px)] md:bottom-[84px] right-3 sm:right-5 z-[var(--rp-z-ai,60)] w-[min(16rem,calc(100vw-24px))] rounded-3xl bg-white/95 backdrop-blur-md border border-[#E3EAF2] p-4 shadow-[0_8px_32px_rgba(16,42,67,0.16)] space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-extrabold text-[#102A43] flex items-center gap-1.5">
          <Timer className="w-4 h-4 text-[#C24E0A]" />
          <span>Focus Timer</span>
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close focus timer"
            className="text-[#5B6B7C] hover:text-[#102A43] hover:bg-[#F7F9FB] rounded-full p-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] px-3 py-2.5">
        <div className="text-center font-mono text-[34px] leading-none font-extrabold text-[#102A43] tracking-wider tabular-nums">
          {mm}:{ss}
        </div>
        <div className="mt-2.5 h-1.5 rounded-full bg-[#E3EAF2] overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[#C24E0A] transition-[width] duration-500"
            style={{ width: `${minutes > 0 ? Math.min(100, Math.max(0, (secondsLeft / (minutes * 60)) * 100)) : 0}%` }}
          />
        </div>
        <p className="mt-1.5 text-center text-[11px] font-semibold text-[#5B6B7C]">
          {running ? 'Session in progress — stay focused.' : secondsLeft === 0 ? 'Session complete. Take a short break.' : 'Choose a duration and press Start.'}
        </p>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px]">
        {[25, 45, 5].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setRunning(false);
              setMinutes(m);
              setSecondsLeft(m * 60);
            }}
            className={`px-2.5 py-1.5 rounded-full font-bold cursor-pointer transition-colors ${
              minutes === m ? 'bg-[#102A43] text-white' : 'bg-white dark:bg-[#141822] text-[#33506E] dark:text-[#CBD5E1] border border-[#DCE6F0] dark:border-[#252B3B] hover:border-[#C9DCEC] dark:hover:border-[#334155]'
            }`}
          >
            {m === 5 ? '5m Break' : `${m}m`}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="flex-1 min-h-[40px] py-2 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-extrabold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{running ? 'Pause' : 'Start'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(minutes * 60);
          }}
          aria-label="Reset timer"
          className="p-2.5 rounded-full bg-white dark:bg-[#141822] border border-[#DCE6F0] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] hover:text-[#102A43] dark:hover:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230] cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={toggleRainAudio}
          title="Rain ambient sound" aria-label="Toggle rain ambient sound" aria-pressed={rainOn}
          className={`p-2.5 rounded-full border cursor-pointer transition-colors ${
            rainOn
              ? 'bg-[#DCEBFA] border-[#C9DCEC] text-[#1D6FB8]'
              : 'bg-white dark:bg-[#141822] border-[#DCE6F0] dark:border-[#252B3B] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]'
          }`}
        >
          {rainOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
