"use client";

import { useEffect, useRef } from "react";

const FIREWORK_COLORS = [
  "#FF3D00",
  "#FFB800",
  "#00FF41",
  "#FFFFFF",
  "#00E5FF",
  "#FF2E93",
];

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

export function NewYearFireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    let rafId: number | null = null;
    const timeouts = new Set<number>();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const explodeAt = (x: number, y: number, color: string) => {
      const count = 42 + Math.floor(Math.random() * 26);
      const secondaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
        const speed = 2 + Math.random() * 5.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() > 0.4 ? 3 : 2,
          color: i % 3 === 0 ? secondaryColor : color,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.015,
          crackle: Math.random() > 0.8,
        });
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 7) rocket.trail.shift();

        rocket.x += rocket.vx;
        rocket.y += rocket.vy;
        rocket.vy += 0.06;

        for (let t = 0; t < rocket.trail.length; t++) {
          const point = rocket.trail[t];
          ctx.globalAlpha = ((t + 1) / rocket.trail.length) * 0.65;
          ctx.fillStyle = rocket.color;
          ctx.fillRect(point.x - 1, point.y - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(rocket.x - 1.5, rocket.y - 1.5, 3, 3);

        if (rocket.y <= rocket.targetY || rocket.vy >= 0) {
          explodeAt(rocket.x, rocket.y, rocket.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.975;
        spark.vy = spark.vy * 0.975 + 0.075;
        spark.alpha -= spark.decay;

        if (spark.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker =
          spark.crackle && Math.random() > 0.55 ? 0.35 : spark.alpha;
        ctx.globalAlpha = Math.max(0, flicker);
        ctx.fillStyle = spark.color;
        ctx.fillRect(spark.x, spark.y, spark.size, spark.size);
      }

      ctx.globalAlpha = 1;

      if (rockets.length > 0 || sparks.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const launchRocket = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tx = w * (0.1 + Math.random() * 0.8);
      const ty = h * (0.12 + Math.random() * 0.42);
      const startX = tx + (Math.random() - 0.5) * 160;
      const startY = h - 8;
      const steps = 26 + Math.random() * 14;
      const vx = (tx - startX) / steps;
      const vy = (ty - startY) / steps - 0.06 * steps * 0.5;

      rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY: ty,
        color:
          FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        trail: [],
      });

      ensureLoop();
    };

    const launchSalvo = (count = 5) => {
      for (let i = 0; i < count; i++) {
        const id = window.setTimeout(() => {
          timeouts.delete(id);
          launchRocket();
        }, i * 160);
        timeouts.add(id);
      }
    };

    launchSalvo(6);
    const interval = window.setInterval(() => {
      launchSalvo(5);
    }, 2000);

    return () => {
      window.removeEventListener("resize", resize);
      window.clearInterval(interval);
      for (const id of timeouts) {
        window.clearTimeout(id);
      }
      timeouts.clear();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
