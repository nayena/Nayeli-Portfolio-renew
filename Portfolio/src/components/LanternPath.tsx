import { useEffect, useRef } from "react";
import type { Post } from "../data/posts";

/**
 * The blog as a tiny side-scroller. Every post is a lantern on the path; mochi
 * walks to the selected one, and lanterns stay lit once their post is read.
 * Drawn at 1/3 size and scaled up so the pixels stay chunky.
 */

const SCALE = 3;
const H = 60;
const GROUND = 48;
const GAP = 62; // least distance between lanterns, in art pixels

const MOCHI = [
  "........gg......",
  ".....gggg.......",
  ".......g........",
  ".....oooooo.....",
  "...oowwwwwwoo...",
  "..owwwwwwwwwwo..",
  ".owwwwwwwwwwwwo.",
  ".owwwewwwwewwwo.",
  ".owwwewwwwewwwo.",
  ".owppwwmmwwppwo.",
  ".owwwwwwwwwwsso.",
  "..owwwwwwwssso..",
  "...oooooooooo...",
];

const PALETTES = {
  dark: {
    sky: ["#0a1020", "#0f1830", "#16223f", "#1f2d4f"],
    star: "#c7d9f5",
    orb: "#f6e7b0",
    far: "#17233f",
    near: "#101a30",
    grass: "#2c5a52",
    blade: "#3f7a6a",
    dirt: "#152426",
    post: "#5b6b86",
    outline: "#0a0f1a",
  },
  light: {
    sky: ["#a9d3ee", "#bfe0f0", "#d8ebee", "#f1efdc"],
    star: "#ffffff",
    orb: "#fff3c4",
    far: "#a3c6c4",
    near: "#7fae9f",
    grass: "#5d9a72",
    blade: "#48805d",
    dirt: "#a9835f",
    post: "#5a4a42",
    outline: "#3b3a45",
  },
} as const;

const SPRITE = { g: "#6cbf6b", w: "#fdfaf3", s: "#e3dccf", p: "#f5a9b0", m: "#8a4b52", e: "#22222c" };

/** Repeatable scatter, so the scenery never jumps between frames. */
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

function layout(count: number, view: number) {
  const roomy = count * GAP <= view;
  const at = (i: number) =>
    Math.round(roomy ? (view * (i + 0.5)) / Math.max(1, count) : GAP * (i + 0.5));
  return { at, world: roomy ? view : count * GAP };
}

interface Props {
  posts: Post[];
  index: number;
  read: string[];
  theme: "dark" | "light";
  paused?: boolean;
  /** Bump to make mochi hop. */
  hops: number;
  onSelect: (index: number) => void;
  onOpen: (index: number) => void;
  onHop: () => void;
}

