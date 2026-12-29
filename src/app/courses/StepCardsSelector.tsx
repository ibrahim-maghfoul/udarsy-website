"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLocale } from "next-intl";
import {
  getSchools,
  getLevels,
  getGuidances,
  getSubjects,
  prefetchLevels,
  prefetchGuidances,
  prefetchLessons,
  subjectSlug,
  curriculumPath,
} from "@/services/data";
import { CoursesPatternBg } from "./CoursesPatternBg";

type OptionItem = { id: string; _id?: string; title: string; slug?: string };

interface StepCardBoxProps {
  step: number;
  displayNumber: number;
  title: string;
  options: OptionItem[];
  loading: boolean;
  selectedId?: string;
  isLast: boolean;
  onPick: (item: OptionItem) => void;
  onRewind: () => void;
  onCardRef?: (el: HTMLElement | null) => void;
}

function StepCardBox({
  step,
  displayNumber,
  title,
  options,
  loading,
  selectedId,
  isLast,
  onPick,
  onRewind,
  onCardRef,
}: StepCardBoxProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const hasScrolledRef = useRef(false);
  // When a card is no longer the active last card, slim its width down on desktop
  const cardWidth = isLast
    ? (step === 0 ? 280 : step === 1 ? 260 : 300)
    : (step === 0 ? 186 : step === 1 ? 196 : 220);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: cardWidth, h: 0 });
  const [active, setActive] = useState(false);

  const measure = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (w > 0 && h > 0) setDims({ w, h });
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setActive(true);
      measure();
    });
    const el = cardRef.current;
    const ro = typeof ResizeObserver !== "undefined" && el ? new ResizeObserver(measure) : null;
    if (ro && el) ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [measure]);

  // Auto-scroll ONCE after fetched options finish rendering so layout never bounces or glitches
  useEffect(() => {
    if (displayNumber <= 1 || loading || !isLast || options.length === 0 || hasScrolledRef.current) return;
    hasScrolledRef.current = true;
    let raf2 = 0;
    const t = window.setTimeout(() => {
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          slotRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "center",
          });
        });
      });
      return () => cancelAnimationFrame(raf1);
    }, 240);
    return () => {
      window.clearTimeout(t);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [displayNumber, loading, isLast, options.length]);

  const { w, h } = dims;
  const m = h / 2;

  return (
    <div
      ref={slotRef}
      style={{ "--card-w": `${cardWidth}px` } as React.CSSProperties}
      className={`sc-slot ${active ? "on" : ""} ${isLast ? "sc-slot--last" : ""}`}
    >
      <section
        ref={(el) => {
          cardRef.current = el;
          onCardRef?.(el);
        }}
        className="sc-card"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button") || isLast) return;
          onRewind();
        }}
      >
        <span className="sc-bg-num" aria-hidden="true">
          {String(displayNumber).padStart(2, "0")}
        </span>
        <h2>{title}</h2>

        {loading ? (
          <div className="space-y-2 mt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="sc-skeleton" />
            ))}
          </div>
        ) : options.length === 0 ? (
          <p className="text-xs text-[#617268] py-4">Nothing found.</p>
        ) : (
          <div className="sc-btn-list">
            {options.map((item, idx) => (
              <button
                key={item.id || item._id || idx}
                type="button"
                className="sc-opt-btn"
                aria-pressed={selectedId === (item.id || item._id)}
                style={{ "--i": idx } as React.CSSProperties}
                onClick={() => onPick(item)}
              >
                <span className="min-w-0 flex-1 leading-snug">{item.title}</span>
              </button>
            ))}
          </div>
        )}

        {dims.h > 0 && (
          <svg width={w} height={h} aria-hidden="true">
            <path
              pathLength={1}
              d={`M1 ${m}V20A19 19 0 0 1 20 1H${w - 20}A19 19 0 0 1 ${w - 1} 20V${m}`}
            />
            <path
              pathLength={1}
              d={`M1 ${m}V${h - 20}A19 19 0 0 0 20 ${h - 1}H${w - 20}A19 19 0 0 0 ${w - 1} ${h - 20}V${m}`}
            />
          </svg>
        )}
      </section>
    </div>
  );
}

