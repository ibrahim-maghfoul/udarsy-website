"use client";

import { useEffect, useRef } from "react";
import { useIsLowEndDevice } from "@/lib/performance";

type SoloLine = {
  x: number;
  y: number;
  angle: number;
  speed: number;
  turnAmp: number;
  turnFreq: number;
  phase: number;
  swirlDir: number; // +1 or -1: curves around the center title
  startTime: number;
  duration: number;
  converged?: boolean;
  convergedAt?: number;
  px: Float32Array;
  py: Float32Array;
  head: number;
  count: number;
  cap: number;
  color: string;
  ballColor: string;
  width: number;
  ballR: number;
};

const TWO_PI = Math.PI * 2;
const FADE_IN_MS = 350;
const RETRACT_MS = 1200;
const MIN_STEP_SQ = 36; // 6px spacing -> 200 pts = ~1200px trail (half shorter)
const LINE_COUNT = 10;

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= TWO_PI;
  while (a < -Math.PI) a += TWO_PI;
  return a;
}

export function LabHeroLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isLowEnd = useIsLowEndDevice();

  useEffect(() => {
    if (isLowEnd) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let cw = 0;
    let ch = 0;
    let centerX = 600;
    let centerY = 260;
    let avoidR = 280;
    let avoidR2 = avoidR * avoidR;
    let rafId = 0;
    let visible = true;
    let lastNow = performance.now();
    let convergeTarget: { x: number; y: number } | null = null;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = parent.offsetWidth;
      ch = parent.offsetHeight;
      centerX = cw * 0.5;
      centerY = ch * 0.34; // center of the "Learn Smarter Together" title block
      avoidR = Math.min(cw, ch) * 0.48;
      avoidR2 = avoidR * avoidR;

      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      canvas.style.width = cw + "px";
      canvas.style.height = ch + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const spawnLine = (l: SoloLine, nowMs: number, delayMs: number) => {
      const w = cw || 1200;
      const h = ch || 750;
      const isMobile = w < 768;

      if (isMobile) {
        // Mobile: 3 lines rising from the bottom
        l.x = w * (0.2 + Math.random() * 0.6);
        l.y = h + 12;
        const targetX = w * (0.25 + Math.random() * 0.5);
        const targetY = h * (0.22 + Math.random() * 0.32);
        l.angle = Math.atan2(targetY - l.y, targetX - l.x) + (Math.random() - 0.5) * 0.25;
      } else {
        const edge = Math.random();
        if (edge < 0.44) {
          l.x = -12;
          l.y = h * (0.08 + Math.random() * 0.84);
        } else if (edge < 0.88) {
          l.x = w + 12;
          l.y = h * (0.08 + Math.random() * 0.84);
        } else if (edge < 0.94) {
          l.x = w * (0.15 + Math.random() * 0.7);
          l.y = -12;
        } else {
          l.x = w * (0.15 + Math.random() * 0.7);
          l.y = h + 12;
        }

        const targetX = w * (0.35 + Math.random() * 0.30);
        const targetY = h * (0.25 + Math.random() * 0.50);
        l.angle = Math.atan2(targetY - l.y, targetX - l.x) + (Math.random() - 0.5) * 0.35;
      }

      l.speed = 220 + Math.random() * 140;
      l.turnAmp = 0.35 + Math.random() * 0.55;
      l.turnFreq = 0.45 + Math.random() * 0.75;
      l.phase = Math.random() * TWO_PI;
      l.swirlDir = Math.random() < 0.5 ? 1 : -1;
      l.startTime = nowMs + delayMs;
      l.duration = 7000 + Math.random() * 4000;

      l.px[0] = l.x;
      l.py[0] = l.y;
      l.head = 0;
      l.count = 1;
      l.converged = false;
      l.convergedAt = 0;
    };

    const lines: SoloLine[] = [];
    const now0 = performance.now();
    for (let i = 0; i < LINE_COUNT; i++) {
      const cap = 200; // half shorter (~1200px max trail)
      const l: SoloLine = {
        x: 0,
        y: 0,
        angle: 0,
        speed: 260,
        turnAmp: 0.5,
        turnFreq: 0.7,
        phase: 0,
        swirlDir: 1,
        startTime: 0,
        duration: 9000,
        px: new Float32Array(cap),
        py: new Float32Array(cap),
        head: 0,
        count: 0,
        cap,
        color: i % 2 === 0 ? "rgba(58, 170, 106, 0.34)" : "rgba(29, 114, 68, 0.22)",
        ballColor: i % 2 === 0 ? "#3aaa6a" : "#1d7244",
        width: 1.5,
        ballR: 2.4,
      };
      spawnLine(l, now0, i * 850);
      lines.push(l);
    }

    const startRAF = () => {
      if (!rafId) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      ctx.clearRect(0, 0, cw, ch);

      const activeCount = cw < 768 ? 3 : LINE_COUNT;
      for (let idx = 0; idx < activeCount; idx++) {
        const l = lines[idx];
        const elapsed = now - l.startTime;
        if (elapsed < 0) continue;

        if (elapsed >= l.duration) {
          spawnLine(l, now, 500 + Math.random() * 1400);
          continue;
        }

        const remaining = l.duration - elapsed;

        // Always keep the leading ball traveling until the line finishes & disappears
        if (convergeTarget) {
          if (l.converged) {
            const sinceHit = now - (l.convergedAt || now);
            const shrink = Math.max(0, 1 - sinceHit / 260);
            const visibleCount = Math.floor(l.count * shrink);
            if (visibleCount >= 2) {
              ctx.globalAlpha = shrink;
              ctx.lineWidth = l.width;
              ctx.strokeStyle = l.color;
              ctx.beginPath();
              const startIdx = (l.head - visibleCount + 1 + l.cap) % l.cap;
              ctx.moveTo(l.px[startIdx], l.py[startIdx]);
              for (let i = 1; i < visibleCount; i++) {
                const pIdx = (startIdx + i) % l.cap;
                ctx.lineTo(l.px[pIdx], l.py[pIdx]);
              }
              ctx.lineTo(convergeTarget.x, convergeTarget.y);
              ctx.stroke();
            }
            continue;
          }

          const tdx = convergeTarget.x - l.x;
          const tdy = convergeTarget.y - l.y;
          const dist = Math.hypot(tdx, tdy);
          const stepDist = Math.min(dist, l.speed * dt);
          if (dist <= 28 || stepDist >= dist) {
            l.x = convergeTarget.x;
            l.y = convergeTarget.y;
            l.converged = true;
            l.convergedAt = now;
            continue;
          }

          const targetAngle = Math.atan2(tdy, tdx);
          const diff = normalizeAngle(targetAngle - l.angle);
          l.angle += diff * Math.min(1, 28 * dt);
          l.x += Math.cos(l.angle) * stepDist;
          l.y += Math.sin(l.angle) * stepDist;
        } else {
          const tSec = elapsed * 0.001;
          l.angle += Math.sin(tSec * l.turnFreq + l.phase) * l.turnAmp * dt;

          // Curl into an orbit around the middle so lines turn and stay near the center
          const cdx = l.x - centerX;
          const cdy = l.y - centerY;
          const distSq = cdx * cdx + cdy * cdy;
          if (distSq < avoidR2 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / avoidR;
            const radialAngle = Math.atan2(cdy, cdx);
            const orbitAngle = radialAngle + l.swirlDir * (Math.PI * 0.62);
            const diff = normalizeAngle(orbitAngle - l.angle);
            l.angle += diff * (2.4 + strength * 4.2) * dt;
          }

          l.x += Math.cos(l.angle) * l.speed * dt;
          l.y += Math.sin(l.angle) * l.speed * dt;
        }

        const dx = l.x - l.px[l.head];
        const dy = l.y - l.py[l.head];
        if (dx * dx + dy * dy >= MIN_STEP_SQ) {
          l.head = (l.head + 1) % l.cap;
          l.px[l.head] = l.x;
          l.py[l.head] = l.y;
          if (l.count < l.cap) l.count++;
        }

        const visibleCount = remaining > RETRACT_MS
          ? l.count
          : Math.floor(l.count * Math.max(0, remaining / RETRACT_MS));

        const alpha = Math.min(1, elapsed / FADE_IN_MS);
        if (alpha <= 0.01 || visibleCount < 1) continue;

        ctx.globalAlpha = alpha;
        if (visibleCount >= 2) {
          ctx.lineWidth = l.width;
          ctx.strokeStyle = l.color;
          ctx.beginPath();

          const startIdx = (l.head - visibleCount + 1 + l.cap) % l.cap;
          ctx.moveTo(l.px[startIdx], l.py[startIdx]);
          for (let i = 1; i < visibleCount; i++) {
            const pIdx = (startIdx + i) % l.cap;
            ctx.lineTo(l.px[pIdx], l.py[pIdx]);
          }
          ctx.lineTo(l.x, l.y);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(l.x, l.y, l.ballR, 0, TWO_PI);
        ctx.fillStyle = l.ballColor;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const obs = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) startRAF();
      },
      { threshold: 0 }
    );
    if (canvas.parentElement) obs.observe(canvas.parentElement);

    const onVis = () => {
      if (!document.hidden && visible) startRAF();
    };
    document.addEventListener("visibilitychange", onVis);

    const onConverge = (ev: Event) => {
      const detail = (ev as CustomEvent<{ x: number; y: number }>).detail;
      if (!detail) return;
      const rect = canvas.getBoundingClientRect();
      convergeTarget = {
        x: detail.x - rect.left,
        y: detail.y - rect.top,
      };
      const nowMs = performance.now();
      for (const l of lines) {
        if (l.startTime > nowMs) l.startTime = nowMs;
        l.duration = Math.max(l.duration, (nowMs - l.startTime) + 2500);
        l.speed = 860 + Math.random() * 260;
      }
      startRAF();
    };
    window.addEventListener("udarsy:hero-lines-converge", onConverge);

    startRAF();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("udarsy:hero-lines-converge", onConverge);
      document.removeEventListener("visibilitychange", onVis);
      obs.disconnect();
    };
  }, [isLowEnd]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
      style={{ contain: "strict" }}
    />
  );
}
