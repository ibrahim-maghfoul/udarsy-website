"use client";

import "../app/animations.css";
import { useEffect, useRef, useState, useCallback, useMemo, memo } from "react";
import { useTranslations } from 'next-intl';
import { BookOpen, TrendingUp, Newspaper } from 'lucide-react';
import { Diagram } from "./Diagram";
import { UdarsyLogo } from "./UdarsyLogo";
import { useIsLowEndDevice } from "@/lib/performance";

// Square clockwise: Free Materials(TL)→Track Progress(TR)→Latest News(BR)→Premium Prep(BL)
const CARD_IDS = ["card-0", "card-1", "card-2", "card-3"];
const CARD_INDEX: Record<string, number> = Object.fromEntries(CARD_IDS.map((id, i) => [id, i]));
const HOLD_MS = 2200;
const TRAVEL_MS = 1400;
const TAIL_LAG = 0.30;
const W1_FRONT_LAG = 0.10;
const W1_TAIL_LAG = 0.35;
const W2_FRONT_LAG = 0.20;
const W2_TAIL_LAG = 0.45;
const WAVE_TRIGGER_T = 0.78;
const BLOB_ANIM_MS = 700;
type CardPhase = 'idle' | 'entering' | 'active' | 'leaving';


// ─── Maths ────────────────────────────────────────────────────────────────────
type Pt = { x: number, y: number };
const ZERO_PT: Pt = { x: 0, y: 0 };
const ease = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

const TWO_PI = Math.PI * 2;

function getCurvePt(from: Pt, to: Pt, ctrl: Pt, t: number): Pt {
    const inv = 1 - t;
    return {
        x: inv * inv * from.x + 2 * inv * t * ctrl.x + t * t * to.x,
        y: inv * inv * from.y + 2 * inv * t * ctrl.y + t * t * to.y,
    };
}

function drawCurvedSeg(
    ctx: CanvasRenderingContext2D,
    from: Pt, to: Pt, ctrl: Pt,
    tailFrac: number, frontFrac: number
) {
    if (frontFrac <= 0 || tailFrac >= frontFrac) return;
    const N = 24;
    for (let i = 0; i <= N; i++) {
        const f = tailFrac + (frontFrac - tailFrac) * (i / N);
        const p = getCurvePt(from, to, ctrl, f);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
}

function drawWavyCurveSeg(
    ctx: CanvasRenderingContext2D,
    from: Pt, to: Pt, ctrl: Pt,
    tailFrac: number, frontFrac: number,
    amplitude: number, frequency: number, phaseShift: number
) {
    if (frontFrac <= 0 || tailFrac >= frontFrac) return;
    const N = 24;
    for (let i = 0; i <= N; i++) {
        const f = tailFrac + (frontFrac - tailFrac) * (i / N);
        const p = getCurvePt(from, to, ctrl, f);
        const pNext = getCurvePt(from, to, ctrl, Math.min(1, f + 0.01));
        const dx = pNext.x - p.x, dy = pNext.y - p.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const envelope = Math.sin(f * Math.PI);
        const w = Math.sin(f * frequency * TWO_PI + phaseShift) * amplitude * envelope;
        i === 0 ? ctx.moveTo(p.x + nx * w, p.y + ny * w) : ctx.lineTo(p.x + nx * w, p.y + ny * w);
    }
}


// Shared goo filter — defined once in HeroSection root, referenced by all cards
const GOO_FILTER_ID = "hcard-goo";

// ─── BlobWave layer (pure GPU-composited transform, no SVG blur filter) ───────
function BlobWave({ phase }: { phase: CardPhase | 'entering-top' | 'leaving-top' }) {
    if (phase === 'idle') return null;
    return (
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0, pointerEvents: 'none', borderRadius: 'inherit' }}>
            <div className={`hcard-blob ${phase}`}>
                <span /><span /><span /><span />
            </div>
        </div>
    );
}