export default function LanternPath(props: Props) {
  const { posts, index, read, theme, paused = false, hops, onSelect, onOpen, onHop } = props;
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mochiRef = useRef<HTMLButtonElement>(null);
  const live = useRef({ posts, index, read, theme });
  const hopRef = useRef(false);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { posts, index, read, theme };
    kick.current();
  }, [posts, index, read, theme]);

  useEffect(() => {
    if (hops > 0) hopRef.current = true;
  }, [hops]);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0;
    let x = NaN; // mochi, in world pixels
    let cam = 0;
    let lift = 0;
    let vy = 0;
    let facing = 1;
    let raf = 0;
    let last = 0;
    let visible = true;

    const px = (color: string, left: number, top: number, w = 1, h = 1) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(left), Math.round(top), w, h);
    };

    const draw = (t: number, walking: boolean) => {
      const s = live.current;
      const c = PALETTES[s.theme];
      const dark = s.theme === "dark";
      const { at } = layout(s.posts.length, W);

      c.sky.forEach((band, i) => px(band, 0, i * 12, W, i === 3 ? H : 12));

      if (dark) {
        for (let i = 0; i < W / 5; i++) {
          if (Math.sin(t / 700 + i * 1.9) > -0.6)
            px(c.star, rand(i) * W, rand(i + 400) * 28);
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const span = W + 40;
          const cx = ((rand(i + 60) * span + t / 260) % span) - 25;
          const cy = 6 + rand(i + 80) * 14;
          px(c.star, cx, cy, 18, 3);
          px(c.star, cx + 4, cy - 2, 9, 2);
        }
      }

      // moon or sun, with stepped edges
      const ox = Math.round(W * 0.75);
      [[3, 8], [1, 12], [0, 14], [0, 14], [0, 14], [1, 12], [3, 8]].forEach(([dx, w], i) =>
        px(c.orb, ox + dx, 5 + i * 2, w, 2)
      );

      // hills and pines drift slower than the path
      for (let i = 0; i < W; i++) {
        const u = i + cam * 0.25;
        const top = 34 + Math.round(Math.sin(u / 23) * 4 + Math.sin(u / 11) * 2);
        px(c.far, i, top, 1, H - top);
      }
      const shift = Math.round(cam * 0.5);
      for (let k = Math.floor((shift - 12) / 13); k * 13 < shift + W + 12; k++) {
        const tall = 9 + Math.floor(rand(k + 200) * 9);
        const cx = k * 13 + Math.floor(rand(k + 300) * 7) - shift;
        for (let r = 0; r < tall; r++) {
          const half = Math.floor((r % 5) / 1.6 + r / 5);
          px(c.near, cx - half, GROUND - tall + r, half * 2 + 1, 1);
        }
      }

      px(c.dirt, 0, GROUND, W, H - GROUND);
      px(c.grass, 0, GROUND, W, 3);
      for (let k = Math.floor(cam / 4); k * 4 < cam + W; k++) {
        const r = rand(k + 900);
        const gx = k * 4 - cam;
        if (r > 0.55) px(c.blade, gx, GROUND - 1 - (r > 0.85 ? 1 : 0), 1, r > 0.85 ? 3 : 2);
        if (r < 0.18) px(c.grass, gx, GROUND + 6 + Math.floor(r * 25), 2, 1);
      }

      s.posts.forEach((post, i) => {
        const lx = at(i) - Math.round(cam) + 11;
        if (lx < -30 || lx > W + 30) return;
        const lit = s.read.includes(post.slug);
        if (lit) {
          const pulse = Math.sin(t / 420 + i) > 0.2 ? 1 : 0;
          ctx.globalAlpha = dark ? 0.14 : 0.24;
          [14 + pulse, 10, 6].forEach((r) => {
            px("#ffcf6b", lx - r + 1, 25 - r + 3, r * 2, r * 2 - 6);
            px("#ffcf6b", lx - r + 4, 25 - r, r * 2 - 6, r * 2);
          });
          ctx.globalAlpha = 1;
        }
        px(c.post, lx, 29, 2, GROUND - 29);
        px(c.post, lx - 1, GROUND - 1, 4, 1);
        px(c.outline, lx - 3, 20, 8, 10);
        px(c.post, lx - 2, 18, 6, 2);
        px(lit ? "#ffd977" : dark ? "#2a3650" : "#8d99a6", lx - 2, 21, 6, 8);
        if (lit) px("#fff6d6", lx, 23, 2, 4);
        if (i === s.index) {
          const by = 9 + (Math.sin(t / 240) > 0 ? 1 : 0);
          const mark = dark ? "#fdfaf3" : c.outline;
          px(mark, lx - 2, by, 6, 2);
          px(mark, lx - 1, by + 2, 4, 1);
          px(mark, lx, by + 3, 2, 1);
        }
      });

      // mochi
      const step = walking ? Math.floor(t / 110) % 2 : 0;
      const breathe = !walking && lift === 0 && Math.sin(t / 500) > 0.3 ? 1 : 0;
      const mx = Math.round(x - cam) - 8;
      const my = GROUND - 14 - Math.round(lift) - (walking ? step : 0) + breathe;
      ctx.globalAlpha = 0.25;
      px("#000000", mx + 3, GROUND + 1, 10, 1);
      ctx.globalAlpha = 1;
      const feet = GROUND - 2 - Math.round(lift);
      px(c.outline, mx + 4 - (walking && step ? 1 : 0), feet, 3, 2);
      px(c.outline, mx + 9 + (walking && !step ? 1 : 0), feet, 3, 2);
      const blink = t % 3800 < 130;
      MOCHI.forEach((row, r) => {
        for (let k = 0; k < 16; k++) {
          const ch = row[facing > 0 ? k : 15 - k];
          if (ch === ".") continue;
          const color =
            ch === "o" ? c.outline : ch === "e" && blink && r === 7 ? SPRITE.w : SPRITE[ch as keyof typeof SPRITE];
          px(color, mx + k, my + r);
        }
      });

      if (trackRef.current) trackRef.current.style.transform = `translateX(${-Math.round(cam) * SCALE}px)`;
      if (mochiRef.current)
        mochiRef.current.style.transform = `translateX(${Math.round(x - cam) * SCALE}px)`;
    };

    const tick = (t: number, still = false) => {
      const s = live.current;
      const dt = Math.min(50, t - last || 16);
      last = t;
      const { at, world } = layout(s.posts.length, W);
      const goal = at(s.index) - 6;
      const clampCam = (v: number) => Math.max(0, Math.min(world - W, v));
      if (Number.isNaN(x) || still) {
        x = goal;
        cam = clampCam(x - W / 2);
      }
      const gap = goal - x;
      const walking = Math.abs(gap) > 0.5;
      if (walking) {
        facing = Math.sign(gap);
        // long walks speed up, so nobody waits for mochi
        const speed = Math.max(0.06, Math.abs(gap) / 650);
        x += Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
      }
      cam += (clampCam(x - W / 2) - cam) * Math.min(1, dt / 160);
      if (hopRef.current) {
        hopRef.current = false;
        if (lift === 0 && !still) vy = 0.13;
      }
      if (vy !== 0 || lift > 0) {
        lift += vy * dt;
        vy -= 0.00048 * dt;
        if (lift <= 0) lift = vy = 0;
      }
      draw(still ? 1000 : t, walking);
    };

    const loop = (t: number) => {
      tick(t);
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      if (!W) return;
      if (reduce.matches) tick(performance.now(), true);
      else if (visible && !paused) raf = requestAnimationFrame(loop);
    };
    kick.current = () => {
      if (reduce.matches && W) tick(performance.now(), true);
    };

    const resize = new ResizeObserver(() => {
      const next = Math.ceil(box.clientWidth / SCALE);
      if (!next || next === W) return;
      W = next;
      canvas.width = W;
      canvas.height = H;
      canvas.style.width = `${W * SCALE}px`;
      x = NaN;
      // hit areas share the art's coordinates
      const { at } = layout(live.current.posts.length, W);
      trackRef.current?.querySelectorAll<HTMLElement>("[data-lantern]").forEach((el, i) => {
        el.style.left = `${(at(i) + 12) * SCALE}px`;
      });
      sync();
    });
    resize.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    seen.observe(box);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      reduce.removeEventListener("change", sync);
    };
  }, [paused]);

  return (
    <div ref={boxRef} className="lantern-path" style={{ height: H * SCALE }}>
      <canvas ref={canvasRef} aria-hidden style={{ height: H * SCALE }} />
      <div ref={trackRef} className="absolute inset-y-0 left-0">
        {posts.map((post, i) => (
          <button
            key={post.slug}
            type="button"
            data-lantern
            className="lantern-hit"
            aria-label={`Read: ${post.title}`}
            onMouseEnter={() => onSelect(i)}
            onFocus={() => onSelect(i)}
            onClick={(e) => {
              e.stopPropagation();
              onOpen(i);
            }}
          />
        ))}
      </div>
      <button
        ref={mochiRef}
        type="button"
        className="mochi-hit"
        aria-label="Make mochi hop"
        tabIndex={-1}
        onClick={(e) => {
          e.stopPropagation();
          onHop();
        }}
      />
    </div>
  );
}
