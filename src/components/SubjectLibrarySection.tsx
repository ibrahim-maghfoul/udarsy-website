"use client";

import { useEffect, useId, useRef, useState, useCallback, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { Newspaper, CalendarDays, MessageCircle, Users } from "lucide-react";
import { triggerCardWaterRipple } from "./cardRipple";
import { HeroLiteraryWord } from "@/components/HeroLiteraryWord";
import "./SubjectLibrarySection.css";

/* Exact confirmed geometry, 340x182 reference. */
const SK_PATH =
  "M65.609 0 L326.5 0 A13.5 13.5 0 0 1 340 13.5 " +
  "L340 168.5 A13.5 13.5 0 0 1 326.5 182 L64.985 182 " +
  "A10 10 0 0 1 56.101 173.521 A55.75 55.75 0 0 0 8.479 126.899 " +
  "A10 10 0 0 1 0 117.015 L0 65.609 " +
  "A10 10 0 0 1 13.605 56.281 A33 33 0 0 0 56.281 13.605 " +
  "A10 10 0 0 1 65.609 0 Z";

const SK_QUARTER =
  "M0 148.148 L0 169 A13 13 0 0 0 13 182 " +
  "L33.852 182 A12.25 12.25 0 0 0 45.371 165.582 " +
  "A48.25 48.25 0 0 0 16.418 136.629 " +
  "A12.25 12.25 0 0 0 0 148.148 Z";

type FeatureRow = {
  key: "card1" | "card2" | "card3" | "card4";
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  colorClass: string;
  href: string;
};

const FEATURES: FeatureRow[] = [
  { key: "card1", Icon: Newspaper,     colorClass: "sk-c-g1", href: "/news" },
  { key: "card2", Icon: CalendarDays,  colorClass: "sk-c-g2", href: "/calendar" },
  { key: "card3", Icon: MessageCircle, colorClass: "sk-c-g3", href: "/profile/chat" },
  { key: "card4", Icon: Users,         colorClass: "sk-c-g4", href: "/community" },
];

type CardPoint = { x: number; y: number; w: number; h: number };
type HoverLine = {
  id: string;
  d: string;
  delay: number;
  dur: number;
  width: number;
  opacity: number;
};

// Deterministic pseudo-random helper so lines look organic and varied per card
function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function buildSpawnLines(sourceIdx: number, rects: CardPoint[]): HoverLine[] {
  const src = rects[sourceIdx];
  const dstIdx = (sourceIdx + 1) % rects.length;
  const dst = rects[dstIdx];
  if (!src || !dst) return [];

  const lines: HoverLine[] = [];
  const totalLines = 12;

  const dx = dst.x - src.x;
  const dy = dst.y - src.y;
  const dist = Math.hypot(dx, dy) || 1;
  // Unit vector from source to next card, and perpendicular unit vector
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  for (let k = 0; k < totalLines; k++) {
    const r1 = seeded(sourceIdx * 100 + k * 7 + 1);
    const r2 = seeded(sourceIdx * 100 + k * 7 + 2);
    const r3 = seeded(sourceIdx * 100 + k * 7 + 3);

    // Alternate symmetric upper and lower circular arcs fanning outward
    const side = k % 2 === 0 ? 1 : -1;
    const tier = Math.floor(k / 2); // 0..5
    const arcHeight = side * (65 + tier * 26 + (r1 - 0.5) * 14);

    // Start & end points spread cleanly around the card edges
    const startAngle = (k / totalLines) * Math.PI * 2;
    const sx = src.x + Math.cos(startAngle) * (src.w * 0.28);
    const sy = src.y + Math.sin(startAngle) * (src.h * 0.28);
    const ex = dst.x + Math.cos(startAngle + Math.PI) * (dst.w * 0.24);
    const ey = dst.y + Math.sin(startAngle + Math.PI) * (dst.h * 0.24);

    // Circular-arc cubic Bezier control points (symmetric along perpendicular)
    const cx1 = sx + ux * (dist * 0.22) + px * arcHeight;
    const cy1 = sy + uy * (dist * 0.22) + py * arcHeight;
    const cx2 = ex - ux * (dist * 0.22) + px * arcHeight;
    const cy2 = ey - uy * (dist * 0.22) + py * arcHeight;

    lines.push({
      id: `${sourceIdx}-${k}`,
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      delay: (k % 6) * 0.07,
      dur: 1.25 + r2 * 0.35,
      width: 0.8 + r3 * 0.6,
      opacity: 0.55 + r1 * 0.35,
    });
  }

  return lines;
}

export function SubjectLibrarySection() {
  const t = useTranslations("SubjectCards");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const uid = useId().replace(/:/g, "");

  const rootRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const burstSeqRef = useRef(0);
  const [inView, setInView] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [revealedCards, setRevealedCards] = useState<boolean[]>(() => FEATURES.map(() => false));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [bursts, setBursts] = useState<Array<{ id: number; sourceIdx: number }>>([]);
  const [gridBox, setGridBox] = useState<{ w: number; h: number; rects: CardPoint[] }>({
    w: 0,
    h: 0,
    rects: [],
  });

  const measureGrid = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const gRect = grid.getBoundingClientRect();
    const rects: CardPoint[] = cardRefs.current.map((el) => {
      if (!el) return { x: 0, y: 0, w: 0, h: 0 };
      const r = el.getBoundingClientRect();
      return {
        x: r.left - gRect.left + r.width / 2,
        y: r.top - gRect.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    });
    setGridBox({ w: gRect.width, h: gRect.height, rects });
  }, []);

  const spawnBurst = useCallback((sourceIdx: number) => {
    const id = ++burstSeqRef.current;
    const targetIdx = (sourceIdx + 1) % FEATURES.length;
    setBursts((prev) => [...prev.slice(-4), { id, sourceIdx }]);

    window.setTimeout(() => {
      const targetEl = cardRefs.current[targetIdx];
      if (targetEl) {
        triggerCardWaterRipple(targetEl, 0.5, 0.5);
      }
    }, 900);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 2050);
  }, []);

  useEffect(() => {
    if (hoveredIdx === null) return;
    measureGrid();
    window.addEventListener("resize", measureGrid, { passive: true });
    const iv = window.setInterval(() => {
      spawnBurst(hoveredIdx);
    }, 1250);
    return () => {
      window.removeEventListener("resize", measureGrid);
      window.clearInterval(iv);
    };
  }, [hoveredIdx, measureGrid, spawnBurst]);

  const activePaths = useMemo(() => {
    if (gridBox.w <= 0 || bursts.length === 0) return [];
    return bursts.flatMap((b) =>
      buildSpawnLines(b.sourceIdx, gridBox.rects).map((ln) => ({
        ...ln,
        key: `${b.id}-${ln.id}`,
      }))
    );
  }, [bursts, gridBox]);

  const activeTargetIdx =
    hoveredIdx !== null
      ? (hoveredIdx + 1) % FEATURES.length
      : bursts.length > 0
      ? (bursts[bursts.length - 1].sourceIdx + 1) % FEATURES.length
      : null;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.05, rootMargin: "40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Reveal each card individually as it scrolls into view (one by one on mobile)
  useEffect(() => {
    const els = cardRefs.current.filter((e): e is HTMLAnchorElement => e !== null);
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        setRevealedCards((prev) => {
          let changed = false;
          const next = [...prev];
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const idx = Number((entry.target as HTMLElement).dataset.cardIdx);
            if (!Number.isNaN(idx) && !next[idx]) {
              next[idx] = true;
              changed = true;
              io.unobserve(entry.target);
            }
          }
          return changed ? next : prev;
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -30px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={rootRef}
      className={"sl-root" + (inView ? " is-in-view" : "") + (isVisible ? " is-visible" : "")}
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={t("badge")}
    >
      <div className="sl-shell">
        <div className="sl-hero">
          <div className="sl-rail" aria-hidden="true">
            <span className="sl-rail__dot" />
            <span className="sl-rail__line" />
            <span className="sl-rail__diamond" />
            <span className="sl-rail__line" />
            <span className="sl-rail__dot" />
            <span className="sl-rail__line" />
            <span className="sl-rail__diamond" />
            <span className="sl-rail__line" />
            <span className="sl-rail__dot" />
          </div>

          <div className="sl-left">
            <span className="sl-badge pill-breathe self-center md:self-start mx-auto md:mx-0">
              <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" aria-hidden="true" />
              {t("badge")}
            </span>

            <h2 className="sl-headline">
              <span>{t("headline_a")}</span>
              <span>
                <HeroLiteraryWord
                  words={[t("headline_b")]}
                  startDelay={0.08}
                  triggerOnView
                />
              </span>
              <span>{t("headline_c")}</span>
            </h2>

            <p className="sl-lead">{t("lead")}</p>
          </div>

          <div className="sl-right">
            <div className="sl-illu">
              <Image
                src="/Home%20page%20card/All%20subjects.webp?v=2"
                alt=""
                width={1200}
                height={1200}
              />
            </div>
          </div>
        </div>

        <div ref={gridRef} className="sl-grid relative" dir="ltr">
          {activePaths.length > 0 && (
            <svg
              className="sk-lines-svg"
              viewBox={`0 0 ${gridBox.w} ${gridBox.h}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`sk-lgrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1f5a36" />
                  <stop offset="50%" stopColor="#3aaa6a" />
                  <stop offset="100%" stopColor="#5cc88a" />
                </linearGradient>
              </defs>
              {activePaths.map((ln) => (
                <path
                  key={ln.key}
                  d={ln.d}
                  pathLength={1}
                  fill="none"
                  stroke={`url(#sk-lgrad-${uid})`}
                  strokeWidth={ln.width}
                  strokeLinecap="round"
                  opacity={ln.opacity}
                  className="sk-spawn-line"
                  style={{
                    animationDuration: `${ln.dur}s`,
                    animationDelay: `${ln.delay}s`,
                  }}
                />
              ))}
            </svg>
          )}

          {FEATURES.map((f, i) => {
            const clipId = `skc-${uid}-${i}`;
            const dotPatId = `skd-${uid}-${i}`;
            const stepNum = String(i + 1).padStart(2, "0");
            const isNextTarget = activeTargetIdx === i;

            return (
              <Link
                key={f.key}
                data-card-idx={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                href={f.href}
                onMouseEnter={() => {
                  if (gridBox.w === 0) measureGrid();
                  setHoveredIdx(i);
                  spawnBurst(i);
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => {
                  if (gridBox.w === 0) measureGrid();
                  setHoveredIdx(i);
                  spawnBurst(i);
                }}
                onBlur={() => setHoveredIdx(null)}
                className={`sk-card ${f.colorClass} ${isNextTarget ? "sk-card--target" : ""}`}
                style={{
                  opacity: revealedCards[i] ? 1 : 0,
                  transform: revealedCards[i] ? "translateY(0)" : "translateY(28px)",
                  transition: `opacity 0.55s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)`,
                }}
              >
                <span className="sk-bg" aria-hidden="true">
                  <svg className="sk-shape" viewBox="0 0 340 182" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id={`skg-${uid}-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        {i === 0 && (<>
                          <stop offset="0%" stopColor="#9ef0b8" />
                          <stop offset="35%" stopColor="#5cd68a" />
                          <stop offset="70%" stopColor="#2aaa62" />
                          <stop offset="100%" stopColor="#0f4428" />
                        </>)}
                        {i === 1 && (<>
                          <stop offset="0%" stopColor="#52d4a0" />
                          <stop offset="35%" stopColor="#1e9e72" />
                          <stop offset="70%" stopColor="#0d6048" />
                          <stop offset="100%" stopColor="#051e16" />
                        </>)}
                        {i === 2 && (<>
                          <stop offset="0%" stopColor="#2a4a3c" />
                          <stop offset="50%" stopColor="#1a3028" />
                          <stop offset="100%" stopColor="#0d1e18" />
                        </>)}
                        {i === 3 && (<>
                          <stop offset="0%" stopColor="#3fb97a" />
                          <stop offset="50%" stopColor="#1f7a4d" />
                          <stop offset="100%" stopColor="#0e3d26" />
                        </>)}
                      </linearGradient>
                      <clipPath id={clipId}>
                        <path d={SK_PATH} />
                      </clipPath>
                      <pattern id={dotPatId} width="64" height="64" patternUnits="userSpaceOnUse">
                        <circle cx="9" cy="11" r="1.4" fill="rgba(255,255,255,.32)" />
                        <circle cx="29" cy="7" r="2.2" fill="rgba(255,255,255,.22)" />
                        <circle cx="51" cy="15" r="1.1" fill="rgba(255,255,255,.38)" />
                        <circle cx="19" cy="29" r="2.5" fill="rgba(255,255,255,.18)" />
                        <circle cx="43" cy="31" r="1.6" fill="rgba(255,255,255,.30)" />
                        <circle cx="58" cy="41" r="2.0" fill="rgba(255,255,255,.24)" />
                        <circle cx="7" cy="47" r="1.8" fill="rgba(255,255,255,.26)" />
                        <circle cx="28" cy="53" r="1.2" fill="rgba(255,255,255,.36)" />
                        <circle cx="47" cy="57" r="2.3" fill="rgba(255,255,255,.20)" />
                      </pattern>
                    </defs>
                    <path fill={`url(#skg-${uid}-${i})`} d={SK_PATH} />
                    <rect width="340" height="182" fill={`url(#${dotPatId})`} clipPath={`url(#${clipId})`} />
                  </svg>
                </span>

                <span className="sk-circle" aria-hidden="true">
                  <span className="sk-circle-ico">
                    <f.Icon strokeWidth={2.2} />
                  </span>
                </span>

                <span className="sk-quarter" aria-hidden="true">
                  <svg viewBox="0 0 340 182" preserveAspectRatio="none">
                    <path d={SK_QUARTER} />
                  </svg>
                  <b>{stepNum}</b>
                </span>

                <span className="sk-copy" dir={isRTL ? "rtl" : "ltr"}>
                  <span className="sk-eyebrow">UDARSY · {stepNum}</span>
                  <h3 className="sk-title">{t(`${f.key}_title`)}</h3>
                  <span className="sk-desc">{t(`${f.key}_desc`)}</span>
                  <span className="sk-actions">
                    <span className="sk-open">{t(`${f.key}_cta`)}</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
