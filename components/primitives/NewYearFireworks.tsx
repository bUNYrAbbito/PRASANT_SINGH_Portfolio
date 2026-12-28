"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles, Volume2, VolumeX, X, Minus } from "lucide-react";

const FIREWORK_COLORS = [
  "#FF3D00",
  "#FFB800",
  "#00FF41",
  "#FFFFFF",
  "#00E5FF",
  "#FF2E93",
];

const TARGET_NEW_YEAR = new Date("2027-01-01T00:00:00").getTime();

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  crackle: boolean;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isNewYear: boolean;
}

function getCountdown(): CountdownState {
  const diff = TARGET_NEW_YEAR - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isNewYear: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isNewYear: false };
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function playExplosionSound(ctx: AudioContext) {
  const now = ctx.currentTime;

  // Low thump for firework shell burst
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
  oscGain.gain.setValueAtTime(0.18, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.25);

  // Filtered noise burst + mini crackles
  const bufferSize = Math.floor(ctx.sampleRate * 0.35);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.2);
    const crackleSpike = Math.random() > 0.96 ? 1.5 : 0.45;
    data[i] = (Math.random() * 2 - 1) * env * crackleSpike;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1350, now);
  filter.Q.setValueAtTime(0.9, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.16, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

export function NewYearFireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [autoMode, setAutoMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [burstCount, setBurstCount] = useState(0);
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  const soundRef = useRef(soundEnabled);
  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      setCountdown(getCountdown());
    }, 0);
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (!soundRef.current || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const explodeAt = useCallback(
    (x: number, y: number, color: string, playAudio: boolean) => {
      const count = 36 + Math.floor(Math.random() * 24);
      const secondaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.8 + Math.random() * 5.2;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() > 0.45 ? 3 : 2,
          color: i % 3 === 0 ? secondaryColor : color,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.016,
          crackle: Math.random() > 0.82,
        });
      }

      if (playAudio && soundRef.current && audioCtxRef.current) {
        playExplosionSound(audioCtxRef.current);
      }
      setBurstCount((prev) => prev + 1);
    },
    [],
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update rockets
      const nextRockets: Rocket[] = [];
      for (const rocket of rocketsRef.current) {
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 7) rocket.trail.shift();

        rocket.x += rocket.vx;
        rocket.y += rocket.vy;
        rocket.vy += 0.06;

        for (let i = 0; i < rocket.trail.length; i++) {
          const point = rocket.trail[i];
          ctx.globalAlpha = ((i + 1) / rocket.trail.length) * 0.65;
          ctx.fillStyle = rocket.color;
          ctx.fillRect(point.x - 1, point.y - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(rocket.x - 1.5, rocket.y - 1.5, 3, 3);

        if (rocket.y <= rocket.targetY || rocket.vy >= 0) {
          explodeAt(rocket.x, rocket.y, rocket.color, true);
        } else {
          nextRockets.push(rocket);
        }
      }
      rocketsRef.current = nextRockets;

      // Update sparks
      const nextSparks: Spark[] = [];
      for (const spark of sparksRef.current) {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.975;
        spark.vy = spark.vy * 0.975 + 0.075;
        spark.alpha -= spark.decay;

        if (spark.alpha > 0.02) {
          const flicker =
            spark.crackle && Math.random() > 0.55 ? 0.35 : spark.alpha;
          ctx.globalAlpha = Math.max(0, flicker);
          ctx.fillStyle = spark.color;
          ctx.fillRect(spark.x, spark.y, spark.size, spark.size);
          nextSparks.push(spark);
        }
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      if (rocketsRef.current.length > 0 || sparksRef.current.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [explodeAt]);

  const launchRocket = useCallback(
    (targetX?: number, targetY?: number, userInitiated = false) => {
      if (typeof window === "undefined") return;
      if (userInitiated) {
        ensureAudioContext();
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tx = targetX ?? w * (0.14 + Math.random() * 0.72);
      const ty = targetY ?? h * (0.14 + Math.random() * 0.36);
      const startX = tx + (Math.random() - 0.5) * 140;
      const startY = h - 10;
      const steps = 28 + Math.random() * 14;
      const vx = (tx - startX) / steps;
      const vy = (ty - startY) / steps - 0.06 * steps * 0.5;

      rocketsRef.current.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY: ty,
        color:
          FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        trail: [],
      });

      startLoop();
    },
    [ensureAudioContext, startLoop],
  );

  const launchSalvo = useCallback(
    (count = 4, userInitiated = true) => {
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          launchRocket(undefined, undefined, userInitiated);
        }, i * 180);
      }
    },
    [launchRocket],
  );

  // Sync canvas size with viewport
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Initial subtle welcome salvo (respects reduced motion)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const startTimer = window.setTimeout(() => {
      launchSalvo(4, false);
    }, 550);

    return () => {
      window.clearTimeout(startTimer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [launchSalvo]);

  // Auto fireworks mode + click anywhere to pop crackers
  useEffect(() => {
    if (!autoMode) return;

    const interval = window.setInterval(() => {
      launchRocket(undefined, undefined, false);
    }, 1400);

    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'a, button, input, textarea, select, [role="dialog"], [data-fireworks-ui="true"]',
        )
      ) {
        return;
      }
      launchRocket(event.clientX, event.clientY, true);
    };

    document.addEventListener("click", onDocumentClick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("click", onDocumentClick);
    };
  }, [autoMode, launchRocket]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40"
      />

      {!dismissed ? (
        <aside
          data-fireworks-ui="true"
          aria-label="New Year 2027 fireworks controls"
          className="fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] border border-terminal-signal bg-terminal-bg/95 shadow-[4px_4px_0px_#FF3D00] backdrop-blur-sm"
        >
          {minimized ? (
            <div className="flex items-center gap-2 px-3 py-2">
              <button
                type="button"
                onClick={() => launchSalvo(5, true)}
                className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-terminal-signal transition-colors hover:text-terminal-amber"
              >
                <Sparkles size={14} aria-hidden />
                <span>[ PATHAKE PHODO // 2027 ]</span>
              </button>
              <button
                type="button"
                aria-label="Expand New Year widget"
                onClick={() => setMinimized(false)}
                className="border border-terminal-border px-1.5 py-0.5 font-mono text-[10px] text-terminal-dim hover:border-terminal-signal hover:text-terminal-text"
              >
                +
              </button>
            </div>
          ) : (
            <div className="w-72 p-3 sm:w-80">
              <div className="flex items-center justify-between border-b border-terminal-border pb-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 animate-pulse bg-terminal-signal" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-terminal-amber">
                    {countdown?.isNewYear
                      ? "HAPPY NEW YEAR 2027"
                      : "NEW YEAR 2027 // EVENT"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Minimize New Year widget"
                    onClick={() => setMinimized(true)}
                    className="flex h-6 w-6 items-center justify-center border border-terminal-border text-terminal-dim transition-colors hover:border-terminal-signal hover:text-terminal-text"
                  >
                    <Minus size={12} />
                  </button>
                  <button
                    type="button"
                    aria-label="Close New Year widget"
                    onClick={() => {
                      setAutoMode(false);
                      setDismissed(true);
                    }}
                    className="flex h-6 w-6 items-center justify-center border border-terminal-border text-terminal-dim transition-colors hover:border-terminal-signal hover:text-terminal-signal"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <p className="font-mono text-xs text-terminal-soft">
                  {countdown?.isNewYear
                    ? "Wishing you code, growth & launches!"
                    : "Countdown to 2027:"}
                </p>
                {countdown && !countdown.isNewYear ? (
                  <span className="font-mono text-xs font-bold text-terminal-text">
                    {countdown.days}d {pad2(countdown.hours)}:
                    {pad2(countdown.minutes)}:{pad2(countdown.seconds)}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => launchSalvo(5, true)}
                  className="flex w-full items-center justify-center gap-2 border border-terminal-signal bg-terminal-signal px-3 py-2 font-mono text-xs font-bold uppercase text-terminal-bg transition-colors hover:bg-terminal-amber hover:border-terminal-amber"
                >
                  <Sparkles size={14} aria-hidden />
                  <span>[ PATHAKE PHODO // FIRE ]</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      ensureAudioContext();
                      setAutoMode((prev) => !prev);
                    }}
                    className={`border px-2 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                      autoMode
                        ? "border-terminal-green text-terminal-green"
                        : "border-terminal-border text-terminal-dim hover:border-terminal-signal hover:text-terminal-text"
                    }`}
                  >
                    AUTO: {autoMode ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    className={`flex items-center justify-center gap-1.5 border px-2 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                      soundEnabled
                        ? "border-terminal-amber text-terminal-amber"
                        : "border-terminal-border text-terminal-dim hover:border-terminal-signal hover:text-terminal-text"
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 size={12} aria-hidden />
                    ) : (
                      <VolumeX size={12} aria-hidden />
                    )}
                    <span>SFX: {soundEnabled ? "ON" : "OFF"}</span>
                  </button>
                </div>
              </div>

              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-terminal-dim">
                {autoMode
                  ? "Click anywhere to pop crackers"
                  : `Crackers burst: ${burstCount}`}
              </p>
            </div>
          )}
        </aside>
      ) : null}
    </>
  );
}
