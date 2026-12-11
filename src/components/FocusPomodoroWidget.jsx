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
    <div className="fixed bottom-[calc(var(--rp-ai-bottom,80px)+52px)] md:bottom-[76px] right-3 sm:right-5 z-[var(--rp-z-ai,41)] w-[min(16rem,calc(100vw-24px))] rounded-2xl bg-slate-950/95 backdrop-blur-md border border-teal-500/40 p-3.5 shadow-2xl space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-black text-teal-300 flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5" />
          <span>Library Focus Timer</span>
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close focus timer"
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="text-center font-mono text-3xl font-black text-white tracking-wider py-1 bg-slate-900/90 rounded-xl border border-slate-800">
        {mm}:{ss}
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[10px]">
        {[25, 45, 5].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setRunning(false);
              setMinutes(m);
              setSecondsLeft(m * 60);
            }}
            className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
              minutes === m ? 'bg-teal-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800'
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
          className="flex-1 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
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
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={toggleRainAudio}
          title="Library Rain Ambient Sound"
          className={`p-2 rounded-xl border cursor-pointer ${
            rainOn
              ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          {rainOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
