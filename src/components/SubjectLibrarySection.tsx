"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import "./SubjectLibrarySection.css";

// Interlocking modular card geometry (400x220):
// 1) Primary 90°-rotated "L" frame (┌): top arm 40% height (88px), left leg 32% width (128px),
//    24px outer radii, 20px concave inner fillet at (128, 88).
const SL_L_PATH = [
  "M 24 0",
  "L 376 0",
  "A 24 24 0 0 1 400 24",
  "L 400 64",
  "A 24 24 0 0 1 376 88",
  "L 148 88",
  "A 20 20 0 0 0 128 108",
  "L 128 196",
  "A 24 24 0 0 1 104 220",
  "L 24 220",
  "A 24 24 0 0 1 0 196",
  "L 0 24",
  "A 24 24 0 0 1 24 0",
  "Z",
].join(" ");

type FeatureRow = {
  key: "card1" | "card2" | "card3" | "card4";
  icon: string;
};

type ParticleShape = "circle" | "rect" | "diamond" | "triangle" | "ring";

type LParticle = {
  shape: ParticleShape;
  x: number;
  y: number;
  size: number;
  color: string;
  animIdx: number;
  dur: number;
  delay: number;
};

const SHAPES: ParticleShape[] = ["circle", "rect", "diamond", "triangle"];
const PARTICLE_COLORS_DARK = [
  "rgba(167, 243, 208, 0.48)",
  "rgba(110, 231, 183, 0.42)",
  "rgba(255, 255, 255, 0.34)",
  "rgba(134, 239, 172, 0.44)",
];

const PARTICLE_COLORS_LIGHT = [
  "rgba(58, 170, 106, 0.30)",
  "rgba(30, 122, 70, 0.24)",
  "rgba(23, 73, 47, 0.20)",
  "rgba(58, 170, 106, 0.22)",
];

function generateCardParticles(shape: ParticleShape, isInverted: boolean, count = 12): LParticle[] {
  const palette = isInverted ? PARTICLE_COLORS_LIGHT : PARTICLE_COLORS_DARK;
  const list: LParticle[] = [];
  for (let idx = 0; idx < count; idx++) {
    // ~60% in top arm (0..390 x 8..80), ~40% in left leg (10..118 x 92..210)
    const inArm = idx < Math.ceil(count * 0.6);
    const x = inArm ? 14 + Math.random() * 372 : 12 + Math.random() * 104;
    const y = inArm ? 10 + Math.random() * 68 : 94 + Math.random() * 114;
    list.push({
      shape,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      size: Math.round((1.6 + Math.random() * 1.6) * 10) / 10,
      color: palette[Math.floor(Math.random() * palette.length)],
      animIdx: 1 + Math.floor(Math.random() * 8),
      dur: Math.round((4.2 + Math.random() * 4.3) * 10) / 10,
      delay: -Math.round(Math.random() * 8 * 10) / 10,
    });
  }
  return list;
}

const FEATURES: FeatureRow[] = [
  { key: "card1", icon: "/stats/Curriculum.webp" },
  { key: "card2", icon: "/stats/AI%20tutoring.webp" },
  { key: "card3", icon: "/stats/Track%20progress.webp" },
  { key: "card4", icon: "/stats/Trusted%20community.webp" },
];

