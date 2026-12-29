"use client";

import { useEffect, useId, useRef, useState, useCallback, memo } from "react";
import { useTranslations } from "next-intl";
import { HeroLiteraryWord } from "@/components/HeroLiteraryWord";
import "@/components/LabHero.css";
import {
  BarChart2, MessageSquare, Headphones, BookOpen, Star, Video,
  CloudOff, Users, Compass, Zap, Shield, Globe, TrendingUp,
  Bell, FileText, Heart, Sparkles,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type LucideIcon = React.FC<{ size?: number; color?: string; strokeWidth?: number }>;

type CardDef = {
  id: string;
  texture: string;
  flip: "v" | "h";
  isCenter?: boolean;
  gridColumn: string;
  gridRow: string;
  transformOrigin?: string;
  ring: number; // 0=center, 1=inner, 2=outer
  front: { Icon: LucideIcon; title: string };
  back: { Icon: LucideIcon; title: string; desc: string };
};

// ─── Textures (cached) ───────────────────────────────────────────────────────
const _textureCache = new Map<string, React.CSSProperties>();
function getTexture(name: string, color: string): React.CSSProperties {
  const key = name + "|" + color;
  let cached = _textureCache.get(key);
  if (cached) return cached;
  const s: Record<string, React.CSSProperties> = {
    "t-grid": { backgroundImage: `linear-gradient(${color} 1px,transparent 1px),linear-gradient(90deg,${color} 1px,transparent 1px)`, backgroundSize: "12px 12px" },
    "t-dots": { backgroundImage: `radial-gradient(circle,${color} 1.2px,transparent 1.2px)`, backgroundSize: "8px 8px" },
    "t-rings": { backgroundImage: `radial-gradient(circle,transparent 6px,${color} 6px,${color} 7px,transparent 7px)`, backgroundSize: "16px 16px" },
    "t-dash": { backgroundImage: `repeating-linear-gradient(0deg,transparent,transparent 4px,${color} 4px,${color} 5px)` },
    "t-diagonal": { backgroundImage: `repeating-linear-gradient(45deg,${color},${color} 1px,transparent 1px,transparent 8px)` },
    "t-cross-hatch": { backgroundImage: `repeating-linear-gradient(45deg,${color},${color} 1px,transparent 1px,transparent 7px),repeating-linear-gradient(-45deg,${color},${color} 1px,transparent 1px,transparent 7px)` },
    "t-zigzag": {
      backgroundImage: `linear-gradient(135deg,${color} 25%,transparent 25%), linear-gradient(225deg,${color} 25%,transparent 25%), linear-gradient(315deg,${color} 25%,transparent 25%), linear-gradient(45deg,${color} 25%,transparent 25%)`,
      backgroundPosition: "-8px 0, -8px 0, 0 0, 0 0",
      backgroundSize: "16px 16px"
    },
    "t-waves": { backgroundImage: `repeating-radial-gradient(circle at 0 50%,transparent 0,transparent 5px,${color} 6px,transparent 7px)`, backgroundSize: "13px 13px" },
    "t-hexagons": { backgroundImage: `radial-gradient(circle farthest-side at 0% 50%,transparent 23%,${color} 24%,${color} 26%,transparent 27%,transparent 49%),radial-gradient(circle farthest-side at 100% 50%,transparent 23%,${color} 24%,${color} 26%,transparent 27%)`, backgroundSize: "14px 8px" },
    "t-plus": { backgroundImage: `radial-gradient(circle,${color} 1px,transparent 1px)`, backgroundSize: "10px 10px" },
    "t-checker": { backgroundImage: `linear-gradient(45deg,${color} 25%,transparent 25%,transparent 75%,${color} 75%)`, backgroundSize: "10px 10px" },
    "t-herringbone": { backgroundImage: `repeating-linear-gradient(60deg,${color},${color} 1px,transparent 1px,transparent 10px),repeating-linear-gradient(-60deg,${color},${color} 1px,transparent 1px,transparent 10px)` },
  };
  cached = s[name] || {};
  _textureCache.set(key, cached);
  return cached;
}

const CELL = 82;
const GAP = 6;

// ─── Cards ────────────────────────────────────────────────────────────────────
const ALL_CARDS: CardDef[] = [
  // CENTER
  {
    id: "ctr", ring: 0, texture: "t-cross-hatch", flip: "v", isCenter: true,
    gridColumn: "4", gridRow: "3",
    front: { Icon: Compass, title: "Explore" }, back: { Icon: Compass, title: "All Features", desc: "Click to expand." }
  },

  // INNER RING (ring 1)
  {
    id: "i1", ring: 1, texture: "t-grid", flip: "v", gridColumn: "3/5", gridRow: "2", transformOrigin: "bottom center",
    front: { Icon: BarChart2, title: "Analytics" }, back: { Icon: BarChart2, title: "Your Progress", desc: "Track every win." }
  },
  {
    id: "i2", ring: 1, texture: "t-dots", flip: "h", gridColumn: "5", gridRow: "2/4", transformOrigin: "center left",
    front: { Icon: MessageSquare, title: "Messages" }, back: { Icon: MessageSquare, title: "Inbox", desc: "Chat with mentors." }
  },
  {
    id: "i3", ring: 1, texture: "t-diagonal", flip: "h", gridColumn: "3", gridRow: "3/5", transformOrigin: "center right",
    front: { Icon: Headphones, title: "Support" }, back: { Icon: Headphones, title: "24/7 Help", desc: "We are always here." }
  },
  {
    id: "i4", ring: 1, texture: "t-waves", flip: "v", gridColumn: "4/6", gridRow: "4", transformOrigin: "top center",
    front: { Icon: BookOpen, title: "Courses" }, back: { Icon: BookOpen, title: "Full Library", desc: "1,200+ lessons." }
  },

  // OUTER RING (ring 2)
  {
    id: "oTOP", ring: 2, texture: "t-rings", flip: "v", gridColumn: "2/6", gridRow: "1",
    front: { Icon: Star, title: "Premium" }, back: { Icon: Star, title: "Unlock More", desc: "Exclusive resources." }
  },
  {
    id: "oRA", ring: 2, texture: "t-zigzag", flip: "h", gridColumn: "6", gridRow: "1/5",
    front: { Icon: Video, title: "Live Sessions" }, back: { Icon: Video, title: "Join Live", desc: "Real-time interaction." }
  },
  {
    id: "oBOT", ring: 2, texture: "t-hexagons", flip: "v", gridColumn: "3/7", gridRow: "5",
    front: { Icon: CloudOff, title: "Offline Mode" }, back: { Icon: CloudOff, title: "Save Data", desc: "Learn anywhere." }
  },
  {
    id: "oLA", ring: 2, texture: "t-dash", flip: "h", gridColumn: "2", gridRow: "2/6",
    front: { Icon: Users, title: "Community" }, back: { Icon: Users, title: "Discussion", desc: "Talk with peers." }
  },
  {
    id: "oTL", ring: 2, texture: "t-checker", flip: "v", gridColumn: "1", gridRow: "1/3",
    front: { Icon: Zap, title: "Quick Start" }, back: { Icon: Zap, title: "Shortcuts", desc: "Launch anything fast." }
  },
  {
    id: "oLM", ring: 2, texture: "t-plus", flip: "h", gridColumn: "1", gridRow: "3",
    front: { Icon: Shield, title: "Security" }, back: { Icon: Shield, title: "Protected", desc: "Your data is safe." }
  },
  {
    id: "oBL", ring: 2, texture: "t-herringbone", flip: "v", gridColumn: "1", gridRow: "4/6",
    front: { Icon: Globe, title: "Languages" }, back: { Icon: Globe, title: "Worldwide", desc: "20+ languages." }
  },
  {
    id: "oTR", ring: 2, texture: "t-diagonal", flip: "v", gridColumn: "7", gridRow: "1/3",
    front: { Icon: Bell, title: "Notifications" }, back: { Icon: Bell, title: "Alerts", desc: "Never miss a beat." }
  },
  {
    id: "oRM", ring: 2, texture: "t-grid", flip: "h", gridColumn: "7", gridRow: "3",
    front: { Icon: TrendingUp, title: "Leaderboard" }, back: { Icon: TrendingUp, title: "Rankings", desc: "Compete & rise." }
  },
  {
    id: "oBR", ring: 2, texture: "t-dots", flip: "v", gridColumn: "7", gridRow: "4/6",
    front: { Icon: FileText, title: "Certificates" }, back: { Icon: FileText, title: "Your Certs", desc: "Download & share." }
  },
];

const OUTER_CARDS = ALL_CARDS.filter(c => c.ring === 2);
const NON_CENTER_CARDS = ALL_CARDS.filter(c => !c.isCenter);
const CENTER_CARD = ALL_CARDS.find(c => c.isCenter)!;

// ─── Slide directions ─────────────────────────────────────────────────────────
const OUTER_SLIDE: Record<string, { hidden: string; visible: string }> = {
  oTOP: { hidden: "translateY(-120%)", visible: "translateY(0)" },
  oRA: { hidden: "translateX(120%)", visible: "translateX(0)" },
  oBOT: { hidden: "translateY(120%)", visible: "translateY(0)" },
  oLA: { hidden: "translateX(-120%)", visible: "translateX(0)" },
  oTL: { hidden: "translate(-120%,-120%)", visible: "translate(0,0)" },
  oLM: { hidden: "translateX(-120%)", visible: "translateX(0)" },
  oBL: { hidden: "translate(-120%,120%)", visible: "translate(0,0)" },
  oTR: { hidden: "translate(120%,-120%)", visible: "translate(0,0)" },
  oRM: { hidden: "translateX(120%)", visible: "translateX(0)" },
  oBR: { hidden: "translate(120%,120%)", visible: "translate(0,0)" },
};

// ─── Spider Circuit ───────────────────────────────────────────────────────────
// 8 lines — pairs share first segments so sine frequencies align on overlap
const CIRCUIT_LINES = [
  // Top pair (shared first segment V300)
  "M720,500 V300 H420 V0",
  "M720,500 V300 H1020 V0",
  // Bottom pair (shared first segment V660)
  "M720,500 V660 H340 V800",
  "M720,500 V660 H1100 V800",
  // Left pair (shared first segment H500)
  "M720,500 H500 V280 H0",
  "M720,500 H500 V700 H0",
  // Right pair (shared first segment H940)
  "M720,500 H940 V280 H1440",
  "M720,500 H940 V700 H1440",
];

const CIRCUIT_NODES = [
  { cx: 720, cy: 500, r: 5.5 }, // center
  { cx: 420, cy: 300, r: 2.5 },
  { cx: 1020, cy: 300, r: 2.5 },
  { cx: 340, cy: 660, r: 2.5 },
  { cx: 1100, cy: 660, r: 2.5 },
  { cx: 500, cy: 280, r: 2.5 },
  { cx: 500, cy: 700, r: 2.5 },
  { cx: 940, cy: 280, r: 2.5 },
  { cx: 940, cy: 700, r: 2.5 },
];


// ─── Keyframes ────────────────────────────────────────────────────────────────
// Injected into <head> once — Chrome ignores @keyframes inside SVG <defs><style>
// pfWave removed: 32 stroke-dashoffset animations caused continuous paint.
// Replaced with pfGlow (opacity only → GPU-composited, zero paint cost).
const PF_STYLE_ID = "pf-circuit-keyframes";
function ensureKeyframes() {
  if (typeof document === "undefined" || document.getElementById(PF_STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = PF_STYLE_ID;
  s.textContent = `
    @keyframes pfDraw { from{stroke-dashoffset:1500} to{stroke-dashoffset:0} }
    @keyframes pfFadeIn { from{opacity:0} to{opacity:0.85} }
  `;
  document.head.appendChild(s);
}

function SpiderCircuit({ active }: { active: boolean }) {
  const uid = useId().replace(/\W/g, "");
  useEffect(() => { ensureKeyframes(); }, []);

  return (
    <svg
      aria-hidden="true"
      className="hidden md:block"
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0,
        opacity: active ? 1 : 0, transition: "opacity 0.35s ease",
      }}
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {CIRCUIT_LINES.map((d, i) => <path key={`d${i}`} id={`${uid}L${i}`} d={d} />)}
      </defs>

      {CIRCUIT_LINES.map((_, i) => {
        const dc = i * 0.04;
        return (
          <use key={`L${i}`} href={`#${uid}L${i}`} fill="none"
            stroke="rgba(0,215,105,0.52)" strokeWidth="1.5"
            style={{
              strokeDasharray: 1500,
              strokeDashoffset: active ? 0 : 1500,
              transition: active
                ? `stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1) ${dc}s`
                : "stroke-dashoffset 0.35s ease",
            }} />
        );
      })}
      {CIRCUIT_NODES.map((n, i) => (
        <circle key={`n${i}`} cx={n.cx} cy={n.cy}
          r={i === 0 ? n.r * 1.4 : n.r}
          fill={i === 0 ? "rgba(0,240,130,0.85)" : "rgba(0,220,120,0.65)"}
          style={{
            opacity: active ? 0.85 : 0,
            transition: active
              ? `opacity 0.4s ease ${i * 0.05 + 0.25}s`
              : "opacity 0.25s ease",
          }} />
      ))}
    </svg>
  );
}

// ─── Countdown ring ───────────────────────────────────────────────────────────
function RingCountdown({ total, current }: { total: number; current: number }) {
  const r = 28, circ = 2 * Math.PI * r, dash = circ * (current / total);
  return (
    <svg width="72" height="72" style={{ position: "absolute", inset: 0, margin: "auto", zIndex: 0, pointerEvents: "none" }}>
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
      <circle cx="36" cy="36" r={r} fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`} transform="rotate(-90 36 36)"
        style={{ transition: "stroke-dasharray 0.85s cubic-bezier(0.4,0,0.2,1)" }} />
    </svg>
  );
}

// ─── Center card ──────────────────────────────────────────────────────────────
function CenterCard({ card, isExpanded, started, onClick }: { card: CardDef; isExpanded: boolean; started: boolean; onClick: () => void }) {
  const t = useTranslations("PlatformFeatures");
  const TOTAL = 3;
  const [count, setCount] = useState(TOTAL);
  const [phase, setPhase] = useState<"counting" | "enjoy" | "collapsed">("counting");
  const hasExpandedOnce = useRef(false);

  useEffect(() => {
    if (isExpanded) { hasExpandedOnce.current = true; setPhase("enjoy"); return; }
    if (!hasExpandedOnce.current) {
      if (started) {
        setCount(TOTAL); setPhase("counting");
        const iv = setInterval(() => setCount(c => { if (c <= 1) { clearInterval(iv); return 0; } return c - 1; }), 1000);
        return () => clearInterval(iv);
      } else {
        setCount(TOTAL); setPhase("counting");
      }
      return;
    }
    setPhase("collapsed");
  }, [isExpanded, started]);

  return (
    <div style={{ gridColumn: card.gridColumn, gridRow: card.gridRow, position: "relative", cursor: "pointer", zIndex: 10 }} onClick={onClick}>
      <div style={{ width: "100%", height: "100%", transform: isExpanded ? "scale(1)" : "scale(0.86)", transformOrigin: "center", transition: "transform 0.7s cubic-bezier(0.4,0,0.2,1)" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 13, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 10, background: "linear-gradient(135deg,#00c471,#009E60)", boxShadow: "0 8px 28px rgba(0,140,70,0.35)" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.15, zIndex: 0, ...getTexture(card.texture, "white") }} />
          {phase === "collapsed" ? (
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <card.front.Icon size={20} color="#fff" strokeWidth={2} />
              <span style={{ fontWeight: 800, fontSize: 9.5, color: "#fff" }}>{t("card_status.expand")}</span>
            </div>
          ) : phase === "counting" ? (
            <>
              <RingCountdown total={TOTAL} current={started ? count : TOTAL} />
              <span key={count} style={{ position: "relative", zIndex: 1, fontSize: 28, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{count}</span>
            </>
          ) : (
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <Heart size={20} color="#fff" strokeWidth={2} fill="rgba(255,255,255,0.35)" />
              <span style={{ fontWeight: 900, fontSize: 12, color: "#fff" }}>{t("card_status.enjoy")}</span>
              <span style={{ fontSize: 7.5, color: "rgba(255,255,255,0.7)" }}>{t("card_status.tap_to_collapse")}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Generic card ─────────────────────────────────────────────────────────────
// Shared constant base style — avoids creating a new object per Card per render
const FACE_BASE: React.CSSProperties = {
  position: "absolute", inset: 0, borderRadius: 13,
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  overflow: "hidden", display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center", textAlign: "center", padding: 10,
};

const Card = memo(function Card({ card, isFlipped, isRevealed, isExpanded, onClick, onMouseEnter, onMouseLeave }: {
  card: CardDef; isFlipped: boolean; isRevealed: boolean; isExpanded: boolean;
  onClick: () => void; onMouseEnter: () => void; onMouseLeave: () => void;
}) {
  const t = useTranslations("PlatformFeatures");
  const isOuter = card.ring === 2;
  const slide = OUTER_SLIDE[card.id];

  const flipAxis = card.flip === "v" ? "rotateX" : "rotateY";
  const cubeDepth = 28;
  const frontTransform = `translateZ(${cubeDepth}px)`;
  const backTransform = card.flip === "v"
    ? `rotateX(-90deg) translateZ(${cubeDepth}px)`
    : `rotateY(90deg) translateZ(${cubeDepth}px)`;
  const flippedRotate = card.flip === "v" ? "rotateX(90deg)" : "rotateY(-90deg)";

  const wrapperStyle: React.CSSProperties = isOuter
    ? {
      gridColumn: card.gridColumn,
      gridRow: card.gridRow,
      opacity: isRevealed ? 1 : 0,
      transform: isRevealed ? slide.visible : slide.hidden,
      pointerEvents: isRevealed ? "all" : "none",
      transition: "transform 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.35s ease",
      willChange: "transform, opacity",
      perspective: "800px",
      position: "relative",
      cursor: "pointer",
    }
    : {
      gridColumn: card.gridColumn,
      gridRow: card.gridRow,
      perspective: "800px",
      position: "relative",
      cursor: "pointer",
    };

  const innerScale: React.CSSProperties = card.ring === 1
    ? { width: "100%", height: "100%", transform: isExpanded ? "scale(1)" : "scale(0.80)", transformOrigin: card.transformOrigin || "center", transition: "transform 0.7s cubic-bezier(0.4,0,0.2,1)", transformStyle: "preserve-3d" }
    : { width: "100%", height: "100%", transformStyle: "preserve-3d" };

  const rotatorStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    height: "100%",
    transformStyle: "preserve-3d",
    transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)",
    transform: isFlipped
      ? `translateZ(-${cubeDepth}px) ${flippedRotate}`
      : `translateZ(-${cubeDepth}px) ${flipAxis}(0deg)`,
    willChange: "transform",
  };

  return (
    <div style={wrapperStyle} onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <div style={innerScale}>
        <div style={rotatorStyle}>
          <div style={{
            ...FACE_BASE,
            background: "#ffffff",
            border: "1px solid rgba(0, 158, 96, 0.28)",
            zIndex: isFlipped ? 1 : 2,
            transform: frontTransform,
            opacity: isFlipped ? 0 : 1,
            transition: "opacity 0.3s ease",
          }}>
            <div style={{ position: "absolute", inset: 0, opacity: 0.05, zIndex: 0, ...getTexture(card.texture, "#009E60") }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative", zIndex: 1 }}>
              <card.front.Icon size={18} color="#009E60" strokeWidth={1.8} />
              <span style={{ fontWeight: 700, fontSize: 9, color: "#003d25", lineHeight: 1.3, letterSpacing: "0.01em" }}>{t(`cards.${card.id}.front`)}</span>
            </div>
          </div>
          <div style={{
            ...FACE_BASE,
            background: "linear-gradient(135deg,#00c471,#007a47)",
            zIndex: isFlipped ? 2 : 1,
            transform: backTransform,
            opacity: isFlipped ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}>
            <div style={{ position: "absolute", inset: 0, opacity: 0.16, zIndex: 0, ...getTexture(card.texture, "white") }} />
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <card.back.Icon size={18} color="#ffffff" strokeWidth={1.8} />
              <span style={{ fontWeight: 700, fontSize: 9, color: "#fff", lineHeight: 1.3 }}>{t(`cards.${card.id}.back_title`)}</span>
              <span style={{ fontSize: 7.5, color: "rgba(255,255,255,0.88)", lineHeight: 1.4 }}>{t(`cards.${card.id}.back_desc`)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});



// ─── Main ─────────────────────────────────────────────────────────────────────
export function PlatformFeatures() {
  const t = useTranslations("PlatformFeatures");
  const [started, setStarted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hoveringGrid, setHoveringGrid] = useState(false);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealedRef = useRef<Record<string, boolean>>({});
  const autoFlipRef = useRef<Record<string, boolean>>({});
  const historyRef = useRef<string[]>([]);
  const hoveredRef = useRef<string | null>(null);
  const visibleRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const HISTORY_SIZE = 6;

  const revealOuter = useCallback(() => {
    setExpanded(true);
    OUTER_CARDS.forEach((c, i) => {
      setTimeout(() => {
        setRevealed(p => { const next = { ...p, [c.id]: true }; revealedRef.current = next; return next; });
      }, i * 80);
    });
  }, []);

  const collapseAll = useCallback(() => {
    setExpanded(false); setFlipped({}); setRevealed({});
    revealedRef.current = {}; autoFlipRef.current = {}; historyRef.current = [];
  }, []);

  const handleCardClick = useCallback((card: CardDef) => {
    if (card.isCenter) { if (!expanded) revealOuter(); else collapseAll(); return; }
    setFlipped(p => ({ ...p, [card.id]: !p[card.id] }));
  }, [expanded, revealOuter, collapseAll]);

  useEffect(() => {
    if (started && !expanded) {
      const t = setTimeout(revealOuter, 3000);
      return () => clearTimeout(t);
    }
  }, [started, expanded, revealOuter]);

  useEffect(() => {
    const el = sectionRef.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      visibleRef.current = e.isIntersecting;
      setVisible(e.isIntersecting);
      if (e.isIntersecting && e.intersectionRatio >= 0.3) setStarted(true);
    }, { threshold: [0, 0.3] });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const innerTimers = new Set<ReturnType<typeof setTimeout>>();
    function pickCards(pool: CardDef[], count: number) {
      const eligible = pool.filter(c => !historyRef.current.includes(c.id));
      const source = eligible.length >= count ? eligible : pool;
      return [...source].sort(() => Math.random() - 0.5).slice(0, count);
    }
    function autoFlip() {
      if (!visibleRef.current) {
        timerRef.current = setTimeout(autoFlip, 2000);
        return;
      }
      const revNow = revealedRef.current;
      const autoFl = autoFlipRef.current;
      const pool = ALL_CARDS.filter(c => {
        if (c.isCenter) return false;
        return (c.ring === 2 ? !!revNow[c.id] : true) && !autoFl[c.id] && hoveredRef.current !== c.id;
      });
      if (pool.length > 0) {
        const picks = pickCards(pool, Math.floor(Math.random() * Math.min(pool.length, 2)) + 1);
        picks.forEach((pick, idx) => {
          historyRef.current = [...historyRef.current.slice(-(HISTORY_SIZE - 1)), pick.id];
          const t1 = setTimeout(() => {
            innerTimers.delete(t1);
            autoFlipRef.current[pick.id] = true;
            setFlipped(p => ({ ...p, [pick.id]: true }));
            const t2 = setTimeout(() => {
              innerTimers.delete(t2);
              autoFlipRef.current[pick.id] = false;
              setFlipped(p => ({ ...p, [pick.id]: false }));
            }, 2400);
            innerTimers.add(t2);
          }, idx * 90);
          innerTimers.add(t1);
        });
      }
      timerRef.current = setTimeout(autoFlip, Math.floor(Math.random() * 1100) + 2800);
    }
    timerRef.current = setTimeout(autoFlip, 2000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      innerTimers.forEach(clearTimeout);
      innerTimers.clear();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const iv = setInterval(() => {
      setFlipped(p => ({ ...p, ai: !p.ai }));
    }, 2000);
    return () => clearInterval(iv);
  }, [visible]);

  const fullW = 7 * CELL + 6 * GAP;
  const fullH = 5 * CELL + 4 * GAP;

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 bg-gradient-to-b from-white to-[#f0fbf5]"
      style={{ overflow: "hidden", position: "relative" }}
    >
      <SpiderCircuit active={visible} />
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-10 md:gap-12" style={{ position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div className="w-full flex flex-col items-center text-center opacity-0 animate-[fadeSlideUp_0.6s_ease-out_0.1s_forwards]">
          <div className="pill-breathe inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full border border-green/30 bg-green/5 text-[13px] font-semibold text-green/80 shadow-[0_0_12px_rgba(58,170,106,0.15)] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
            {t("kicker")}
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-[#112A46] leading-tight">
            {t("title1")}
            <HeroLiteraryWord
              words={[t("title_highlight")]}
              startDelay={0.08}
              triggerOnView
              className="!text-[1.06em]"
            />
          </h2>
        </div>

        {/* ── Mobile: Grid feature cards (3D cube rotation) ── */}
        <div className="md:hidden w-full grid grid-cols-3 gap-2 opacity-0 animate-[fadeSlideUp_0.5s_ease-out_0.2s_forwards]">
          {ALL_CARDS.filter(c => !c.isCenter).map((card) => {
            const isFlippedMob = !!flipped[card.id];
            const flipAxis = card.flip === "v" ? "rotateX" : "rotateY";
            const cubeDepth = 24;
            const frontTransform = `translateZ(${cubeDepth}px)`;
            const backTransform = card.flip === "v"
              ? `rotateX(-90deg) translateZ(${cubeDepth}px)`
              : `rotateY(90deg) translateZ(${cubeDepth}px)`;
            const flippedRotate = card.flip === "v" ? "rotateX(90deg)" : "rotateY(-90deg)";
            return (
              <div
                key={card.id}
                onClick={() => setFlipped(p => ({ ...p, [card.id]: !p[card.id] }))}
                className="relative cursor-pointer"
                style={{ height: 88, perspective: "800px" }}
              >
                <div style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  transformStyle: "preserve-3d",
                  transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)",
                  transform: isFlippedMob
                    ? `translateZ(-${cubeDepth}px) ${flippedRotate}`
                    : `translateZ(-${cubeDepth}px) ${flipAxis}(0deg)`,
                  willChange: "transform",
                }}>
                  {/* Front face */}
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: 6, padding: 10,
                    borderRadius: 16, border: "1px solid rgba(0,158,96,0.15)",
                    background: "#ffffff",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: frontTransform,
                    opacity: isFlippedMob ? 0 : 1,
                    transition: "opacity 0.3s ease",
                  }}>
                    <card.front.Icon size={18} color="#009E60" strokeWidth={1.8} />
                    <span style={{ fontWeight: 700, fontSize: 10, color: "#003d25", textAlign: "center", lineHeight: 1.3 }}>{t(`cards.${card.id}.front`)}</span>
                  </div>
                  {/* Back face */}
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: 5, padding: 10,
                    borderRadius: 16, background: "linear-gradient(135deg,#00c471,#007a47)", overflow: "hidden",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: backTransform,
                    opacity: isFlippedMob ? 1 : 0,
                    transition: "opacity 0.3s ease",
                  }}>
                    <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <card.back.Icon size={16} color="#fff" strokeWidth={1.8} />
                      <span style={{ fontWeight: 700, fontSize: 10, color: "#fff", textAlign: "center", lineHeight: 1.3 }}>{t(`cards.${card.id}.back_title`)}</span>
                      {card.back.desc && <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.8)", textAlign: "center", lineHeight: 1.3 }}>{t(`cards.${card.id}.back_desc`)}</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {/* AI Feature card (GPU-composited) */}
          {(() => {
            const isFlippedAI = !!flipped["ai"];
            const CT = "transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.28s ease";
            return (
              <div
                className="relative rounded-2xl cursor-pointer overflow-hidden"
                style={{ height: 88, contain: "layout paint style" }}
                onClick={() => setFlipped(p => ({ ...p, ai: !p.ai }))}
              >
                {/* Front face — deep emerald green */}
                <div style={{
                  position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 6, padding: 10,
                  borderRadius: 16, background: "linear-gradient(135deg,#0f3d28,#1b6b46)",
                  transition: CT,
                  willChange: "transform, opacity",
                  backfaceVisibility: "hidden",
                  transform: isFlippedAI ? "translate3d(0,-10px,0) scale(0.95)" : "translate3d(0,0,0) scale(1)",
                  opacity: isFlippedAI ? 0 : 1,
                }}>
                  <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <Zap size={18} color="#fff" strokeWidth={1.8} />
                    <span style={{ fontWeight: 700, fontSize: 10, color: "#fff", textAlign: "center", lineHeight: 1.3 }}>{t("ai_card_title")}</span>
                  </div>
                </div>
                {/* Back face — vibrant Udarsy green */}
                <div style={{
                  position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 4, padding: 10,
                  borderRadius: 16, background: "linear-gradient(135deg,#1b6b46,#2e9e5b)", overflow: "hidden",
                  transition: CT,
                  willChange: "transform, opacity",
                  backfaceVisibility: "hidden",
                  transform: isFlippedAI ? "translate3d(0,0,0) scale(1)" : "translate3d(0,10px,0) scale(0.95)",
                  opacity: isFlippedAI ? 1 : 0,
                }}>
                  <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <Zap size={16} color="#fff" strokeWidth={1.8} />
                    <span style={{ fontWeight: 700, fontSize: 10, color: "#fff", textAlign: "center", lineHeight: 1.3 }}>{t("ai_card_title")}</span>
                    <span style={{ fontSize: 8, color: "rgba(255,255,255,0.78)", textAlign: "center", lineHeight: 1.3 }}>{t("ai_card_desc")}</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Center card — spans full row */}
          <div
            className="col-span-3 rounded-2xl overflow-hidden cursor-pointer mt-2"
            style={{
              background: "linear-gradient(135deg,#00c471,#009E60)",
              padding: "14px",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              boxShadow: "0 8px 28px rgba(0,140,70,0.3)"
            }}
            onClick={() => !expanded ? revealOuter() : collapseAll()}
          >
            <CENTER_CARD.front.Icon size={20} color="#fff" strokeWidth={2} />
            <span style={{ fontWeight: 800, fontSize: 13, color: "#fff" }}>{t("cards.ctr.back_title")}</span>
          </div>
        </div>

        {/* ── Desktop: Full interactive grid ── */}
        <div
          className="hidden md:block opacity-0 animate-[fadeSlideUp_0.6s_ease-out_0.25s_forwards]"
          style={{ width: fullW + 8, height: fullH + 8, padding: 4, overflow: "visible", borderRadius: 16 }}
          onMouseEnter={() => setHoveringGrid(true)}
          onMouseLeave={() => setHoveringGrid(false)}
        >
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(7, ${CELL}px)`,
            gridTemplateRows: `repeat(5, ${CELL}px)`,
            gap: GAP,
            width: fullW,
            height: fullH,
          }}>
            {NON_CENTER_CARDS.map(card => (
              <Card
                key={card.id}
                card={card}
                isFlipped={!!flipped[card.id]}
                isRevealed={!!revealed[card.id]}
                isExpanded={expanded}
                onClick={() => handleCardClick(card)}
                onMouseEnter={() => { hoveredRef.current = card.id; }}
                onMouseLeave={() => { hoveredRef.current = null; }}
              />
            ))}
            <CenterCard card={CENTER_CARD} isExpanded={expanded} started={started} onClick={() => handleCardClick(CENTER_CARD)} />
          </div>
        </div>

      </div>
    </section>
  );
}