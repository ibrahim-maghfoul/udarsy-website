const CELL = 4;
const HZ = 90;
const DAMP = 0.968;
const STRENGTH = 2.4;
const SHINE = 980;
const SIZE = 85;
const EDGE = 8;
const WOBBLE = 24;

// Exact SK_PATH geometry from SubjectLibrarySection (340x182 reference)
const SK_PATH =
  "M65.609 0 L326.5 0 A13.5 13.5 0 0 1 340 13.5 " +
  "L340 168.5 A13.5 13.5 0 0 1 326.5 182 L64.985 182 " +
  "A10 10 0 0 1 56.101 173.521 A55.75 55.75 0 0 0 8.479 126.899 " +
  "A10 10 0 0 1 0 117.015 L0 65.609 " +
  "A10 10 0 0 1 13.605 56.281 A33 33 0 0 0 56.281 13.605 " +
  "A10 10 0 0 1 65.609 0 Z";

type ActiveRunner = (fx: number, fy: number) => void;
const activeRunners = new WeakMap<HTMLElement, ActiveRunner>();

export function triggerCardWaterRipple(card: HTMLElement, fx0 = 0.5, fy0 = 0.5) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const existing = activeRunners.get(card);
  if (existing) {
    existing(fx0, fy0);
    return;
  }

  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  if (cw < 16 || ch < 16) return;

  if (getComputedStyle(card).position === "static") card.style.position = "relative";
  card.style.isolation = "isolate";

  const W = Math.max(8, Math.min(220, (card.clientWidth / CELL) | 0));
  const H = Math.max(8, Math.min(220, (card.clientHeight / CELL) | 0));
  const S = W + 2;
  const h = new Float32Array(S * (H + 2));
  const v = new Float32Array(h.length);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const cv = document.createElement("canvas");
  const shade = document.createElement("canvas");
  shade.width = W;
  shade.height = H;
  cv.width = (cw + 2 * EDGE) * dpr;
  cv.height = (ch + 2 * EDGE) * dpr;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = `position:absolute;left:${-EDGE}px;top:${-EDGE}px;width:${cw + 2 * EDGE}px;height:${ch + 2 * EDGE}px;max-width:none;z-index:2;pointer-events:none;`;

  // Outline of the rounded card with outward normals for edge wobble
  const rad = Math.min(14, cw / 2, ch / 2);
  const edge: Array<[number, number, number, number]> = [];
  const line = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (let i = 0; i < n; i++) edge.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, nx, ny]);
  };
  const arc = (x: number, y: number, from: number) => {
    for (let i = 0; i < 8; i++) {
      const t = from + (i * Math.PI) / 16;
      const c = Math.cos(t);
      const d = Math.sin(t);
      edge.push([x + rad * c, y + rad * d, c, d]);
    }
  };
  line(rad, 0, cw - rad, 0, 0, -1);
  arc(cw - rad, rad, -Math.PI / 2);
  line(cw, rad, cw, ch - rad, 1, 0);
  arc(cw - rad, ch - rad, 0);
  line(cw - rad, ch, rad, ch, 0, 1);
  arc(rad, ch - rad, Math.PI / 2);
  line(0, ch - rad, 0, rad, -1, 0);
  arc(rad, rad, Math.PI);

  const heightAt = (x: number, y: number) =>
    h[S * (1 + Math.max(0, Math.min(H - 1, ((y / ch) * H) | 0))) + 1 + Math.max(0, Math.min(W - 1, ((x / cw) * W) | 0))];

  // Build translucent wave LUT tinted by each card's --pin highlight so the card's
  // own gradient stays completely visible underneath instead of being overwritten.
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const pinColor = getComputedStyle(card).getPropertyValue("--pin").trim() || "#9ef0b8";
  if (probe) {
    probe.fillStyle = pinColor;
    probe.fillRect(0, 0, 1, 1);
  }
  const [pr, pg, pb] = probe ? probe.getImageData(0, 0, 1, 1).data : [158, 240, 184];
  const lut = new Uint32Array(512);
  for (let i = 0; i < 512; i++) {
    const t = (i - 256) / 256;
    const strength = Math.abs(t);
    // Soft glassy highlight crests + subtle slightly-deeper green troughs (never harsh dark green)
    const cr = t > 0 ? Math.round(pr + (255 - pr) * 0.72) : Math.round(pr * 0.62);
    const cg = t > 0 ? Math.round(pg + (255 - pg) * 0.72) : Math.round(pg * 0.68);
    const cb = t > 0 ? Math.round(pb + (255 - pb) * 0.72) : Math.round(pb * 0.62);
    const alpha = Math.min(255, Math.round(Math.pow(strength, 0.9) * (t > 0 ? 135 : 70)));
    lut[i] = ((alpha << 24) | (cb << 16) | (cg << 8) | cr) >>> 0;
  }

  const ctx = cv.getContext("2d");
  const sctx = shade.getContext("2d");
  if (!ctx || !sctx) return;

  const img = sctx.createImageData(W, H);
  const px = new Uint32Array(img.data.buffer);
  const clipPath = typeof Path2D !== "undefined" ? new Path2D(SK_PATH) : null;

  card.appendChild(cv);
  let last = performance.now();
  let acc = 0;
  let rafId = 0;

  function step() {
    // Open/zeroed edges so concentric circular waves exit cleanly without irregular reflections
    for (let x = 0; x < S; x++) {
      h[x] = 0;
      h[(H + 1) * S + x] = 0;
    }
    for (let y = 0; y < H + 2; y++) {
      h[y * S] = 0;
      h[y * S + W + 1] = 0;
    }
    for (let y = 1; y <= H; y++) {
      for (let i = y * S + 1, e = i + W; i < e; i++) {
        const lap = (4 * (h[i - 1] + h[i + 1] + h[i - S] + h[i + S]) + h[i - S - 1] + h[i - S + 1] + h[i + S - 1] + h[i + S + 1] - 20 * h[i]) / 6;
        v[i] = (v[i] + 0.32 * lap) * DAMP;
      }
    }
    for (let y = 1; y <= H; y++) {
      for (let i = y * S + 1, e = i + W; i < e; i++) {
        h[i] = (h[i] + v[i]) * 0.994;
      }
    }
  }

  function draw(now: number) {
    if (!cv.isConnected) {
      activeRunners.delete(card);
      return;
    }
    acc += Math.min((now - last) / 1000, 0.05);
    last = Math.max(now, last);
    for (; acc >= 1 / HZ; acc -= 1 / HZ) step();

    let energy = 0;
    for (let y = 1, p = 0; y <= H; y++) {
      for (let i = y * S + 1, e = i + W; i < e; i++, p++) {
        const s = (h[i - 1] - h[i + 1] + h[i - S] - h[i + S]) * SHINE;
        px[p] = lut[s > 255 ? 511 : s < -256 ? 0 : (s + 256) | 0];
        energy = Math.max(energy, Math.abs(h[i]), Math.abs(v[i]));
      }
    }
    sctx!.putImageData(img, 0, 0);

    ctx!.globalCompositeOperation = "source-over";
    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.clearRect(0, 0, cv.width, cv.height);
    ctx!.setTransform(dpr, 0, 0, dpr, EDGE * dpr, EDGE * dpr);

    ctx!.save();
    ctx!.beginPath();
    for (const [x, y, nx, ny] of edge) {
      const d = EDGE * Math.tanh((heightAt(x, y) * WOBBLE) / EDGE);
      ctx!.lineTo(x + nx * d, y + ny * d);
    }
    ctx!.closePath();
    ctx!.clip();

    if (clipPath) {
      ctx!.save();
      ctx!.scale(cw / 340, ch / 182);
      ctx!.clip(clipPath);
      ctx!.restore();
    }
    ctx!.drawImage(shade, -EDGE, -EDGE, cw + 2 * EDGE, ch + 2 * EDGE);
    ctx!.restore();

    if (energy > 0.012) {
      rafId = requestAnimationFrame(draw);
    } else {
      cancelAnimationFrame(rafId);
      cv.remove();
      activeRunners.delete(card);
    }
  }

  const poke: ActiveRunner = (fx, fy) => {
    const cx = 1 + fx * (W - 1);
    const cy = 1 + fy * (H - 1);
    for (let y = 1; y <= H; y++) {
      for (let x = 1; x <= W; x++) {
        const q = ((x - cx) ** 2 + (y - cy) ** 2) / SIZE;
        if (q < 12) h[y * S + x] -= STRENGTH * (1 - q) * Math.exp(-q);
      }
    }
  };

  activeRunners.set(card, poke);
  poke(fx0, fy0);
  draw(last);
}
