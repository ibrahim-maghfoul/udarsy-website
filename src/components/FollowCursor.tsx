"use client";

import { useEffect, useRef, useState } from "react";

export function FollowCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let visible = false;
    let hoveringInteractive = false;
    let rafId = 0;

    const updateVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? "1" : "0";
      if (dotRef.current) dotRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hero = document.querySelector(".hero");
      if (!hero) {
        if (visible) updateVisibility(false);
        return;
      }
      const rect = hero.getBoundingClientRect();
      const insideHero =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (!insideHero) {
        if (visible) updateVisibility(false);
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        updateVisibility(true);
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      const target = e.target as HTMLElement | null;
      const isInteractive = !!target?.closest("a, button, [role='button'], input, select, textarea");
      if (isInteractive !== hoveringInteractive) {
        hoveringInteractive = isInteractive;
        if (ringRef.current) {
          ringRef.current.style.width = isInteractive ? "44px" : "34px";
          ringRef.current.style.height = isInteractive ? "44px" : "34px";
          ringRef.current.style.borderColor = isInteractive
            ? "rgba(58, 170, 106, 0.85)"
            : "rgba(58, 170, 106, 0.5)";
        }
      }
    };

    const onLeave = () => updateVisibility(false);

    const onScroll = () => {
      if (!visible) return;
      const hero = document.querySelector(".hero");
      if (!hero) {
        updateVisibility(false);
        return;
      }
      const rect = hero.getBoundingClientRect();
      if (targetY < rect.top || targetY > rect.bottom) {
        updateVisibility(false);
      }
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      ringX += (targetX - ringX) * 0.14;
      ringY += (targetY - ringY) * 0.14;
      if (ringRef.current && visible) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <style>{`
        @media (pointer: fine) {
          .hero, .hero a, .hero button, .hero [role="button"] { cursor: none; }
        }
      `}</style>
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 34,
          height: 34,
          borderRadius: "9999px",
          border: "1.5px solid rgba(58, 170, 106, 0.5)",
          pointerEvents: "none",
          zIndex: 9999,
          opacity: 0,
          willChange: "transform, width, height, opacity",
          transition: "width 0.18s ease, height 0.18s ease, border-color 0.18s ease, opacity 0.2s ease",
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 7,
          height: 7,
          borderRadius: "9999px",
          backgroundColor: "#1F5C43",
          pointerEvents: "none",
          zIndex: 9999,
          opacity: 0,
          willChange: "transform, opacity",
          transition: "opacity 0.2s ease",
        }}
      />
    </>
  );
}
