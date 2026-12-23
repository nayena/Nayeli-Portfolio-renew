/**
 * Scenes seen through the porthole. Each one paints a COLS x ROWS grid of
 * coloured characters, back to front. `t` is seconds; `px` is the pointer
 * from -1 to 1, used to slide near layers more than far ones.
 */
export const COLS = 84;
export const ROWS = 42;

export type SceneName = "harbor" | "desk" | "lanterns";

export interface Grid {
  ch: string[];
  fg: string[];
}

const TAU = Math.PI * 2;
/** Stable random number for a cell, 0 to 1. */
const rnd = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const pick = (chars: string, n: number) => chars[Math.floor(n * chars.length) % chars.length];

const brush = (g: Grid) => {
  const put = (x: number, y: number, ch: string, fg: string) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    g.ch[y * COLS + x] = ch;
    g.fg[y * COLS + x] = fg;
  };
  const text = (x: number, y: number, s: string, fg: string) => {
    for (let i = 0; i < s.length; i++) if (s[i] !== " ") put(x + i, y, s[i], fg);
  };
  const fill = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    cell: (x: number, y: number) => [string, string] | null
  ) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = cell(x, y);
        if (c) put(x, y, c[0], c[1]);
      }
  };
  return { put, text, fill };
};

/** Boston across the Charles at sunset: skyline, a sailboat, fall leaves. */
function harbor(g: Grid, t: number, px: number) {
  const { put, text, fill } = brush(g);
  const horizon = 21;
  const sky = ["#3b5fc0", "#4a74d6", "#6a8be6", "#9a94e0", "#cf93c4", "#f09a92", "#f8a865", "#fbc46a"];

  fill(0, 0, COLS - 1, horizon, (x, y) => {
    const band = Math.min(sky.length - 1, Math.floor((y / horizon) * sky.length + rnd(x, y) * 0.7));
    return [pick(y < 10 ? "**+*" : "*#**", rnd(x, y + 9)), sky[band]];
  });

  // clouds
  for (const [cx, cy, len, v] of [[12, 5, 15, 0.5], [50, 8, 19, 0.35], [84, 3, 12, 0.6]]) {
    const x0 = ((cx + t * v) % (COLS + 24)) - 20;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < len - r * 3; i++)
        put(x0 + i + r * 4, cy + r, i === 0 ? "\\" : "@", r === 1 ? "#ffe9e2" : "#e9dcf5");
  }

  // sun, low over the river
  const sunX = 22 - px;
  fill(10, 13, 34, horizon, (x, y) => {
    const d = Math.hypot((x - sunX) / 1.9, y - 18.5);
    return d < 3.4 ? ["@", "#fff0b8"] : d < 4.4 ? ["%", "#ffd070"] : null;
  });

  // skyline: [left, width, height, colour]
  const far = -px * 1.2;
  const towers: [number, number, number, string][] = [
    [2, 6, 4, "#7a6bb0"], [8, 5, 6, "#6c62ab"], [30, 6, 5, "#7a6bb0"], [35, 5, 8, "#5f5aa6"],
    [40, 7, 14, "#5661b8"], [47, 5, 6, "#7a6bb0"], [51, 6, 12, "#4c70c9"], [57, 6, 7, "#6c62ab"],
    [62, 5, 9, "#5f5aa6"], [67, 7, 5, "#7a6bb0"], [74, 9, 4, "#6c62ab"],
  ];
  for (const [l, w, h, col] of towers)
    for (let y = horizon - h; y < horizon; y++)
      for (let x = l; x < l + w; x++) {
        const lit = rnd(x * 3 + l, y * 7) > 0.66 && Math.sin(t * 0.5 + rnd(x, y) * 40) > -0.75;
        const edge = x === l || x === l + w - 1;
        put(x + far, y, y === horizon - h ? "=" : edge ? "|" : lit ? "o" : "H", lit && !edge ? "#ffe08a" : col);
      }
  // antenna, and the gold dome on the hill
  for (let y = 4; y < 7; y++) put(43 + far, y, "|", "#b9c2ff");
  put(43 + far, 3, Math.sin(t * 3) > 0 ? "*" : ".", "#ff6b5e");
  text(68 + far, 14, "_@_", "#ffd76a");
  text(67 + far, 15, "@@@@@", "#ffc94d");

  // trees on the far bank
  fill(0, horizon - 1, COLS - 1, horizon, (x, y) => [
    pick("%&#&", rnd(x, y)),
    ["#f0713c", "#f5a03c", "#e4503a", "#e8c04a", "#7fae5a"][Math.floor(rnd(x >> 1, y) * 5)],
  ]);

  // water carries the sky, the sun and the city lights
  fill(0, horizon + 1, COLS - 1, ROWS - 1, (x, y) => {
    const d = y - horizon;
    const wave = Math.sin(x * 0.28 + y * 1.7 - t * 1.4) + Math.sin(x * 0.11 - y * 0.8 + t * 0.8);
    const ch = wave > 0.9 ? "~" : wave > -0.2 ? "=" : "-";
    const glint = Math.abs(x - sunX + Math.sin(y * 1.3 + t * 1.6) * 2.2) < 3.2 - d * 0.06;
    if (glint) return [wave > 0 ? "#" : "~", d < 7 ? "#ffd98a" : "#f7a86a"];
    if (d < 7 && rnd(x >> 1, 3) > 0.72 && wave > 0) return ["|", "#d9a066"];
    return [ch, d < 4 ? "#c58fb8" : d < 9 ? "#7f8fdc" : wave > 0.9 ? "#7fa6f5" : "#4470c8"];
  });

  // sailboat
  const bx = ((t * 1.1 + 50) % (COLS + 26)) - 12;
  const by = 28 + Math.sin(t * 1.2) * 0.45;
  for (let i = 0; i < 7; i++) {
    put(bx, by - i, "|", "#f3e3c8");
    for (let j = 1; j <= 7 - i; j++) put(bx + j, by - i, j === 7 - i ? "\\" : "@", "#fff6e6");
    for (let j = 1; j <= (6 - i) * 0.6; j++) put(bx - j, by - i, "/", "#ffb08a");
  }
  text(bx - 5, by + 1, "\\%%%%%%%%%%%%/", "#d9764a");
  text(bx - 4, by + 2, "~-~~-~~-~~~-", "#cfe0ff");

  // leaves close to the window
  const near = -px * 4;
  const leaf = ["#ff7a3d", "#ffab45", "#e8482f", "#ffd05a"];
  for (let i = 0; i < 300; i++) {
    const a = rnd(i, 1) * TAU;
    const r = Math.sqrt(rnd(i, 2));
    const sway = Math.sin(t * 0.9 + rnd(i, 3) * 5) * 0.8;
    put(72 + Math.cos(a) * r * 15 + near + sway, 33 + Math.sin(a) * r * 7, pick("%&@*", rnd(i, 4)), leaf[i % 4]);
  }
  for (let i = 0; i < 7; i++) {
    const fall = (t * (0.9 + rnd(i) * 0.7) + rnd(i, 5) * 40) % 40;
    put(64 - fall * 0.7 + Math.sin(t + i) * 3 + near, 6 + fall, "*", leaf[i % 4]);
  }
}