// ─── Notched SVG Card Path (matches NewsCard concave-cutout craft) ────────────
const HC_W = 198;
const HC_H = 74;
const HERO_CARD_PATH = [
    "M 52 0",
    `L ${HC_W - 16} 0 A 16 16 0 0 1 ${HC_W} 16`,
    `L ${HC_W} 42 A 10 10 0 0 1 ${HC_W - 10} 52`,
    `L 174 52 A 12 12 0 0 0 162 64`,
    `A 10 10 0 0 1 152 ${HC_H}`,
    `L 16 ${HC_H} A 16 16 0 0 1 0 ${HC_H - 16}`,
    "L 0 50 A 10 10 0 0 1 10 40",
    "L 30 40 A 12 12 0 0 0 42 28",
    "L 42 10 A 10 10 0 0 1 52 0",
    "Z",
].join(" ");

// ─── Desktop card (memoized — compact, zero-shadow, notched SVG shape) ───────
const DesktopCard = memo(function DesktopCard({ card, index, phase, isActive }: {
    card: { id: string; icon: React.ReactNode; title: string; msg: string };
    index: number;
    phase: CardPhase;
    isActive: boolean;
}) {
    const isLight = phase === 'entering' || phase === 'active';
    const numLabel = String(index + 1).padStart(2, '0');
    return (
        <div
            id={card.id}
            className="relative z-[5] shrink-0"
            style={{ width: HC_W, height: HC_H }}
        >
            {/* Notched SVG body */}
            <svg
                width={HC_W}
                height={HC_H}
                viewBox={`0 0 ${HC_W} ${HC_H}`}
                className="block w-full h-full overflow-visible pointer-events-none"
                aria-hidden="true"
            >
                <path
                    d={HERO_CARD_PATH}
                    fill={phase === 'active' ? "#3aaa6a" : "#f7fbf8"}
                    stroke={isLight ? "#2d8a52" : "rgba(58,170,106,0.32)"}
                    strokeWidth="1.5"
                />
            </svg>

            {/* Liquid gooey wave fill clipped to the exact notched card shape */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: `path('${HERO_CARD_PATH}')`,
                    pointerEvents: 'none',
                }}
            >
                <BlobWave phase={phase} />
            </div>

            {/* Top-left circular icon tucked into the concave cutout */}
            <div
                className="absolute top-0 left-0 w-[36px] h-[36px] rounded-full flex items-center justify-center z-10 transition-colors duration-200"
                style={{
                    background: isLight ? "#3aaa6a" : "#e6f5ec",
                    color: isLight ? "#ffffff" : "#227446",
                    border: isLight ? "1.5px solid #2d8a52" : "1.5px solid rgba(58,170,106,0.25)",
                }}
            >
                {card.icon}
            </div>

            {/* Bottom-right index pill tucked into the bottom concave cutout */}
            <div
                className="absolute bottom-0 right-0 w-[30px] h-[18px] rounded-full flex items-center justify-center z-10 font-mono text-[9.5px] font-bold tracking-[0.06em] transition-colors duration-200"
                style={{
                    background: isLight ? "#3aaa6a" : "#e6f5ec",
                    color: isLight ? "#ffffff" : "#227446",
                }}
            >
                {numLabel}
            </div>

            {/* Title — sits to the right of the top-left icon cutout */}
            <div
                className={`absolute top-[9px] left-[50px] right-[12px] z-10 text-[12.5px] font-bold leading-[1.2] truncate tracking-[-0.01em] transition-colors duration-200 ${isLight ? "text-white" : "text-[#13291d]"}`}
            >
                {card.title}
            </div>

            {/* Subtitle — sits below, clear of the bottom-right index cutout */}
            <div
                className={`absolute bottom-[10px] left-[13px] right-[42px] z-10 text-[10.5px] font-medium leading-[1.25] truncate transition-colors duration-200 ${isLight ? "text-white/90" : "text-[#1a3a2a]/65"}`}
            >
                {card.msg}
            </div>
        </div>
    );
});

