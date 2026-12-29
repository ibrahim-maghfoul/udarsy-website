"use client";

import { useEffect, useRef } from "react";

const SIZE = 56;
const FLIP_COOLDOWN_MS = 650;

interface TriangleEntry {
  element: SVGPolygonElement;
  x: number;
  y: number;
  axisX: number;
  axisY: number;
  flipped: boolean;
  lastToggle: number;
}

function getGreen(x: number, y: number, offset: number) {
  const wave =
    Math.sin(x * 0.18 + y * 0.12) * 2.5 +
    Math.cos(y * 0.15 - x * 0.08) * 2;
  const lightness = Math.max(68, Math.min(85, 77 + wave + offset));
  return `hsl(140, 42%, ${lightness}%)`;
}

/**
 * Optimized interactive equilateral triangle mosaic background.
 * Uses CSS transitions and event-driven updates (no busy rAF loop)
 * so triangles fold cleanly over neighbors without jank or fast-hover noise.
 */
export function CoursesPatternBg() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let triangles: TriangleEntry[] = [];
    const timeouts = new Set<number>();

    const setFlipped = (tri: TriangleEntry, next: boolean, now: number) => {
      if (tri.flipped === next) return;
      if (now - tri.lastToggle < FLIP_COOLDOWN_MS) return;

      tri.flipped = next;
      tri.lastToggle = now;

      if (next) {
        // Move to end of SVG first, then trigger the flip on the next frame
        // so the browser animates the opening transition instead of snapping.
        svg.appendChild(tri.element);
        requestAnimationFrame(() => {
          if (!tri.flipped) return;
          tri.element.style.transform = `rotate3d(${tri.axisX}, ${tri.axisY}, 0, 180deg)`;
          tri.element.style.filter =
            "brightness(0.86) drop-shadow(0 5px 8px rgba(20, 48, 30, 0.16))";
        });
      } else {
        tri.element.style.transform = `rotate3d(${tri.axisX}, ${tri.axisY}, 0, 0deg)`;
        tri.element.style.filter = "";
      }
    };

    const addTriangle = (
      points: Array<[number, number]>,
      color: string,
      edge: [[number, number], [number, number]]
    ) => {
      const polygon = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "polygon"
      );
      polygon.setAttribute("points", points.map((p) => p.join(",")).join(" "));
      polygon.setAttribute("fill", color);
      polygon.setAttribute("stroke", "none");

      const centerX = (points[0][0] + points[1][0] + points[2][0]) / 3;
      const centerY = (points[0][1] + points[1][1] + points[2][1]) / 3;

      const [h1, h2] = edge;
      const dx = h2[0] - h1[0];
      const dy = h2[1] - h1[1];
      const len = Math.hypot(dx, dy) || 1;
      const axisX = dx / len;
      const axisY = dy / len;

      const minX = Math.min(...points.map((p) => p[0]));
      const minY = Math.min(...points.map((p) => p[1]));
      const boxWidth = Math.max(...points.map((p) => p[0])) - minX || 1;
      const boxHeight = Math.max(...points.map((p) => p[1])) - minY || 1;
      const hingeX = (h1[0] + h2[0]) / 2 - minX;
      const hingeY = (h1[1] + h2[1]) / 2 - minY;

      polygon.style.transformOrigin = `${(hingeX / boxWidth) * 100}% ${
        (hingeY / boxHeight) * 100
      }%`;

      svg.appendChild(polygon);

      triangles.push({
        element: polygon,
        x: centerX,
        y: centerY,
        axisX,
        axisY,
        flipped: false,
        lastToggle: 0,
      });
    };

    const createTriangles = () => {
      svg.innerHTML = "";
      triangles = [];

      const width = svg.clientWidth || window.innerWidth;
      const height = svg.clientHeight || window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      const triHeight = (SIZE * Math.sqrt(3)) / 2;
      const cols = Math.ceil(width / SIZE) + 2;
      const rows = Math.ceil(height / triHeight) + 2;

      for (let y = -1; y < rows; y++) {
        const y0 = y * triHeight;
        const y1 = (y + 1) * triHeight;
        const xOffset = y % 2 === 0 ? 0 : SIZE / 2;
        const nextOffset = (y + 1) % 2 === 0 ? 0 : SIZE / 2;

        for (let x = -1; x < cols; x++) {
          const topLeft: [number, number] = [x * SIZE + xOffset, y0];
          const topRight: [number, number] = [(x + 1) * SIZE + xOffset, y0];
          const botMid: [number, number] = [
            x * SIZE + nextOffset + (y % 2 === 0 ? 0 : SIZE),
            y1,
          ];
          const botRight: [number, number] = [botMid[0] + SIZE, y1];

          const shade1 = (Math.random() - 0.5) * 5;
          const shade2 = (Math.random() - 0.5) * 5;

          addTriangle(
            [topLeft, topRight, botMid],
            getGreen(x, y, shade1),
            [topLeft, botMid]
          );
          addTriangle(
            [topRight, botRight, botMid],
            getGreen(x + 0.5, y, shade2),
            [topRight, botMid]
          );
        }
      }
    };

    // Ambient random hypotenuse flips across the mosaic
    const ambientInterval = prefersReducedMotion
      ? 0
      : window.setInterval(() => {
          if (triangles.length === 0) return;
          const batch = 2 + Math.floor(Math.random() * 3); // 2–4 triangles at a time
          for (let i = 0; i < batch; i++) {
            const tri = triangles[Math.floor(Math.random() * triangles.length)];
            if (!tri || tri.flipped) continue;

            const now = performance.now();
            setFlipped(tri, true, now);

            const t = window.setTimeout(() => {
              timeouts.delete(t);
              setFlipped(tri, false, performance.now());
            }, 900 + Math.random() * 1100);
            timeouts.add(t);
          }
        }, 380);

    createTriangles();

    window.addEventListener("resize", createTriangles, { passive: true });

    return () => {
      if (ambientInterval) clearInterval(ambientInterval);
      timeouts.forEach((t) => clearTimeout(t));
      window.removeEventListener("resize", createTriangles);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
      style={{ background: "#dff3e5", perspective: "1400px" }}
    >
      <style>{`
        .courses-mosaic-svg {
          transform-style: preserve-3d;
        }
        .courses-mosaic-svg polygon {
          transform-box: fill-box;
          transform-style: preserve-3d;
          backface-visibility: visible;
          will-change: transform;
          transition:
            transform 460ms cubic-bezier(.22, .8, .25, 1),
            filter 320ms ease;
        }
        @media (prefers-reduced-motion: reduce) {
          .courses-mosaic-svg polygon {
            transition: none;
          }
        }
      `}</style>
      <svg ref={svgRef} className="courses-mosaic-svg w-full h-full block" />
    </div>
  );
}