export function SubjectLibrarySection() {
  const t = useTranslations("SubjectCards");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const uid = useId().replace(/:/g, "");

  const rootRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [cardParticles, setCardParticles] = useState<LParticle[][]>([]);

  useEffect(() => {
    setCardParticles(FEATURES.map((_, i) => generateCardParticles(SHAPES[i % SHAPES.length], i % 2 === 1, 12)));

    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.05, rootMargin: "40px 0px" },
    );
    io.observe(el);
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
            <span className="sl-badge">
              <svg
                className="sl-badge__star"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3l2.5 5.5L20 9.5l-4 4 1 5.5L12 16.5 7 19l1-5.5-4-4 5.5-1L12 3z" />
              </svg>
              {t("badge")}
            </span>

            <h2 className="sl-headline">
              <span>{t("headline_a")}</span>
              <span className="sl-headline__accent">{t("headline_b")}</span>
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

        <div className="sl-grid">
          {FEATURES.map((f, i) => {
            const isInv = i % 2 === 1;
            const gradLId = `sl-lgrad-${uid}-${i}`;
            const gradNId = `sl-ngrad-${uid}-${i}`;
            const clipLId = `sl-lclip-${uid}-${i}`;
            const patId = `sl-pat-${uid}-${i}`;
            const texStroke = isInv ? "rgba(167, 243, 208, 0.14)" : "rgba(58, 170, 106, 0.12)";
            const texDot1 = isInv ? "rgba(167, 243, 208, 0.22)" : "rgba(58, 170, 106, 0.18)";
            const texDot2 = isInv ? "rgba(167, 243, 208, 0.12)" : "rgba(58, 170, 106, 0.11)";
            return (
              <article className={`sl-card${isInv ? " sl-card--inv" : ""}`} key={f.key}>
                {/* 400x220 Orthographic interlocking L-frame + nested rectangle */}
                <svg
                  className="sl-card__svg"
                  viewBox="0 0 400 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={gradLId} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={isInv ? "#ffffff" : "#17492f"} />
                      <stop offset="100%" stopColor={isInv ? "#f5faf7" : "#1e613e"} />
                    </linearGradient>
                    <linearGradient id={gradNId} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={isInv ? "#17492f" : "#ffffff"} />
                      <stop offset="100%" stopColor={isInv ? "#1e613e" : "#ffffff"} />
                    </linearGradient>
                    <clipPath id={clipLId}>
                      <path d={SL_L_PATH} />
                    </clipPath>

                    {/* Unique subtle texture per nested card */}
                    {i === 0 && (
                      <pattern id={patId} width="14" height="14" patternUnits="userSpaceOnUse">
                        <path d="M 14 0 L 0 0 0 14" fill="none" stroke={texStroke} strokeWidth="1" />
                      </pattern>
                    )}
                    {i === 1 && (
                      <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
                        <circle cx="2.5" cy="2.5" r="1.1" fill={texDot1} />
                        <circle cx="7.5" cy="7.5" r="0.8" fill={texDot2} />
                      </pattern>
                    )}
                    {i === 2 && (
                      <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                        <line x1="0" y1="0" x2="0" y2="10" stroke={texStroke} strokeWidth="1.2" />
                      </pattern>
                    )}
                    {i === 3 && (
                      <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
                        <circle cx="9" cy="9" r="6" fill="none" stroke={texStroke} strokeWidth="1" />
                      </pattern>
                    )}
                  </defs>

                  {/* 1. Primary 90-degree rotated "L" frame (┌) */}
                  <path
                    d={SL_L_PATH}
                    fill={`url(#${gradLId})`}
                    stroke={isInv ? "rgba(26, 58, 42, 0.14)" : "rgba(58, 170, 106, 0.28)"}
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Bouncing multi-shape particles clipped strictly inside the L-shape */}
                  <g clipPath={`url(#${clipLId})`}>
                    {(cardParticles[i] ?? []).map((p, pIdx) => {
                      const cls = `sl-pt sl-pt--${p.animIdx}`;
                      const st = {
                        animationDuration: `${p.dur}s`,
                        animationDelay: `${p.delay}s`,
                      };
                      if (p.shape === "rect") {
                        return (
                          <rect
                            key={pIdx}
                            className={cls}
                            x={p.x - p.size}
                            y={p.y - p.size * 0.7}
                            width={p.size * 2}
                            height={p.size * 1.4}
                            rx="0.8"
                            fill={p.color}
                            style={st}
                          />
                        );
                      }
                      if (p.shape === "diamond") {
                        return (
                          <polygon
                            key={pIdx}
                            className={cls}
                            points={`${p.x},${p.y - p.size} ${p.x + p.size},${p.y} ${p.x},${p.y + p.size} ${p.x - p.size},${p.y}`}
                            fill={p.color}
                            style={st}
                          />
                        );
                      }
                      if (p.shape === "triangle") {
                        return (
                          <polygon
                            key={pIdx}
                            className={cls}
                            points={`${p.x},${p.y - p.size} ${p.x + p.size},${p.y + p.size * 0.8} ${p.x - p.size},${p.y + p.size * 0.8}`}
                            fill={p.color}
                            style={st}
                          />
                        );
                      }
                      if (p.shape === "ring") {
                        return (
                          <circle
                            key={pIdx}
                            className={cls}
                            cx={p.x}
                            cy={p.y}
                            r={p.size}
                            fill="none"
                            stroke={p.color}
                            strokeWidth="0.9"
                            style={st}
                          />
                        );
                      }
                      return (
                        <circle
                          key={pIdx}
                          className={cls}
                          cx={p.x}
                          cy={p.y}
                          r={p.size}
                          fill={p.color}
                          style={st}
                        />
                      );
                    })}
                  </g>

                  {/* Animated contour trace around the L-frame */}
                  <path
                    className="sl-card__trace"
                    d={SL_L_PATH}
                    pathLength={100}
                    fill="none"
                    stroke="#5cc88a"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* 2. Smaller nested rectangle (10px gap: x=138, y=98, w=262, h=122, r=18) */}
                  <rect
                    className="sl-card__nested"
                    x="138"
                    y="98"
                    width="262"
                    height="122"
                    rx="18"
                    ry="18"
                    fill={`url(#${gradNId})`}
                    stroke={isInv ? "rgba(58, 170, 106, 0.30)" : "rgba(26, 58, 42, 0.14)"}
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Texture overlay inside the nested rectangle */}
                  <rect
                    x="138"
                    y="98"
                    width="262"
                    height="122"
                    rx="18"
                    ry="18"
                    fill={`url(#${patId})`}
                    pointerEvents="none"
                  />
                </svg>

                {/* Top arm content: icon + title */}
                <div className="sl-card__arm">
                  <span className="sl-card__icon-wrap" aria-hidden="true">
                    <Image
                      src={f.icon}
                      alt=""
                      width={72}
                      height={72}
                      className="sl-card__icon-img"
                    />
                  </span>
                  <h3 className="sl-card__title">{t(`${f.key}_title`)}</h3>
                </div>

                {/* Left leg content: bold step index + signal bars */}
                <div className="sl-card__leg" aria-hidden="true">
                  <span className="sl-card__index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="sl-card__leg-bars">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>

                {/* Nested rectangle content: description + subtle action arrow */}
                <div className="sl-card__body">
                  <p className="sl-card__desc">{t(`${f.key}_desc`)}</p>
                  <span className="sl-card__arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="M13 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}