// ─── Mobile card list ─────────────────────────────────────────────────────────
const MobileCardList = memo(function MobileCardList({ cards }: {
    cards: { id: string; icon: React.ReactNode; title: string; msg: string; color: string; iconColor: string }[];
}) {
    const cardsRef = useRef(cards);

    const [phases, setPhases] = useState<Record<string, CardPhase>>(
        () => Object.fromEntries(cards.map(c => [c.id, 'idle' as CardPhase]))
    );
    const activeIdxRef = useRef<number>(-1);
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
    const hasStartedRef = useRef(false);

    const advanceSequence = useCallback((nextIdx: number) => {
        const cs = cardsRef.current;
        const idx = nextIdx % cs.length;

        const prevId = activeIdxRef.current >= 0 ? cs[activeIdxRef.current].id : null;
        activeIdxRef.current = idx;
        const curId = cs[idx].id;

        setPhases(p => {
            const next = { ...p, [curId]: 'entering' as CardPhase };
            if (prevId) next[prevId] = 'leaving';
            return next;
        });

        const t1 = setTimeout(() => {
            setPhases(p => {
                const next = { ...p };
                if (next[curId] === 'entering') next[curId] = 'active';
                if (prevId && next[prevId] === 'leaving') next[prevId] = 'idle';
                return next;
            });
        }, BLOB_ANIM_MS);

        const t2 = setTimeout(() => advanceSequence(nextIdx + 1), BLOB_ANIM_MS + 1500);
        timersRef.current.push(t1, t2);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const firstId = cardsRef.current[0]?.id;

        const checkScroll = () => {
            const el = document.getElementById(`${firstId}-mobile`);
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const centerY = window.innerHeight / 2;

            if (!hasStartedRef.current && rect.top <= centerY) {
                hasStartedRef.current = true;
                advanceSequence(0);
            }
            if (hasStartedRef.current && rect.top > window.innerHeight) {
                hasStartedRef.current = false;
                activeIdxRef.current = -1;
                timersRef.current.forEach(clearTimeout);
                timersRef.current = [];
                setPhases(() => Object.fromEntries(cardsRef.current.map(c => [c.id, 'idle' as CardPhase])));
            }
        };

        window.addEventListener('scroll', checkScroll, { passive: true });
        window.addEventListener('resize', checkScroll, { passive: true });
        checkScroll();

        return () => {
            window.removeEventListener('scroll', checkScroll);
            window.removeEventListener('resize', checkScroll);
            timersRef.current.forEach(clearTimeout);
            timersRef.current = [];
        };
    }, [advanceSequence]);

    return (
        <div className="flex flex-col gap-2.5 w-full">
            {cards.map((card, idx) => {
                const phase = phases[card.id] ?? 'idle';
                const isLight = phase === 'entering' || phase === 'active';
                const isLeaving = phase === 'leaving';

                return (
                    <div key={card.id} id={`${card.id}-mobile`}
                        className={`rounded-2xl p-3 flex items-center gap-3 relative overflow-hidden border
                            ${phase === 'active'
                                ? 'bg-[#3aaa6a] border-[#2d8a52]'
                                : 'bg-[#f7fbf8] border-[#3aaa6a]/25'
                            }`}>
                        <BlobWave phase={phase} />
                        <div className="w-9 h-9 flex-shrink-0 rounded-full flex items-center justify-center relative z-10 transition-colors duration-200"
                            style={isLight
                                ? { background: 'rgba(255,255,255,0.22)', color: '#ffffff' }
                                : { background: '#e6f5ec', color: '#227446' }}>
                            {card.icon}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0 flex-1 relative z-10">
                            <div className={`text-[12.5px] font-bold leading-snug truncate transition-colors duration-200 ${isLight ? 'text-white' : 'text-[#13291d]'}`}>{card.title}</div>
                            <div className={`text-[11px] font-medium leading-snug truncate transition-colors duration-200 ${isLight ? 'text-white/90' : 'text-[#1a3a2a]/65'}`}>{card.msg}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-[0.06em] flex-shrink-0 relative z-10 transition-colors duration-200 ${(isLight || isLeaving) ? 'bg-white/25 text-white' : 'bg-[#e6f5ec] text-[#227446]'}`}>
                            {String(idx + 1).padStart(2, '0')}
                        </span>
                    </div>
                );
            })}
        </div>
    );
});

// ─── Main component ───────────────────────────────────────────────────────────
export function HeroSection() {
    const t = useTranslations('Hero');
    const isLowEnd = useIsLowEndDevice();

    const cardsData = useMemo(() => [
        { id: "card-0", icon: <BookOpen size={18} strokeWidth={2} />, title: t('card0_title'), msg: t('card0_msg'), color: "#e8f5ee", iconColor: "#3aaa6a" },
        { id: "card-1", icon: <TrendingUp size={18} strokeWidth={2} />, title: t('card1_title'), msg: t('card1_msg'), color: "#e8f5ee", iconColor: "#3aaa6a" },
        { id: "card-2", icon: <Newspaper size={18} strokeWidth={2} />, title: t('card2_title'), msg: t('card2_msg'), color: "#e8f5ee", iconColor: "#3aaa6a" },
        { id: "card-3", icon: <UdarsyLogo className="w-[18px] h-[18px]" color="currentColor" />, title: t('card3_title'), msg: t('card3_msg'), color: "#e8f5ee", iconColor: "#3aaa6a" },
        // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [t]);

    const [activeIdx, setActiveIdx] = useState(0);
    const [cardPhases, setCardPhases] = useState<Record<string, CardPhase>>(
        () => Object.fromEntries(CARD_IDS.map((id, i) => [id, i === 0 ? 'active' : 'idle']))
    );

    const canvasRef = useRef<HTMLCanvasElement>(null);

    // ── Single effect: canvas + resize + visibility + animation loop ──────────
    useEffect(() => {
        // Skip the continuous canvas RAF on weak hardware — cards still render statically
        if (isLowEnd) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let phase: "hold" | "travel" = "hold";
        let t0 = performance.now();
        let aidx = 0;
        let waveFired = false;
        let rafId = 0;
        let visible = true;
        let cw = 0, ch = 0;
        const innerTimers: ReturnType<typeof setTimeout>[] = [];

        const startRAF = () => { if (!rafId) rafId = requestAnimationFrame(tick); };

        // Position cache
        const posCache: Record<string, Pt> = {};
        let posValid = false;

        const computePos = (id: string): Pt => {
            const dEl = document.getElementById(id);
            const mEl = document.getElementById(`${id}-mobile`);
            const isMob = (!dEl || dEl.getBoundingClientRect().width === 0) && (mEl && mEl.getBoundingClientRect().width > 0);
            const el = !isMob ? dEl : (mEl && mEl.getBoundingClientRect().width > 0) ? mEl : null;
            const ctr = document.getElementById("hero-scene-container");
            if (!el || !ctr) return ZERO_PT;
            const er = el.getBoundingClientRect(), cr = ctr.getBoundingClientRect();
            return {
                x: isMob ? er.right - cr.left - 12 : er.left - cr.left + er.width * 0.5,
                y: er.top - cr.top + er.height * 0.5,
            };
        };

        const getPos = (id: string): Pt => {
            if (!posValid) {
                CARD_IDS.forEach(cid => { posCache[cid] = computePos(cid); });
                posValid = true;
            }
            return posCache[id] ?? ZERO_PT;
        };

        const resize = () => {
            posValid = false;
            const parent = canvas.parentElement;
            if (!parent) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            cw = parent.offsetWidth;
            ch = parent.offsetHeight;
            canvas.width = cw * dpr;
            canvas.height = ch * dpr;
            canvas.style.width = cw + 'px';
            canvas.style.height = ch + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        };
        resize();
        window.addEventListener('resize', resize);

        // Visibility — stop RAF when off-screen, restart when back in view
        const container = document.getElementById('hero-scene-container');
        const obs = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible) startRAF();
        }, { threshold: 0 });
        if (container) obs.observe(container);

        const handleVisibility = () => { if (!document.hidden && visible) startRAF(); };
        document.addEventListener('visibilitychange', handleVisibility);

        let roTimer: ReturnType<typeof setTimeout>;
        const ro = new ResizeObserver(() => {
            clearTimeout(roTimer);
            roTimer = setTimeout(() => { posValid = false; }, 100);
        });
        const containerE = document.getElementById('hero-scene-container');
        if (containerE) ro.observe(containerE);
        CARD_IDS.forEach(cid => {
            const el = document.getElementById(cid);
            if (el) ro.observe(el);
            const mel = document.getElementById(`${cid}-mobile`);
            if (mel) ro.observe(mel);
        });

        const triggerArrival = (idx: number, next: number) => {
            const departId = CARD_IDS[idx], arriveId = CARD_IDS[next];
            setCardPhases(p => ({ ...p, [arriveId]: 'entering' }));
            const t1 = setTimeout(() => setCardPhases(p =>
                p[arriveId] === 'entering' ? { ...p, [arriveId]: 'active' } : p), BLOB_ANIM_MS);
            innerTimers.push(t1);
            setCardPhases(p => ({ ...p, [departId]: 'leaving' }));
            const t2 = setTimeout(() => setCardPhases(p =>
                p[departId] === 'leaving' ? { ...p, [departId]: 'idle' } : p), BLOB_ANIM_MS);
            innerTimers.push(t2);
        };

        const tick = (now: number) => {
            // Stop rescheduling when off-screen or tab hidden — IO/visibilitychange restarts us
            if (!visible || document.hidden) { rafId = 0; return; }
            rafId = requestAnimationFrame(tick);

            const from = getPos(CARD_IDS[aidx]);
            const to = getPos(CARD_IDS[(aidx + 1) % 4]);
            if (from.x === 0 && from.y === 0) { posValid = false; return; }

            const elapsed = now - t0;

            if (phase === "hold") {
                if (elapsed >= HOLD_MS) {
                    phase = "travel";
                    waveFired = false;
                    t0 = now;
                }
                return;
            }

            // ── Travel phase — draw to canvas ────────────────────────────────
            const rawT = elapsed / TRAVEL_MS;
            const mainFront = Math.min(rawT, 1.0);
            const mainTail = Math.max(0, rawT - TAIL_LAG);
            const mainFrontE = ease(mainFront);
            const mainTailE = ease(Math.min(mainTail, 1.0));

            const w1Front = Math.min(Math.max(0, rawT - W1_FRONT_LAG), 1.0);
            const w1Tail = Math.max(0, rawT - W1_TAIL_LAG);
            const w2Front = Math.min(Math.max(0, rawT - W2_FRONT_LAG), 1.0);
            const w2Tail = Math.max(0, rawT - W2_TAIL_LAG);

            // Outward circular arc control point around the center diagram
            const midX = (from.x + to.x) * 0.5;
            const midY = (from.y + to.y) * 0.5;
            const outX = midX - cw * 0.5;
            const outY = midY - ch * 0.5;
            const outLen = Math.sqrt(outX * outX + outY * outY) || 1;
            const segLen = Math.hypot(to.x - from.x, to.y - from.y);
            const arcLift = Math.min(140, segLen * 0.30);
            const ctrl: Pt = {
                x: midX + (outX / outLen) * arcLift,
                y: midY + (outY / outLen) * arcLift,
            };

            ctx.clearRect(0, 0, cw, ch);

            // Wavy line 2 — dark green along the circular curve
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = '#166534';
            ctx.beginPath();
            drawWavyCurveSeg(ctx, from, to, ctrl, ease(Math.min(w2Tail, 1.0)), ease(w2Front), 18, 1.5, Math.PI);
            ctx.stroke();

            // Wavy line 1 — dark green along the circular curve
            ctx.beginPath();
            drawWavyCurveSeg(ctx, from, to, ctrl, ease(Math.min(w1Tail, 1.0)), ease(w1Front), 18, 1.5, 0);
            ctx.stroke();

            // Main line — main green along the circular curve
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#3aaa6a';
            ctx.beginPath();
            drawCurvedSeg(ctx, from, to, ctrl, mainTailE, mainFrontE);
            ctx.stroke();

            // Leading small ball
            const headPt = getCurvePt(from, to, ctrl, mainFrontE);
            ctx.beginPath();
            ctx.arc(headPt.x, headPt.y, 4.5, 0, TWO_PI);
            ctx.fillStyle = '#3aaa6a';
            ctx.fill();

            if (mainFront >= WAVE_TRIGGER_T && !waveFired) {
                waveFired = true;
                triggerArrival(aidx, (aidx + 1) % 4);
            }

            if (mainTail >= 1.0) {
                ctx.clearRect(0, 0, cw, ch);
                const next = (aidx + 1) % 4;
                aidx = next;
                setActiveIdx(next);
                phase = "hold";
                t0 = now;
            }
        };

        rafId = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(rafId);
            innerTimers.forEach(clearTimeout);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', handleVisibility);
            obs.disconnect();
            ro.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div
            id="hero-scene-container"
            className="hidden md:flex relative flex-col items-stretch overflow-visible min-h-[600px] py-6"
            style={{ opacity: 1, contain: 'layout style' }}
        >
            {/* Canvas for line animation */}
            <canvas
                ref={canvasRef}
                className="hidden md:block absolute top-0 left-0 w-full h-full pointer-events-none z-[2]"
            />

            {/* Badge */}
            <div className="relative z-[3] flex justify-center pt-6 md:pt-4 pb-3 opacity-0 animate-[fadeSlideUp_0.5s_ease-out_0.05s_forwards]">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-green/30 bg-green/5 text-[13px] font-semibold text-green/80 shadow-[0_0_12px_rgba(58,170,106,0.15)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
                    {t('badge') ?? 'AI-Powered Education Platform'}
                </div>
            </div>

            {/* Section title */}
            <h2 className="relative z-[3] text-center px-4 mb-6 md:mb-4 text-[clamp(28px,5vw,52px)] font-bold text-dark leading-[1.1] tracking-[-0.03em] opacity-0 animate-[fadeSlideUp_0.6s_ease-out_0.25s_forwards]">
                {t('section_title')}
            </h2>

            {/* Desktop cards + Diagram */}
            <div className="hidden md:grid relative z-[3] flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch px-0 pt-3 pb-4 min-h-0 opacity-0 animate-[fadeSlideUp_0.7s_ease-out_0.55s_forwards]">
                <div className="flex flex-col justify-between items-end px-[clamp(8px,2vw,36px)] py-1 min-w-0 overflow-hidden">
                    {[cardsData[0], cardsData[3]].map(card => (
                        <DesktopCard key={card.id} card={card}
                            index={CARD_INDEX[card.id]}
                            phase={cardPhases[card.id] ?? 'idle'}
                            isActive={activeIdx === CARD_INDEX[card.id]} />
                    ))}
                </div>
                <div><Diagram /></div>
                <div className="flex flex-col justify-between items-start px-[clamp(8px,2vw,36px)] py-1 min-w-0 overflow-hidden">
                    {[cardsData[1], cardsData[2]].map(card => (
                        <DesktopCard key={card.id} card={card}
                            index={CARD_INDEX[card.id]}
                            phase={cardPhases[card.id] ?? 'idle'}
                            isActive={activeIdx === CARD_INDEX[card.id]} />
                    ))}
                </div>
            </div>

            {/* Mobile cards (Diagram hidden on mobile/tablet for performance) */}
            <div className="md:hidden relative z-[3] flex flex-col items-stretch pt-3 pb-6 gap-3 px-4 opacity-0 animate-[fadeSlideUp_0.7s_ease-out_0.55s_forwards]">
                <MobileCardList cards={cardsData} />
            </div>

        </div>
    );
}
