"use client";

import { useEffect, useRef } from "react";

const SIZE = 56;
const FLIP_DURATION_MS = 950;
const PAUSE_BETWEEN_MS = 220;
const ACTIVE_WALKERS = 4;

interface TriangleEdge {
  axisX: number;
  axisY: number;
  origin: string;
  normalX: number;
  normalY: number;
}

interface TriangleCell {
  element: SVGPolygonElement;
  points: string;
  x: number;
  y: number;
  lightness: number;
  edges: TriangleEdge[];
}

interface Walker {
  current: TriangleCell;
  prev: TriangleCell | null;
  lastEdgeIdx: number;
  overlay: SVGPolygonElement;
  timerId: number | null;
  token: number;
}

function baseLightness(x: number, y: number, offset: number) {
  const wave =
    Math.sin(x * 0.18 + y * 0.12) * 2.5 +
    Math.cos(y * 0.15 - x * 0.08) * 2;
  return Math.max(68, Math.min(85, 77 + wave + offset));
}

function colorForLightness(l: number) {
  return `hsl(140, 42%, ${l.toFixed(1)}%)`;
}

/**
 * Ultra-lightweight equilateral triangle mosaic background.
 * - Static base grid has ZERO will-change / transform / filter layers.
 * - Exactly 4 independent overlay triangles flip continuously across random
 *   edges onto on-screen neighbors, replacing the color underneath on landing.
 */