const CODE: [number, string, string][] = [
  [0, "import { useState }", "#c79bff"],
  [0, "from 'react'", "#8fe0a8"],
  [0, "", ""],
  [0, "function idea() {", "#7fb4ff"],
  [2, "const [boba, add]", "#ffd97a"],
  [4, "= useState(1)", "#ff9e7a"],
  [2, "while (awake) {", "#c79bff"],
  [4, "build(something)", "#e8edf7"],
  [4, "add(boba + 1)", "#8fe0a8"],
  [2, "}", "#c79bff"],
  [0, "}", "#7fb4ff"],
];

/** A desk late at night: code typing itself, boba, a lamp, mochi keeping company. */
function desk(g: Grid, t: number, px: number) {
  const { put, text, fill } = brush(g);
  const deskY = 32;
  const far = -px;
  const lampX = 67;

  // wall, lit by the lamp
  fill(0, 0, COLS - 1, deskY, (x, y) => {
    const d = Math.hypot((x - lampX) / 1.9, y - 17);
    const n = rnd(x, y);
    if (y > 13 && Math.abs(x - lampX) < 4 + (y - 13) * 0.95) return [pick(";:;|", n), y < 22 ? "#e9c46a" : "#b8964e"];
    return d < 13 ? [pick(";:.;", n), "#8a6a44"] : [pick(".:. ", n), "#4a4668"];
  });

  // window: night, moon, stars
  fill(8, 4, 27, 17, (x, y) => {
    const X = x + far;
    if (y === 4 || y === 17) return ["=", "#d08a4c"];
    if (x === 8 || x === 27 || x === 17) return ["|", "#d08a4c"];
    if (Math.hypot((X - 22) / 1.9, y - 8) < 1.8) return ["@", "#fff3c4"];
    const n = rnd(Math.round(X), y);
    if (n > 0.93) return [Math.sin(t * 2 + n * 300) > 0 ? "*" : ".", "#dfe7ff"];
    return ["-", y > 12 ? "#4b62b8" : "#33478f"];
  });

  // lamp
  for (let y = 0; y < 9; y++) put(lampX, y, "|", "#c9a27a");
  for (let i = 0; i < 5; i++)
    for (let x = -3 - i; x <= 3 + i; x++) put(lampX + x, 9 + i, Math.abs(x) === 3 + i ? (x < 0 ? "/" : "\\") : "%", i < 3 ? "#5fcf9a" : "#8cf0bb");
  text(lampX - 4, 14, "@@@@@@@@@", "#fff4c9");

  // monitor
  const mx = 25;
  fill(mx, 13, mx + 31, 28, (x, y) => {
    if (y === 13 || y === 28) return ["#", "#a9b4d0"];
    if (x === mx || x === mx + 31) return ["|", "#a9b4d0"];
    return rnd(x, y) > 0.8 ? [".", "#25406e"] : [" ", ""];
  });
  text(mx + 12, 29, "||||||||", "#8a94b5");
  text(mx + 8, 30, "================", "#a9b4d0");
  const total = CODE.reduce((n, l) => n + l[1].length, 0);
  let left = Math.floor((t * 11 + 60) % (total + 70)); // pause on the finished file
  CODE.forEach(([indent, line, color], i) => {
    if (left <= 0) return;
    const shown = line.slice(0, left);
    text(mx + 3 + indent, 15 + i, shown, color);
    left -= line.length;
    if (left <= 0 || i === CODE.length - 1)
      if (t % 1 < 0.55) put(mx + 3 + indent + shown.length, 15 + i, "#", "#93c5fd");
  });

  // desk top
  fill(0, deskY - 1, COLS - 1, ROWS - 1, (x, y) => {
    if (y < deskY && g.ch[y * COLS + x] === "=") return null;
    const warm = Math.abs(x - lampX) < 18;
    const grain = rnd(x >> 2, y);
    return [y === deskY - 1 ? "=" : grain > 0.7 ? "-" : grain > 0.4 ? "=" : "#", warm ? "#e09a55" : y < 36 ? "#b06f3e" : "#8a5534"];
  });
  text(mx + 4, 34, "[][][][][][][][][][][]", "#cfd8ee");
  text(mx + 3, 35, "[][][][][][][][][][][][]", "#aab6d6");
  text(mx + 4, 36, "[][][__________][][][]", "#cfd8ee");

  // boba: tea fading into milk, pearls that bob
  const cx = 58 - px * 1.5;
  for (let y = 13; y < 18; y++) put(cx + 8 - (y - 13) * 0.5, y, "/", "#ff8fa3");
  text(cx - 1, 17, "______________", "#f7f3ea");
  for (let y = 18; y <= 32; y++) {
    const inset = Math.floor((y - 18) * 0.15);
    put(cx + inset, y, "|", "#f7f3ea");
    put(cx + 11 - inset, y, "|", "#f7f3ea");
    for (let x = cx + 1 + inset; x < cx + 11 - inset; x++) {
      const n = rnd(Math.round(x), y);
      const tea = ["#fff1dc", "#f6d9b0", "#e8b27a", "#d6935a"][Math.min(3, Math.floor((y - 18) / 3 + n * 0.8))];
      put(x, y, y < 20 ? "~" : pick("%8%@", n), tea);
    }
  }
  for (let i = 0; i < 18; i++)
    put(cx + 3 + ((i * 1.7) % 7), 32 - (i % 3) + Math.sin(t * 1.4 + i) * 0.4, "@", i % 2 ? "#5b3226" : "#7a4636");
  text(cx + 2, 33, "========", "#f7f3ea");

  // mochi, breathing
  const my = Math.sin(t * 1.8) > 0.3 ? 1 : 0;
  const blink = t % 4.2 < 0.18;
  text(17, 24 + my, "\\|/", "#7fe08f");
  text(14, 25 + my, ".-'''''-.", "#fff7ee");
  text(12, 26 + my, "/@@@@@@@@@@\\", "#fff7ee");
  text(11, 27 + my, "(@@@@@@@@@@@@)", "#fff7ee");
  for (let y = 28 + my; y < 31; y++) text(11, y, "(@@@@@@@@@@@@)", "#fff1e4");
  text(12, 31, "\\@@@@@@@@@@/", "#f3dccb");
  for (const d of [0, 1]) put(14 + d, 28 + my, blink ? "-" : " ", "#8a6a70");
  for (const d of [0, 1]) put(20 + d, 28 + my, blink ? "-" : " ", "#8a6a70");
  text(17, 29 + my, "vv", "#c2405e");
  text(12, 29 + my, "%%", "#ff7f98");
  text(22, 29 + my, "%%", "#ff7f98");
}

