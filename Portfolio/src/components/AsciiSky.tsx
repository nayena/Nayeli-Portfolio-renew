import { useEffect, useRef } from "react";

/**
 * A living Starry Night drawn in characters: a slow flow field with a few
 * swirling vortices, twinkling stars, and ripples that follow the pointer.
 * Draws one still frame when the visitor prefers reduced motion.
 */

const TAU = Math.PI * 2;
const FPS = 24;

const PALETTES = {
  dark: {
    sky: "#05070d",
    ink: [147, 197, 253], // blue-300
    core: [254, 240, 138], // yellow-200, the vortex hearts
    warm: [245, 176, 106], // lantern light round the hearts
    star: [255, 255, 255],
    alpha: [0.07, 0.5],
  },
  light: {
    sky: "#f4f1ea",
    ink: [31, 41, 55], // gray-800
    core: [42, 142, 224], // site accent
    warm: [190, 98, 30],
    star: [31, 41, 55],
    alpha: [0.06, 0.42],
  },
} as const;

// ---- small seeded value noise ----
function makeNoise(seed = 7) {
  const p = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const fade = (t: number) => t * t * (3 - 2 * t);
  const hash = (x: number, y: number) => p[(p[x & 255] + y) & 255] / 255;
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = fade(x - xi);
    const v = fade(y - yi);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

// direction → stroke character (screen y points down)
const STROKES = ["-", "\\", "|", "/"];
function strokeFor(angle: number) {
  const a = ((angle % Math.PI) + Math.PI) % Math.PI;
  return STROKES[Math.round(a / (Math.PI / 4)) % 4];
}

export default function AsciiSky({ theme }: { theme: "dark" | "light" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const noise = makeNoise(11);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      cols = 0,
      rows = 0,
      cellW = 8,
      cellH = 16,
      fontSize = 14;
    let stars: { c: number; r: number; phase: number; speed: number }[] = [];
    let raf = 0;
    let last = 0;
    let running = false;
    const start = performance.now();

    // pointer, eased so ripples glide
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, energy: 0 };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = w < 640 ? 12 : 14;
      ctx.font = `${fontSize}px "JetBrains Mono Variable", ui-monospace, Menlo, monospace`;
      ctx.textBaseline = "top";
      cellW = Math.ceil(ctx.measureText("M").width);
      cellH = Math.round(fontSize * 1.28);
      cols = Math.ceil(w / cellW) + 1;
      rows = Math.ceil(h / cellH) + 1;

      // stars: deterministic so a resize doesn't reshuffle the sky too much
      const count = Math.round(cols * rows * 0.006);
      stars = Array.from({ length: count }, (_, i) => {
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin(i * 78.233) * 12345.6789) % 1;
        return {
          c: Math.floor(r1 * cols),
          r: Math.floor(r2 * rows),
          phase: r1 * TAU,
          speed: 0.6 + r2 * 1.6,
        };
      });
    };

    const draw = (t: number) => {
      const pal = PALETTES[themeRef.current];
      ctx.fillStyle = pal.sky;
      ctx.fillRect(0, 0, w, h);

      // ease the pointer and let its energy fade when it stops
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      pointer.energy *= 0.975;

      const unit = Math.min(w, h);
      // swirls sit in the margins, where the windows don't cover them
      const vortices = [
        { x: w * 0.07, y: h * (0.12 + 0.02 * Math.sin(t * 0.07)), r: unit * 0.17, spin: 1 },
        { x: w * (0.66 + 0.02 * Math.cos(t * 0.05)), y: h * 0.04, r: unit * 0.13, spin: -1 },
        { x: w * 0.95, y: h * (0.42 + 0.03 * Math.sin(t * 0.06)), r: unit * 0.15, spin: 1 },
        { x: w * (0.86 + 0.015 * Math.sin(t * 0.04)), y: h * 0.93, r: unit * 0.19, spin: -1 },
        { x: w * 0.1, y: h * 0.88, r: unit * 0.13, spin: 1 },
      ];

      // phase of the brush-stroke ribbons: mostly horizontal wind, warped by noise
      const phase = (c: number, r: number) =>
        r * 0.5 + noise(c * 0.035 + t * 0.05, r * 0.07 - t * 0.02) * 7 + c * 0.015 - t * 0.55;

      // bucket draws by alpha level so fillStyle changes stay few
      const LEVELS = 6;
      const buckets: string[][] = Array.from({ length: LEVELS }, () => []);
      const xs: number[][] = Array.from({ length: LEVELS }, () => []);
      const ys: number[][] = Array.from({ length: LEVELS }, () => []);
      const cores: [number, number, string][] = [];
      const warms: [number, number, string, number][] = [];

      for (let r = 0; r < rows; r++) {
        const y = r * cellH;
        for (let c = 0; c < cols; c++) {
          const x = c * cellW;

          // ribbons: crest of the wave = a stroke; tangent from the phase gradient
          const p0 = phase(c, r);
          const gx = phase(c + 1, r) - p0;
          const gy = (phase(c, r + 1) - p0) * (cellW / cellH);
          let tangent = Math.atan2(-gx, gy); // perpendicular to the gradient
          const mask = noise(c * 0.025 - t * 0.02, r * 0.05 + 30); // clear sky vs streams
          let warmth = 0;
          let intensity = (0.5 + 0.5 * Math.sin(p0)) * (0.35 + mask * 0.85);

          // swirls: concentric strokes around each heart
          for (const v of vortices) {
            const dx = x - v.x;
            const dy = (y - v.y) * 1.2;
            const d = Math.hypot(dx, dy);
            if (d > v.r * 1.8) continue;
            const k = Math.exp(-((d / v.r) ** 2) * 1.4);
            const ring = 0.5 + 0.5 * Math.sin(d * 0.13 - t * 1.1 * v.spin);
            const swirl = k * (0.45 + 0.6 * ring);
            if (swirl > intensity * 0.9) {
              intensity = swirl;
              warmth = k;
              tangent = Math.atan2(dy, dx) + Math.PI / 2;
            }
            if (d < v.r * 0.14) cores.push([x, y, d < v.r * 0.07 ? "@" : "o"]);
          }

          // pointer: rings spreading out from the cursor
          if (pointer.energy > 0.02) {
            const dx = x - pointer.x;
            const dy = (y - pointer.y) * 1.2;
            const d = Math.hypot(dx, dy);
            if (d < 300) {
              const fall = Math.exp(-d / 150) * pointer.energy;
              const ring = 0.5 + 0.5 * Math.sin(d * 0.11 - t * 6);
              const ripple = fall * (0.35 + 0.75 * ring);
              if (ripple > intensity * 0.8) {
                intensity = Math.max(intensity, ripple);
                tangent = Math.atan2(dy, dx) + Math.PI / 2;
              }
            }
          }

          if (intensity < 0.5) continue;
          let ch: string;
          const flat = Math.abs(Math.sin(tangent)) < 0.38;
          if (intensity < 0.6) ch = ".";
          else if (flat) ch = intensity > 0.78 ? "~" : "-";
          else ch = strokeFor(tangent);

          if (warmth > 0.45) {
            warms.push([x, y, ch, Math.min(1, intensity)]);
            continue;
          }
          const level = Math.min(LEVELS - 1, Math.floor(((intensity - 0.5) / 0.5) * LEVELS));
          buckets[level].push(ch);
          xs[level].push(x);
          ys[level].push(y);
        }
      }

      const [a0, a1] = pal.alpha;
      const [ir, ig, ib] = pal.ink;
      for (let l = 0; l < LEVELS; l++) {
        const alpha = a0 + ((a1 - a0) * (l + 1)) / LEVELS;
        ctx.fillStyle = `rgba(${ir},${ig},${ib},${alpha.toFixed(3)})`;
        const chars = buckets[l];
        for (let i = 0; i < chars.length; i++) ctx.fillText(chars[i], xs[l][i], ys[l][i]);
      }

      // the inner turns of each swirl glow warm
      const [wr, wg, wb] = pal.warm;
      for (const [x, y, ch, k] of warms) {
        ctx.fillStyle = `rgba(${wr},${wg},${wb},${(a1 * 1.25 * k).toFixed(2)})`;
        ctx.fillText(ch, x, y);
      }

      // vortex hearts
      const [cr, cg, cb] = pal.core;
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${themeRef.current === "dark" ? 0.55 : 0.5})`;
      for (const [x, y, ch] of cores) ctx.fillText(ch, x, y);

      // stars
      const [sr, sg, sb] = pal.star;
      for (const s of stars) {
        const b = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const ch = b > 0.92 ? "✦" : b > 0.6 ? "*" : "·";
        ctx.fillStyle = `rgba(${sr},${sg},${sb},${(0.12 + b * 0.5).toFixed(3)})`;
        ctx.fillText(ch, s.c * cellW, s.r * cellH);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / FPS) return;
      last = now;
      draw((now - start) / 1000);
    };

    const play = () => {
      if (running || reduce.matches || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const redraw = () => {
      if (!running) draw((performance.now() - start) / 1000);
    };
    redrawRef.current = redraw;

    const onResize = () => {
      setup();
      redraw();
    };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (pointer.x < -9000) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.energy = Math.min(1, pointer.energy + (e.pointerType === "mouse" ? 0.15 : 0.6));
    };
    const onVisibility = () => (document.hidden ? pause() : play());
    const onMotionPref = () => {
      if (reduce.matches) {
        pause();
        redraw();
      } else play();
    };

    setup();
    // draw once now, again once the webfont is ready (glyph widths change)
    draw(0);
    document.fonts?.ready.then(() => {
      setup();
      redraw();
    });
    play();

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onMotionPref);
    return () => {
      pause();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotionPref);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
