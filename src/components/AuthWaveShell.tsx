"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AUTH_WAVE_PATH } from "./authWavePattern";

function runWaves(canvas: HTMLCanvasElement, pathEl: SVGPathElement) {
  const WAVE_SPEED = 0.35;
  const WAVE_SIZE = 16;
  const RADIUS = 170;
  const ROUNDNESS = 0.55;
  const EASE = 6;

  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;

  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `
    precision highp float;
    uniform sampler2D tex;
    uniform vec2 size;
    uniform float t, dpr, amp;
    uniform vec3 mouse;

    void main(){
      vec2 px = vec2(gl_FragCoord.x / dpr, size.y - gl_FragCoord.y / dpr);
      float k = max(size.x/1280., size.y/800.) * 1.15;
      vec2 v = (px - size*.5) / k + vec2(640.,400.);

      vec2 w;
      w.x = sin(v.y*.014 + t*1.5) + .5*sin((v.x+v.y)*.009 - t*1.1);
      w.y = sin(v.x*.011 - t*1.8) + .5*sin(v.y*.017 + t*.9);
      v += w * amp;

      vec2 d = px - mouse.xy;
      float f = exp(-dot(d,d) / ${(RADIUS * RADIUS * 0.5).toFixed(1)});
      v -= d * f * mouse.z * ${ROUNDNESS.toFixed(2)} / k;

      float soft = .9 / (k * dpr * 2.);
      float a = smoothstep(.5 - soft, .5 + soft, texture2D(tex, v / vec2(1280.,800.)).a);

      float g = clamp((v.x*1280. + v.y*800.) / 2278400., 0., 1.);
      vec3 c0 = vec3(141,191,139)/255., c1 = vec3(207,227,180)/255., c2 = vec3(127,191,168)/255.;
      vec3 col = g < .5 ? mix(c0,c1,g*2.) : mix(c1,c2,g*2.-1.);
      gl_FragColor = vec4(col*a, a);
    }`;

  const compile = (type: number, src: string) => {
    const o = gl.createShader(type);
    if (!o) return null;
    gl.shaderSource(o, src);
    gl.compileShader(o);
    return o;
  };
  const prog = gl.createProgram();
  const vsObj = compile(gl.VERTEX_SHADER, vs);
  const fsObj = compile(gl.FRAGMENT_SHADER, fs);
  if (!prog || !vsObj || !fsObj) return null;
  gl.attachShader(prog, vsObj);
  gl.attachShader(prog, fsObj);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const art = document.createElement("canvas");
  art.width = 2048;
  art.height = 1280;
  const ctx = art.getContext("2d");
  if (!ctx) return null;
  ctx.scale(1.6, 1.6);
  ctx.fill(new Path2D(pathEl.getAttribute("d") || ""), "evenodd");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, art);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  art.width = 0;
  art.height = 0;

  const [uSize, uT, uDpr, uAmp, uMouse] = ["size", "t", "dpr", "amp", "mouse"].map((n) =>
    gl.getUniformLocation(prog, n)
  );
  const svg = pathEl.ownerSVGElement;
  if (svg) svg.style.display = "none";

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const goal = { x: 0, y: 0, on: 0 };
  const at = { x: 0, y: 0, on: 0 };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let prev = 0;

  const request = () => {
    frame = frame || requestAnimationFrame(draw);
  };

  const draw = (now: number) => {
    frame = 0;
    const settling =
      Math.abs(goal.on - at.on) +
        Math.abs(goal.x - at.x) / 100 +
        Math.abs(goal.y - at.y) / 100 >
      0.005;
    if (!still.matches && !settling && now - prev < 32) {
      request();
      return;
    }

    const step = 1 - Math.exp(-Math.min(0.05, (now - prev) / 1000) * EASE);
    prev = now;
    at.x += (goal.x - at.x) * step;
    at.y += (goal.y - at.y) * step;
    at.on += (goal.on - at.on) * step;

    gl.uniform1f(uT, still.matches ? 0 : (now / 1000) * WAVE_SPEED);
    gl.uniform1f(uAmp, still.matches ? 0 : WAVE_SIZE);
    gl.uniform3f(uMouse, at.x, at.y, still.matches ? 0 : at.on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still.matches) request();
  };

  const resize = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uSize, width, height);
    gl.uniform1f(uDpr, dpr);
    request();
  });
  resize.observe(canvas);

  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    goal.x = e.clientX - r.left;
    goal.y = e.clientY - r.top;
    if (at.on < 0.01) {
      at.x = goal.x;
      at.y = goal.y;
    }
    goal.on = 1;
  };
  const leave = () => {
    goal.on = 0;
  };
  const lift = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") leave();
  };

  const ac = new AbortController();
  const listen = (target: EventTarget, type: string, fn: any) =>
    target.addEventListener(type, fn, { passive: true, signal: ac.signal });
  listen(window, "pointermove", move);
  listen(window, "pointerdown", move);
  listen(window, "pointerup", lift);
  listen(window, "pointercancel", leave);
  listen(document.documentElement, "pointerleave", leave);
  listen(still, "change", request);
  listen(canvas, "webglcontextlost", () => {
    cancelAnimationFrame(frame);
    if (svg) svg.style.display = "";
    canvas.hidden = true;
  });

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    ac.abort();
    if (svg) svg.style.display = "";
  };
}