export function CoursesPatternBg() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cells: TriangleCell[] = [];
    let walkers: Walker[] = [];
    let viewWidth = 0;
    let viewHeight = 0;
    let destroyed = false;

    const isOnScreen = (c: TriangleCell) => {
      const margin = SIZE * 0.55;
      return (
        c.x >= margin &&
        c.x <= viewWidth - margin &&
        c.y >= margin &&
        c.y <= viewHeight - margin
      );
    };

    const isOccupied = (cell: TriangleCell, self: Walker) =>
      walkers.some((w) => w !== self && (w.current === cell || w.prev === cell));

    const pickAdjacentStep = (
      cell: TriangleCell,
      walker: Walker
    ): { edgeIdx: number; target: TriangleCell } | null => {
      // Collect ALL true edge-adjacent on-screen neighbors except the previous triangle.
      // Checking `other === walker.prev` prevents going back, while keeping every other
      // direction equally likely (true random walk).
      const options: Array<{ edgeIdx: number; target: TriangleCell }> = [];
      for (let edgeIdx = 0; edgeIdx < 3; edgeIdx++) {
        const edge = cell.edges[edgeIdx];
        const targetX = cell.x + edge.normalX * SIZE * 0.577;
        const targetY = cell.y + edge.normalY * SIZE * 0.577;
        let best: TriangleCell | null = null;
        let bestDist = SIZE * 0.45;
        for (const other of cells) {
          if (other === cell || other === walker.prev || !isOnScreen(other)) continue;
          if (isOccupied(other, walker)) continue;
          const d = Math.hypot(other.x - targetX, other.y - targetY);
          if (d < bestDist) {
            bestDist = d;
            best = other;
          }
        }
        if (best) options.push({ edgeIdx, target: best });
      }
      if (options.length === 0) return null;
      return options[Math.floor(Math.random() * options.length)];
    };

    const stepWalker = (walker: Walker) => {
      if (destroyed || cells.length < ACTIVE_WALKERS + 2) return;
      const myToken = ++walker.token;

      const cur = walker.current;
      const move = pickAdjacentStep(cur, walker);
      if (!move) {
        // Reached a corner/edge with no free adjacent neighbor (other than prev); jump to a free on-screen cell.
        const pool = cells.filter(
          (c) => isOnScreen(c) && c !== cur && c !== walker.prev && !isOccupied(c, walker)
        );
        if (pool.length === 0) return;
        walker.current = pool[Math.floor(Math.random() * pool.length)];
        walker.prev = null;
        walker.lastEdgeIdx = -1;
        walker.timerId = window.setTimeout(() => {
          if (walker.token === myToken) stepWalker(walker);
        }, PAUSE_BETWEEN_MS);
        return;
      }

      const { edgeIdx, target } = move;
      walker.lastEdgeIdx = edgeIdx;
      const edge = cur.edges[edgeIdx];

      // Always make the landed triangle visibly darker or lighter than the target it flips onto.
      const delta = 7 + Math.random() * 4;
      const clampedLightness =
        target.lightness >= 76
          ? Math.max(60, target.lightness - delta)
          : target.lightness <= 68
          ? Math.min(88, target.lightness + delta)
          : target.lightness + (Math.random() > 0.5 ? delta : -delta);
      const newColor = colorForLightness(clampedLightness);

      const ov = walker.overlay;
      ov.setAttribute("points", cur.points);
      ov.setAttribute("fill", newColor);
      ov.style.transition = "none";
      ov.style.transformOrigin = edge.origin;
      ov.style.transform = `rotate3d(${edge.axisX}, ${edge.axisY}, 0, 0deg)`;
      ov.style.opacity = "1";

      requestAnimationFrame(() => {
        if (destroyed || walker.token !== myToken) return;
        ov.style.transition = `transform ${FLIP_DURATION_MS}ms cubic-bezier(.22, .8, .25, 1)`;
        ov.style.transform = `rotate3d(${edge.axisX}, ${edge.axisY}, 0, 180deg)`;
      });

      walker.timerId = window.setTimeout(() => {
        if (destroyed || walker.token !== myToken) return;
        // Replace target's static shade in place — no extra polygons stacked.
        target.lightness = clampedLightness;
        target.element.setAttribute("fill", newColor);
        ov.style.opacity = "0";
        ov.style.transition = "none";
        ov.style.transform = "";

        walker.prev = cur;
        walker.current = target;
        walker.timerId = window.setTimeout(() => {
          if (walker.token === myToken) stepWalker(walker);
        }, PAUSE_BETWEEN_MS);
      }, FLIP_DURATION_MS + 30);
    };

    const cleanupWalkers = () => {
      for (const w of walkers) {
        if (w.timerId !== null) clearTimeout(w.timerId);
        w.overlay.remove();
      }
      walkers = [];
    };

    const createMosaic = () => {
      cleanupWalkers();
      svg.innerHTML = "";
      cells = [];

      const width = svg.clientWidth || window.innerWidth;
      const height = svg.clientHeight || window.innerHeight;
      viewWidth = width;
      viewHeight = height;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      const staticLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const activeLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      svg.appendChild(staticLayer);
      svg.appendChild(activeLayer);

      const triHeight = (SIZE * Math.sqrt(3)) / 2;
      const cols = Math.ceil(width / SIZE) + 2;
      const rows = Math.ceil(height / triHeight) + 2;

      const addCell = (pts: Array<[number, number]>, lightness: number) => {
        const pointsStr = pts.map((p) => p.join(",")).join(" ");
        const poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        poly.setAttribute("points", pointsStr);
        poly.setAttribute("fill", colorForLightness(lightness));
        staticLayer.appendChild(poly);

        const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
        const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
        const minX = Math.min(pts[0][0], pts[1][0], pts[2][0]);
        const minY = Math.min(pts[0][1], pts[1][1], pts[2][1]);
        const boxW = Math.max(pts[0][0], pts[1][0], pts[2][0]) - minX || 1;
        const boxH = Math.max(pts[0][1], pts[1][1], pts[2][1]) - minY || 1;

        const pairs: Array<[[number, number], [number, number]]> = [
          [pts[0], pts[1]],
          [pts[1], pts[2]],
          [pts[2], pts[0]],
        ];
        const edges: TriangleEdge[] = pairs.map(([h1, h2]) => {
          const dx = h2[0] - h1[0];
          const dy = h2[1] - h1[1];
          const len = Math.hypot(dx, dy) || 1;
          const mx = (h1[0] + h2[0]) / 2;
          const my = (h1[1] + h2[1]) / 2;
          const nx = mx - cx;
          const ny = my - cy;
          const nLen = Math.hypot(nx, ny) || 1;
          return {
            axisX: dx / len,
            axisY: dy / len,
            origin: `${((mx - minX) / boxW) * 100}% ${((my - minY) / boxH) * 100}%`,
            normalX: nx / nLen,
            normalY: ny / nLen,
          };
        });

        cells.push({ element: poly, points: pointsStr, x: cx, y: cy, lightness, edges });
      };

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

          addCell([topLeft, topRight, botMid], baseLightness(x, y, (Math.random() - 0.5) * 5));
          addCell([topRight, botRight, botMid], baseLightness(x + 0.5, y, (Math.random() - 0.5) * 5));
        }
      }

      if (!prefersReducedMotion) {
        const pool = cells.filter(isOnScreen);
        const count = Math.min(ACTIVE_WALKERS, pool.length);
        for (let i = 0; i < count; i++) {
          const startCell = pool[Math.floor(((i + 0.5) / count) * pool.length)];
          const overlay = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
          overlay.setAttribute("class", "courses-mosaic-walker");
          overlay.style.opacity = "0";
          activeLayer.appendChild(overlay);

          const walker: Walker = {
            current: startCell,
            prev: null,
            lastEdgeIdx: -1,
            overlay,
            timerId: null,
            token: 0,
          };
          walkers.push(walker);
          walker.timerId = window.setTimeout(() => stepWalker(walker), i * 280);
        }
      }
    };

    const handleBackgroundClick = (e: MouseEvent) => {
      if (destroyed || walkers.length === 0 || cells.length === 0) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("button, a, input, select, textarea, nav, header, section, #sc-steps")) {
        return;
      }
      const rect = svg.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      if (clickX < 0 || clickY < 0 || clickX > rect.width || clickY > rect.height) return;

      // Find clicked triangle: exact SVG hit first, otherwise closest centroid to pointer
      let cell: TriangleCell | null = null;
      if (targetEl instanceof SVGPolygonElement) {
        cell = cells.find((c) => c.element === targetEl) ?? null;
      }
      if (!cell) {
        let bestDist = SIZE * 0.9;
        for (const c of cells) {
          if (!isOnScreen(c)) continue;
          const d = Math.hypot(c.x - clickX, c.y - clickY);
          if (d < bestDist) {
            bestDist = d;
            cell = c;
          }
        }
      }
      if (!cell || walkers.some((w) => w.current === cell)) return;

      // Retask one of the 4 walkers immediately (token invalidates any in-flight rAF/timeout)
      const walker = walkers[Math.floor(Math.random() * walkers.length)];
      walker.token++;
      if (walker.timerId !== null) clearTimeout(walker.timerId);
      walker.overlay.style.opacity = "0";
      walker.overlay.style.transition = "none";
      walker.overlay.style.transform = "";
      walker.prev = null;
      walker.lastEdgeIdx = -1;
      walker.current = cell;
      stepWalker(walker);
    };

    createMosaic();
    window.addEventListener("click", handleBackgroundClick);
    window.addEventListener("resize", createMosaic, { passive: true });

    return () => {
      destroyed = true;
      cleanupWalkers();
      window.removeEventListener("click", handleBackgroundClick);
      window.removeEventListener("resize", createMosaic);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden z-0 cursor-pointer"
      style={{ background: "#dff3e5", perspective: "1400px" }}
    >
      <style>{`
        .courses-mosaic-walker {
          transform-box: fill-box;
          backface-visibility: visible;
          will-change: transform;
        }
      `}</style>
      <svg ref={svgRef} className="w-full h-full block" />
    </div>
  );
}