const STEP_COPY: Record<string, { heading: string; labels: [string, string, string, string]; titles: [string, string, string, string] }> = {
  en: {
    heading: "What do you want to study?",
    labels: ["Cycle", "Grade", "Stream", "Subject"],
    titles: ["Choose your cycle", "Choose your grade", "Choose your stream", "Choose a subject"],
  },
  fr: {
    heading: "Que voulez-vous étudier ?",
    labels: ["Cycle", "Niveau", "Filière", "Matière"],
    titles: ["Choisir le cycle", "Choisir le niveau", "Choisir la filière", "Choisir une matière"],
  },
  ar: {
    heading: "ماذا تريد أن تدرس؟",
    labels: ["السلك", "المستوى", "الشعبة", "المادة"],
    titles: ["اختر السلك", "اختر المستوى", "اختر الشعبة", "اختر المادة"],
  },
};

export function StepCardsSelector({ onComplete }: { onComplete: (url: string, title: string) => void }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const copy = STEP_COPY[locale] ?? STEP_COPY.fr;

  const [schools, setSchools] = useState<OptionItem[]>([]);
  const [levels, setLevels] = useState<OptionItem[]>([]);
  const [guidances, setGuidances] = useState<OptionItem[]>([]);
  const [subjects, setSubjects] = useState<OptionItem[]>([]);

  const [loadingStep, setLoadingStep] = useState<number | null>(0);
  const [pickedSchool, setPickedSchool] = useState<OptionItem | null>(null);
  const [pickedLevel, setPickedLevel] = useState<OptionItem | null>(null);
  const [pickedGuidance, setPickedGuidance] = useState<OptionItem | null>(null);
  const [implicitGuidance, setImplicitGuidance] = useState(false);

  useEffect(() => {
    setLoadingStep(0);
    getSchools()
      .then((res) => {
        const sorted = [...res].sort((a, b) => {
          const pri = (s: string) => {
            const l = s.toLowerCase();
            if (l.includes("prim") || l.includes("ابتدا")) return 0;
            if (l.includes("coll") || l.includes("إعدا")) return 1;
            if (l.includes("lyc") || l.includes("ثانو")) return 2;
            return 3;
          };
          return pri(a.title) - pri(b.title);
        });
        setSchools(sorted);
        sorted.forEach((s) => prefetchLevels(s.id));
      })
      .finally(() => setLoadingStep(null));
  }, []);

  const handlePickSchool = async (school: OptionItem) => {
    setPickedSchool(school);
    setPickedLevel(null);
    setPickedGuidance(null);
    setImplicitGuidance(false);
    setLevels([]);
    setGuidances([]);
    setSubjects([]);
    setLoadingStep(1);
    try {
      const res = await getLevels(school.id);
      const sorted = [...res].sort((a, b) => {
        const pri = (s: string) => {
          const l = s.toLowerCase();
          if (l.includes("tronc")) return 0;
          if (l.includes("1ère") || l.includes("1ere")) return 1;
          if (l.includes("2ème") || l.includes("2eme")) return 2;
          return 3;
        };
        return pri(a.title) - pri(b.title);
      });
      setLevels(sorted);
      sorted.forEach((l) => prefetchGuidances(l.id));
    } finally {
      setLoadingStep(null);
    }
  };

  const handlePickLevel = async (level: OptionItem) => {
    setPickedLevel(level);
    setPickedGuidance(null);
    setImplicitGuidance(false);
    setGuidances([]);
    setSubjects([]);
    setLoadingStep(2);
    try {
      const res = await getGuidances(level.id);
      if (res.length === 1) {
        const g = res[0];
        setPickedGuidance(g);
        setImplicitGuidance(true);
        setLoadingStep(3);
        const subs = await getSubjects(g.id);
        setSubjects(subs);
      } else {
        setGuidances(res);
      }
    } finally {
      setLoadingStep(null);
    }
  };

  const handlePickGuidance = async (guidance: OptionItem) => {
    setPickedGuidance(guidance);
    setImplicitGuidance(false);
    setSubjects([]);
    setLoadingStep(3);
    try {
      const subs = await getSubjects(guidance.id);
      setSubjects(subs);
    } finally {
      setLoadingStep(null);
    }
  };

  const handlePickSubject = (subj: OptionItem) => {
    if (!pickedSchool || !pickedLevel || !pickedGuidance) return;
    const subjId = subj._id || subj.id;
    prefetchLessons(subjId);
    const url = curriculumPath({
      school: { _id: pickedSchool.id, title: pickedSchool.title, slug: subjectSlug(pickedSchool.title) },
      level: { _id: pickedLevel.id, title: pickedLevel.title, slug: subjectSlug(pickedLevel.title) },
      guidance: {
        _id: pickedGuidance.id,
        title: pickedGuidance.title,
        slug: subjectSlug(pickedGuidance.title),
        implicit: implicitGuidance,
      },
      subject: { _id: subjId, title: subj.title, slug: subj.slug ?? subjectSlug(subj.title) },
    });
    onComplete(url, subj.title);
  };

  // Determine visible cards in order
  const cards: Array<{
    key: string;
    step: number;
    title: string;
    options: OptionItem[];
    loading: boolean;
    selectedId?: string;
    onPick: (item: OptionItem) => void;
    onRewind: () => void;
  }> = [
    {
      key: "school",
      step: 0,
      title: copy.titles[0],
      options: schools,
      loading: loadingStep === 0,
      selectedId: pickedSchool?.id,
      onPick: handlePickSchool,
      onRewind: () => {
        setPickedSchool(null);
        setPickedLevel(null);
        setPickedGuidance(null);
        setLevels([]);
        setGuidances([]);
        setSubjects([]);
      },
    },
  ];

  if (pickedSchool) {
    cards.push({
      key: `level-${pickedSchool.id}`,
      step: 1,
      title: copy.titles[1],
      options: levels,
      loading: loadingStep === 1,
      selectedId: pickedLevel?.id,
      onPick: handlePickLevel,
      onRewind: () => {
        setPickedLevel(null);
        setPickedGuidance(null);
        setGuidances([]);
        setSubjects([]);
      },
    });
  }

  if (pickedLevel && !implicitGuidance) {
    cards.push({
      key: `guidance-${pickedLevel.id}`,
      step: 2,
      title: copy.titles[2],
      options: guidances,
      loading: loadingStep === 2,
      selectedId: pickedGuidance?.id,
      onPick: handlePickGuidance,
      onRewind: () => {
        setPickedGuidance(null);
        setSubjects([]);
      },
    });
  }

  if (pickedGuidance) {
    cards.push({
      key: `subject-${pickedGuidance.id}`,
      step: 3,
      title: copy.titles[3],
      options: subjects,
      loading: loadingStep === 3,
      onPick: handlePickSubject,
      onRewind: () => {},
    });
  }

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [connectors, setConnectors] = useState<Array<{ id: string; topD: string; botD: string }>>([]);
  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const measureConnectors = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const next: Array<{ id: string; topD: string; botD: string }> = [];

    for (let i = 1; i < cards.length; i++) {
      const prevEl = cardRefs.current[i - 1];
      const currEl = cardRefs.current[i];
      if (!prevEl || !currEl) continue;
      const a = prevEl.getBoundingClientRect();
      const b = currEl.getBoundingClientRect();

      if (isMobile) {
        // Mobile vertical stack: straight orthogonal lines on left-middle & right-middle
        const axL = a.left - cRect.left;
        const ayL = a.top - cRect.top + a.height / 2;
        const bxL = b.left - cRect.left;
        const byL = b.top - cRect.top + b.height / 2;

        const axR = a.right - cRect.left;
        const ayR = a.top - cRect.top + a.height / 2;
        const bxR = b.right - cRect.left;
        const byR = b.top - cRect.top + b.height / 2;

        const out = 18;
        next.push({
          id: `${cards[i - 1].key}-${cards[i].key}`,
          topD: `M ${axL.toFixed(1)} ${ayL.toFixed(1)} L ${(axL - out).toFixed(1)} ${ayL.toFixed(1)} L ${(bxL - out).toFixed(1)} ${byL.toFixed(1)} L ${bxL.toFixed(1)} ${byL.toFixed(1)}`,
          botD: `M ${axR.toFixed(1)} ${ayR.toFixed(1)} L ${(axR + out).toFixed(1)} ${ayR.toFixed(1)} L ${(bxR + out).toFixed(1)} ${byR.toFixed(1)} L ${bxR.toFixed(1)} ${byR.toFixed(1)}`,
        });
      } else {
        // Desktop horizontal row: straight orthogonal lines from top-middle -> top-middle & bottom-middle -> bottom-middle
        const axTop = a.left - cRect.left + a.width / 2;
        const ayTop = a.top - cRect.top;
        const bxTop = b.left - cRect.left + b.width / 2;
        const byTop = b.top - cRect.top;

        const axBot = a.left - cRect.left + a.width / 2;
        const ayBot = a.bottom - cRect.top;
        const bxBot = b.left - cRect.left + b.width / 2;
        const byBot = b.bottom - cRect.top;

        const stepY = 22;
        const topRailY = Math.min(ayTop, byTop) - stepY;
        const botRailY = Math.max(ayBot, byBot) + stepY;
        next.push({
          id: `${cards[i - 1].key}-${cards[i].key}`,
          topD: `M ${axTop.toFixed(1)} ${ayTop.toFixed(1)} L ${axTop.toFixed(1)} ${topRailY.toFixed(1)} L ${bxTop.toFixed(1)} ${topRailY.toFixed(1)} L ${bxTop.toFixed(1)} ${byTop.toFixed(1)}`,
          botD: `M ${axBot.toFixed(1)} ${ayBot.toFixed(1)} L ${axBot.toFixed(1)} ${botRailY.toFixed(1)} L ${bxBot.toFixed(1)} ${botRailY.toFixed(1)} L ${bxBot.toFixed(1)} ${byBot.toFixed(1)}`,
        });
      }
    }

    setContainerSize({ w: cRect.width, h: cRect.height });
    setConnectors(next);
  }, [cards]);

  useEffect(() => {
    const t0 = window.setTimeout(measureConnectors, 40);
    const t1 = window.setTimeout(measureConnectors, 320);
    const t2 = window.setTimeout(measureConnectors, 650);
    window.addEventListener("resize", measureConnectors, { passive: true });
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", measureConnectors);
    };
  }, [measureConnectors]);

  // Only shrink a card AFTER the next card has actually appeared with content (not while still loading).
  const isCardActive = (idx: number) => {
    if (idx === cards.length - 1) return true;
    const next = cards[idx + 1];
    return idx === cards.length - 2 && next.loading && next.options.length === 0;
  };

  const pathPills = implicitGuidance
    ? [pickedSchool?.title, pickedLevel?.title, undefined]
    : [pickedSchool?.title, pickedLevel?.title, pickedGuidance?.title, undefined];
  const pathLabels = implicitGuidance
    ? [copy.labels[0], copy.labels[1], copy.labels[3]]
    : copy.labels;

  return (
    <div className="relative min-h-screen flex flex-col justify-start md:justify-center items-center pt-8 md:pt-28 pb-20 overflow-x-clip" dir={isAr ? "rtl" : "ltr"}>
      <CoursesPatternBg />
      <header className="relative z-10 text-center px-4 pb-2 shrink-0 w-full max-w-2xl mx-auto">
        <h1 className="text-[clamp(24px,4vw,34px)] font-bold tracking-[-0.02em] text-[#14261a] mb-3.5">
          {copy.heading}
        </h1>
        <ol className="flex flex-wrap justify-center gap-2 list-none p-0 m-0">
          {pathLabels.map((lbl, idx) => {
            const val = pathPills[idx];
            return (
              <li key={lbl} className={`sc-path-pill ${val ? "done" : ""}`}>
                {val || lbl}
              </li>
            );
          })}
        </ol>
      </header>

      <div className="relative z-10 w-full md:overflow-x-auto [&::-webkit-scrollbar]:hidden flex items-center justify-center">
        <div id="sc-steps" ref={containerRef} className="relative" dir="ltr">
          {connectors.length > 0 && containerSize.w > 0 && (
            <svg
              className="sc-arc-svg"
              viewBox={`0 0 ${containerSize.w} ${containerSize.h}`}
              aria-hidden="true"
            >
              {connectors.map((c) => (
                <g key={c.id}>
                  <path d={c.topD} pathLength={1} className="sc-arc-line" />
                  <path d={c.topD} pathLength={1} className="sc-arc-dash" />
                  <path d={c.botD} pathLength={1} className="sc-arc-line" />
                  <path d={c.botD} pathLength={1} className="sc-arc-dash" />
                </g>
              ))}
            </svg>
          )}
          {cards.map((c, idx) => (
            <StepCardBox
              key={c.key}
              step={c.step}
              displayNumber={idx + 1}
              title={c.title}
              options={c.options}
              loading={c.loading}
              selectedId={c.selectedId}
              isLast={isCardActive(idx)}
              onPick={c.onPick}
              onRewind={c.onRewind}
              onCardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