/** A hillside teahouse under strings of red lanterns, fireflies in the mist. */
function lanterns(g: Grid, t: number, px: number) {
  const { put, text, fill } = brush(g);
  const far = -px;

  fill(0, 0, COLS - 1, ROWS - 1, (x, y) => {
    const n = rnd(x, y);
    if (n > 0.975 && y < 20) return [Math.sin(t * 1.8 + n * 900) > -0.2 ? "*" : ".", "#f2ecff"];
    return [pick("..:.", rnd(y, x)), y < 9 ? "#38458f" : y < 17 ? "#4d53a6" : "#6e5da8"];
  });

  // moon with a halo
  fill(6, 3, 38, 18, (x, y) => {
    const d = Math.hypot((x - 23 - far) / 1.9, y - 10);
    if (d < 4) return [rnd(x >> 1, y) > 0.78 ? "o" : "@", rnd(x >> 1, y) > 0.78 ? "#e2cf9a" : "#fff3cc"];
    return d < 5.6 + Math.sin(t * 0.7) * 0.3 ? [":", "#c9b98f"] : null;
  });

  // mountains, back to front
  const ridges: [number, number, number, string, string][] = [
    [19, 4.5, 0.11, "^", "#5f7fc4"],
    [24, 3.6, 0.16, "%", "#3f9c97"],
    [29, 2.6, 0.21, "&", "#2f7d63"],
  ];
  ridges.forEach(([base, amp, f, ch, col], i) => {
    for (let x = 0; x < COLS; x++) {
      const X = x + px * (i + 1);
      const top = base + Math.sin(X * f + i * 2) * amp * 0.6 + Math.sin(X * f * 2.3 + i) * amp * 0.35;
      for (let y = Math.ceil(top); y < ROWS; y++) put(x, y, y === Math.ceil(top) ? "/" : rnd(x, y) > 0.35 ? ch : ":", col);
    }
  });

  // teahouse, three floors
  const hx = 60 - px * 2;
  for (const [top, half] of [[13, 10], [20, 14], [27, 18]]) {
    for (let i = 0; i < 2; i++)
      for (let x = -half + 2 - i * 2; x <= half - 2 + i * 2; x++) put(hx + x, top + i, i ? "=" : "#", i ? "#ff9d4d" : "#d8573a");
    text(hx - half - 1, top, "\\_", "#ffb765");
    text(hx + half, top, "_/", "#ffb765");
    for (let y = top + 2; y < top + 7; y++)
      for (let x = -half + 3; x <= half - 3; x++) {
        const post = (x + half) % 5 === 0;
        const flick = Math.sin(t * 1.3 + Math.floor((x + half) / 5) * 2.4 + top) > -0.85;
        put(hx + x, y, post ? "|" : y === top + 6 ? "+" : pick("HI#H", rnd(x, y)), post ? "#b8452f" : y === top + 6 ? "#d8573a" : flick ? "#ffd982" : "#a87440");
      }
  }
  text(hx - 2, 11, "_/^\\_", "#ffb765");
  text(hx - 5, 12, "/########\\", "#d8573a");

  // stone steps with warm light on them
  fill(0, 34, COLS - 1, ROWS - 1, (x, y) => {
    const lit = Math.abs(x - hx) < 21 + (y - 34) * 1.5;
    const shine = Math.sin(x * 0.4 + y * 2 - t * 0.8) > 0.55;
    return [y % 2 ? "=" : shine ? "~" : "-", lit ? (shine ? "#ffcf7a" : "#c97a45") : shine ? "#7fa9d6" : "#4b6b94"];
  });

  // lantern strings
  const strings: [number, number, number, number, number][] = [
    [0, 9, 54, 10, 4],
    [2, 23, 50, 22, 3],
  ];
  strings.forEach(([x0, y0, x1, y1, sag], s) => {
    const at = (k: number) => [
      x0 + (x1 - x0) * k - px * 3,
      y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag + Math.sin(t * 0.9 + s + k * 4) * 0.35,
    ];
    for (let k = 0; k <= 1; k += 0.012) {
      const [x, y] = at(k);
      put(x, y, "-", "#8b6a5a");
    }
    for (let i = 0; i < 4 - s; i++) {
      const [x, y] = at(0.24 + i * (0.2 + s * 0.06));
      const lean = Math.sin(t * 1.1 + i + s * 2) * 0.7;
      const glow = Math.sin(t * 2 + i * 1.9) > -0.6;
      text(x - 1, y + 1, "===", "#ffcf6b");
      text(x - 3 + lean, y + 2, "(@@@@@)", "#ff5a43");
      text(x - 3 + lean, y + 3, "(@@@@@)", "#ff7350");
      text(x - 1 + lean, y + 3, "@@@", glow ? "#ffd27a" : "#ff9a5c");
      text(x - 3 + lean, y + 4, "(@@@@@)", "#e8432f");
      text(x - 1 + lean, y + 5, "===", "#ffcf6b");
      text(x + lean * 1.4, y + 6, "!", "#ff8a5c");
    }
  });

  // fireflies
  for (let i = 0; i < 12; i++) {
    const b = Math.sin(t * 1.5 + i * 2.1);
    if (b < 0) continue;
    put(8 + rnd(i) * 66 + Math.sin(t * 0.5 + i) * 4, 27 + rnd(i, 2) * 11 + Math.cos(t * 0.4 + i) * 2, b > 0.6 ? "*" : ".", "#e9ff9a");
  }
}

export const SCENES: Record<SceneName, (g: Grid, t: number, px: number) => void> = {
  harbor,
  desk,
  lanterns,
};
