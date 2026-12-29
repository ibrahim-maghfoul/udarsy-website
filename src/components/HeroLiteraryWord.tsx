"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

const STROKE_PATHS = [
  "M -28 -18 C -8 -24, 6 -4, 14 22",
  "M 42 -22 C 24 -10, 18 8, 12 24",
  "M -18 32 C 0 22, 12 14, 26 10",
];

// Arabic letters that connect to the previous (right) letter, but NOT to the next (left) letter.
const AR_RIGHT_ONLY = new Set(["ا", "أ", "إ", "آ", "ة", "د", "ذ", "ر", "ز", "و", "ؤ", "ى", "ء"]);
const AR_NON_JOINING = new Set(["ء"]);
// Match actual Arabic letters only — exclude Arabic punctuation (، ؛ ؟) so ending letters never get a stray ZWJ.
const AR_RANGE = /[\u0621-\u064A\u0671-\u06D3]/;

/**
 * Wraps an isolated Arabic letter with Zero-Width Joiners (\u200D) so browsers
 * render the proper connected initial/medial/final glyph shape even when each
 * letter lives inside its own animation slot <span>.
 */
function shapeArabicSlot(letters: string[], idx: number): string {
  const ch = letters[idx];
  if (!AR_RANGE.test(ch) || AR_NON_JOINING.has(ch)) return ch;
  const prev = idx > 0 ? letters[idx - 1] : "";
  const next = idx < letters.length - 1 ? letters[idx + 1] : "";
  const joinRight = prev !== "" && AR_RANGE.test(prev) && !AR_RIGHT_ONLY.has(prev) && !AR_NON_JOINING.has(prev);
  const joinLeft = next !== "" && AR_RANGE.test(next) && !AR_RIGHT_ONLY.has(ch) && !AR_NON_JOINING.has(next);
  return `${joinRight ? "\u200D" : ""}${ch}${joinLeft ? "\u200D" : ""}`;
}

export function HeroLiteraryWord({
  words,
  startDelay = 0.32,
  triggerOnView = false,
  className = "",
}: {
  words: string[];
  startDelay?: number;
  triggerOnView?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const rootRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(!triggerOnView);

  // Wait for full page load before starting hero word cycle or animations.
  // Always start as false so SSR and the initial client hydration match.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const markReady = () => {
      setLoaded(true);
      document.getElementById("lab-hero")?.classList.add("hero--ready");
    };
    if (document.readyState === "complete") {
      markReady();
      return;
    }
    window.addEventListener("load", markReady, { once: true });
    return () => window.removeEventListener("load", markReady);
  }, []);

  // Optional viewport-centered trigger (e.g. "Stick with it.")
  useEffect(() => {
    if (!triggerOnView || active) return;
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          obs.disconnect();
        }
      },
      { threshold: 0.5, rootMargin: "-12% 0px -12% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [triggerOnView, active]);

  useEffect(() => {
    if (words.length <= 1 || !loaded || !active) return;
    let iv: ReturnType<typeof setInterval> | null = null;
    const starter = window.setTimeout(() => {
      iv = setInterval(() => {
        setIndex((prev) => (prev + 1) % words.length);
      }, 1500);
    }, startDelay * 1000);

    return () => {
      window.clearTimeout(starter);
      if (iv) clearInterval(iv);
    };
  }, [words.length, startDelay, loaded, active]);

  const word = words[index] ?? words[0] ?? "";
  const baseDelay = index === 0 ? startDelay : 0.04;
  const shouldAnimate = loaded && active;

  const letters = Array.from(word);
  // Keep total word reveal brisk (~0.55s) so each 1.5s cycle has a clean readable hold
  const step = Math.min(0.085, 0.52 / Math.max(letters.length, 1));

  return (
    <span
      ref={rootRef}
      key={`${index}-${word}`}
      className={`hero__headline-accent hero__literary ${isAr ? "hero__literary--ar" : ""} ${className}`}
      aria-label={word}
    >
      {letters.map((ch, idx) => {
        const delay = baseDelay + idx * step;
        return (
          <span key={`${ch}-${idx}`} className="hero__letter-slot" aria-hidden="true">
            {shouldAnimate && (
              <svg className="hero__letter-lines" viewBox="-20 -20 68 68" aria-hidden="true">
                {STROKE_PATHS.map((d, si) => (
                  <path
                    key={si}
                    d={d}
                    pathLength={1}
                    className="hero__fly-stroke"
                    style={{ animationDelay: `${delay + si * 0.03}s` }}
                  />
                ))}
              </svg>
            )}
            <span
              className="hero__letter-glyph"
              style={{
                animationDelay: `${delay + 0.06}s`,
                animationPlayState: shouldAnimate ? "running" : "paused",
              }}
            >
              {ch === " " ? "\u00A0" : isAr ? shapeArabicSlot(letters, idx) : ch}
            </span>
          </span>
        );
      })}
    </span>
  );
}
