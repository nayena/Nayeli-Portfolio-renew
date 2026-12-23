import { useEffect, useRef } from "react";
import { COLS, ROWS, SCENES, type Grid, type SceneName } from "./portholeScenes";

/**
 * A round window onto a scene drawn in glowing characters. It opens from the
 * middle, follows the pointer a little, and rests while off screen. Visitors
 * who prefer reduced motion get one still frame.
 */
const FPS = 14;
const FONT = '"JetBrains Mono Variable", ui-monospace, Menlo, monospace';
const RIM = ["#7a4a24", "#c47a38", "#f0a45a", "#ffd08a", "#c47a38"];

export default function Porthole({ scene, label }: { scene: SceneName; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const bloom = document.createElement("canvas");
    const bctx = bloom.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const grid: Grid = { ch: [], fg: [] };
    const start = performance.now();
    let raf = 0;
    let last = 0;
    let visible = true;
    let cw = 0;
    let rh = 0;
    let px = 0;
    let target = 0;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      bloom.width = Math.max(1, canvas.width >> 3);
      bloom.height = Math.max(1, canvas.height >> 3);
      cw = canvas.width / COLS;
      rh = canvas.height / ROWS;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${(cw * 1.62).toFixed(2)}px ${FONT}`;
    };

    const draw = (t: number, open: number) => {
      if (!canvas.width) return;
      grid.ch = new Array(COLS * ROWS).fill(" ");
      grid.fg = new Array(COLS * ROWS).fill("");
      SCENES[scene](grid, t, px);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#05070d";
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < ROWS; r++) {
        const dy = (r + 0.5) / (ROWS / 2) - 1;
        for (let c = 0; c < COLS; c++) {
          const dx = (c + 0.5) / (COLS / 2) - 1;
          const d = Math.hypot(dx, dy);
          if (d > 0.985) continue;
          let ch = grid.ch[r * COLS + c];
          let fg = grid.fg[r * COLS + c];
          if (d > 0.87) {
            // brass rim, with a slow glint running round it
            const a = Math.atan2(dy, dx);
            const layer = Math.min(3, Math.floor((d - 0.87) / 0.029));
            const glint = Math.cos(a * 1 - t * 0.35) > 0.93;
            const steep = Math.abs(dx) > 0.8;
            const flat = Math.abs(dy) > 0.86;
            ch = layer === 1 ? "%" : layer === 2 ? "=" : flat ? "-" : steep ? "|" : dx * dy > 0 ? "/" : "\\";
            fg = glint ? "#fff0c4" : RIM[layer];
          } else if (d > open) continue;
          if (ch === " " || !fg) continue;
          ctx.fillStyle = fg;
          ctx.fillText(ch, (c + 0.5) * cw, (r + 0.5) * rh);
        }
      }

      // glow: a tiny copy, scaled back up and added on top
      if (bctx) {
        bctx.clearRect(0, 0, bloom.width, bloom.height);
        bctx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.6;
        ctx.drawImage(bloom, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    };

    const still = () => draw(8, 1);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / FPS) return;
      last = now;
      px += (target - px) * 0.15;
      const t = (now - start) / 1000;
      draw(t + 8, 1 - (1 - Math.min(1, t / 1.1)) ** 3);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) still();
      else if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      setup();
      if (reduce.matches) still();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") target = (e.clientX / window.innerWidth) * 2 - 1;
    };

    const sizes = new ResizeObserver(resize);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    resize();
    update();
    document.fonts?.ready.then(resize);
    sizes.observe(canvas);
    seen.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", update);
    };
  }, [scene]);

  return <canvas ref={ref} role="img" aria-label={label} className="porthole" />;
}