export function AuthWaveShell({
  title,
  subtitle,
  isRtl = false,
  allowOverflow = false,
  maxWidthClass = "max-w-[390px]",
  onBack,
  hideBack = false,
  children,
}: {
  title: string;
  subtitle: string;
  isRtl?: boolean;
  allowOverflow?: boolean;
  maxWidthClass?: string;
  onBack?: () => void;
  hideBack?: boolean;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !pathRef.current) return;
    const cleanup = runWaves(canvasRef.current, pathRef.current);
    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="relative min-h-screen w-full overflow-hidden flex items-start sm:items-center justify-center px-4 pt-5 pb-12 sm:py-4"
      style={{
        background: "#F3F6F1",
        color: "#17261F",
      }}
    >
      <style>{`
        .auth-waves { transform-origin: 640px 400px; transform: scale(1.15); }
        .auth-crest path { animation: authCrestRoll 9s linear infinite; }
        .auth-crest .back { animation-duration: 15s; animation-direction: reverse; }
        .auth-crest .mid { animation-duration: 12s; }
        @keyframes authCrestRoll { to { transform: translateX(-400px); } }
        @media (prefers-reduced-motion: reduce) { .auth-crest path { animation: none; } }
        @keyframes authFieldEnter {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .auth-field-enter {
          opacity: 0;
          animation: authFieldEnter 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .auth-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .auth-input {
          width: 100%;
          height: 40px;
          border: 1px solid #7C8C82;
          border-radius: 10px;
          background: #FFFFFF;
          color: #17261F;
          font-size: 14.5px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
          outline: none;
        }
        .auth-input:focus {
          border-color: #1F5C43;
          box-shadow: 0 0 0 3px rgba(31, 92, 67, 0.14);
          transform: translateY(-1px);
        }
      `}</style>

      {/* Static SVG fallback */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1280 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="authWaveGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1280" y2="800">
            <stop offset="0" stopColor="#8DBF8B" />
            <stop offset=".5" stopColor="#CFE3B4" />
            <stop offset="1" stopColor="#7FBFA8" />
          </linearGradient>
        </defs>
        <path ref={pathRef} d={AUTH_WAVE_PATH} fill="url(#authWaveGrad)" fillRule="evenodd" className="auth-waves" />
      </svg>

      {/* WebGL animated wave canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block pointer-events-none"
      />

      {/* Centered Card */}
      <main
        className={`relative z-10 w-full ${maxWidthClass} bg-white rounded-[26px] ${allowOverflow ? "overflow-visible" : "overflow-hidden"} flex flex-col gap-3 px-6 sm:px-7 pb-10 sm:pb-6`}
        style={{ boxShadow: "0 24px 60px rgba(23, 38, 31, 0.18)" }}
      >
        <header className="relative h-[122px] sm:h-[138px] -mx-6 sm:-mx-7 text-white overflow-hidden rounded-t-[26px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 400 196"
            preserveAspectRatio="none"
            className="auth-crest absolute inset-0 w-full h-full block"
          >
            <path
              className="back"
              d="M0 164C70 134 130 134 200 164S330 194 400 164C470 134 530 134 600 164S730 194 800 164V0H0Z"
              fill="#CFE3B4"
            />
            <path
              className="mid"
              d="M0 158C60 188 140 188 200 158S340 128 400 158C460 188 540 188 600 158S740 128 800 158V0H0Z"
              fill="#5FA374"
            />
            <path
              d="M0 145C80 109 120 123 200 145S330 181 400 145C480 109 520 123 600 145S730 181 800 145V0H0Z"
              fill="#1F5C43"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 400 196"
            preserveAspectRatio="xMaxYMin slice"
            fill="none"
            stroke="#CFE3B4"
            strokeWidth="1.5"
            className="absolute inset-0 w-full h-full opacity-35"
          >
            <path d="M400 96C372 104 346 92 340 68S314 40 292 34S268 14 270 0" />
            <path d="M400 116C362 128 326 108 320 80S292 58 270 48S244 20 248 0" />
            <path d="M400 74C384 78 368 72 362 52S338 24 316 20S292 8 292 0" />
            <path d="M400 50C390 52 384 44 380 32S362 10 340 8S318 2 318 0" />
          </svg>
          <div className="relative px-6 sm:px-7 pt-3.5 sm:pt-5">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label={isRtl ? "رجوع" : "Back"}
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-white/85 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1 mb-2.5 transition-colors cursor-pointer"
              >
                {isRtl ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
                <span>{isRtl ? "رجوع" : "Back"}</span>
              </button>
            ) : hideBack ? null : (
              <Link
                href="/"
                aria-label={isRtl ? "رجوع" : "Back"}
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-white/85 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1 mb-2.5 transition-colors"
              >
                {isRtl ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
                <span>{isRtl ? "رجوع" : "Back"}</span>
              </Link>
            )}
            <h1 className="m-0 mb-1 text-[27px] font-extrabold tracking-tight leading-tight">
              {title}
            </h1>
            <p className="m-0 text-[14px] text-[#DCEBD3] font-medium">{subtitle}</p>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
