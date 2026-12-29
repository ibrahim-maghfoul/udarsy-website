"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

const STROKE_PATHS = [
  "M -28 -18 C -8 -24, 6 -4, 14 22",
  "M 42 -22 C 24 -10, 18 8, 12 24",
  "M -18 32 C 0 22, 12 14, 26 10",
];

export function HeroLiteraryWord({
  words,
  startDelay = 0.32,
}: {
  words: string[];
  startDelay?: number;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;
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
  }, [words.length, startDelay]);

  const word = words[index] ?? words[0] ?? "";
  const baseDelay = index === 0 ? startDelay : 0.04;

  // Arabic script is cursive/connected — reveal the word right-to-left with sweeping calligraphic lines
  if (isAr) {
    return (
      <span key={`${index}-${word}`} className="hero__headline-accent hero__literary hero__literary--ar">
        <span
          className="hero__literary-reveal-ar"
          style={{ animationDelay: `${baseDelay + 0.06}s` }}
        >
          {word}
        </span>
        <svg className="hero__literary-ar-lines" viewBox="0 0 240 80" aria-hidden="true">
          <path
            d="M 230 16 C 170 4, 110 56, 12 36"
            pathLength={1}
            className="hero__fly-stroke"
            style={{ animationDelay: `${baseDelay}s` }}
          />
          <path
            d="M 220 58 C 150 68, 84 14, 18 48"
            pathLength={1}
            className="hero__fly-stroke"
            style={{ animationDelay: `${baseDelay + 0.1}s` }}
          />
          <path
            d="M 236 34 C 165 24, 95 42, 6 24"
            pathLength={1}
            className="hero__fly-stroke"
            style={{ animationDelay: `${baseDelay + 0.2}s` }}
          />
        </svg>
      </span>
    );
  }

  const letters = Array.from(word);
  // Keep total word reveal brisk (~0.55s) so each 1.5s cycle has a clean readable hold
  const step = Math.min(0.085, 0.52 / Math.max(letters.length, 1));

  return (
    <span key={`${index}-${word}`} className="hero__headline-accent hero__literary" aria-label={word}>
      {letters.map((ch, idx) => {
        const delay = baseDelay + idx * step;
        return (
          <span key={`${ch}-${idx}`} className="hero__letter-slot" aria-hidden="true">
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
            <span
              className="hero__letter-glyph"
              style={{ animationDelay: `${delay + 0.06}s` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          </span>
        );
      })}
    </span>
  );
}
