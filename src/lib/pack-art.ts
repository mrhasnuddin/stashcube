/*
 * Greyscale motifs for starter pack covers. PackCoverCanvas paints one into a small offscreen canvas and
 * dithers it into the pack's colour ramp: tone T1 -> darkest ramp colour, T2 -> mid, T3 -> brightest,
 * values in between dither. Motifs draw in a 160x100 space and keep clear of the bottom third (title scrim).
 */
type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];
type Motif = (c: Ctx, rand: () => number) => void;

export const ART_W = 160;
export const ART_H = 100;

const T1 = 1 / 3;
const T2 = 2 / 3;
const T3 = 1;
const TAU = Math.PI * 2;

const tone = (v: number) => {
  const n = Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `rgb(${n},${n},${n})`;
};

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, v: number) {
  c.fillStyle = tone(v);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function boxLine(c: Ctx, x: number, y: number, w: number, h: number, r: number, v: number, lw: number) {
  c.strokeStyle = tone(v);
  c.lineWidth = lw;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
}

function dot(c: Ctx, x: number, y: number, r: number, v: number) {
  c.fillStyle = tone(v);
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

function ring(c: Ctx, x: number, y: number, r: number, v: number, lw: number) {
  c.strokeStyle = tone(v);
  c.lineWidth = lw;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}

function poly(c: Ctx, pts: Pt[], v: number) {
  c.fillStyle = tone(v);
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

function line(c: Ctx, pts: Pt[], v: number, lw: number, dash: number[] = []) {
  c.strokeStyle = tone(v);
  c.lineWidth = lw;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.setLineDash(dash);
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.setLineDash([]);
}

function text(c: Ctx, s: string, x: number, y: number, size: number, v: number) {
  c.font = `800 ${size}px system-ui, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = tone(v);
  c.fillText(s, x, y);
}

function sparkle(c: Ctx, x: number, y: number, s: number, v: number) {
  c.fillStyle = tone(v);
  c.beginPath();
  c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y);
  c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y);
  c.quadraticCurveTo(x, y, x, y - s);
  c.fill();
}

/** Drop shadow block: the same rounded box offset down-right in the darkest tone. */
function tile(c: Ctx, x: number, y: number, w: number, h: number, r: number, v: number) {
  box(c, x + 2, y + 2, w, h, r, T1);
  box(c, x, y, w, h, r, v);
}

function stage(c: Ctx) {
  c.fillStyle = "#000";
  c.fillRect(0, 0, ART_W, ART_H);
  const g = c.createRadialGradient(80, 36, 4, 80, 36, 84);
  g.addColorStop(0, tone(0.15));
  g.addColorStop(1, tone(0));
  c.fillStyle = g;
  c.fillRect(0, 0, ART_W, ART_H);
}

const MOTIFS: Record<string, Motif> = {
  // ---------- Web Design & Build ----------
  "web-design-landing"(c) {
    // A landing page in a browser window: top bar, headline, button, hero picture, three feature cards.
    c.translate(0, 7); // Wide cards crop the top 10 units.
    tile(c, 36, 8, 88, 58, 4, 0.22);
    boxLine(c, 36, 8, 88, 58, 4, T2, 1.8);
    box(c, 37, 9, 86, 7, 3, T2);
    [42, 47, 52].forEach((x) => dot(c, x, 12.5, 1.5, T3));
    box(c, 43, 22, 34, 4.5, 1, T3);
    box(c, 43, 29, 26, 4.5, 1, T3);
    box(c, 43, 37, 18, 6, 2, T2);
    box(c, 84, 21, 33, 23, 2, T2);
    poly(c, [[86, 42], [96, 30], [103, 37], [108, 32], [115, 42]], T3);
    dot(c, 109, 26, 2.4, T3);
    [43, 69, 95].forEach((x) => box(c, x, 49, 22, 12, 2, T2 * 0.8));
    sparkle(c, 130, 14, 6, T3);
    sparkle(c, 28, 50, 3.5, T2);
  },
  seo(c) {
    [
      [50, 18],
      [64, 28],
      [78, 40],
    ].forEach(([x, h]) => {
      box(c, x, 64 - h, 10, h, 1, T2);
      box(c, x, 64 - h, 10, 2.5, 1, T3);
    });
    line(c, [[44, 65], [118, 65]], T2, 1.5);
    dot(c, 100, 32, 17, 0.2);
    line(c, [[89, 39], [96, 32], [101, 36], [109, 27]], T3, 2.4);
    poly(c, [[104, 26], [111, 25], [110, 32]], T3);
    ring(c, 100, 32, 17, T3, 4.5);
    c.beginPath();
    c.strokeStyle = tone(T2);
    c.lineWidth = 1.6;
    c.arc(100, 32, 12, Math.PI * 1.1, Math.PI * 1.45);
    c.stroke();
    line(c, [[112, 44], [124, 57]], T3, 6.5);
  },
  "ai-search-agent-ready"(c) {
    box(c, 111, 22, 22, 28, 2, T1);
    [28, 33, 38, 43].forEach((y, i) => box(c, 115, y, i % 2 ? 10 : 14, 2, 1, T2));
    tile(c, 40, 14, 64, 40, 11, T2);
    poly(c, [[52, 52], [64, 52], [49, 63]], T2);
    sparkle(c, 72, 34, 14, T3);
    sparkle(c, 90, 24, 5, T3);
    sparkle(c, 56, 24, 3.5, T3);
    sparkle(c, 122, 12, 4.5, T3);
  },

  // ---------- Motion Graphics ----------
  "tiktok-video-skills"(c) {
    c.translate(80, 29);
    c.scale(1.2, 1.2);
    c.translate(-80, -29);
    const s = 30;
    const xs = [29, 65, 101];
    xs.forEach((x) => tile(c, x, 14, s, s, 8, T2 * 0.78));
    // Note with an offset echo (the TikTok split-colour look, in tone).
    const note = (dx: number, v: number) => {
      dot(c, 41 + dx, 34 + dx, 4.6, v);
      box(c, 44.2 + dx, 19 + dx, 3.2, 16, 1, v);
      c.fillStyle = tone(v);
      c.beginPath();
      c.moveTo(45 + dx, 19 + dx);
      c.quadraticCurveTo(48 + dx, 26 + dx, 54 + dx, 26 + dx);
      c.lineTo(54 + dx, 22 + dx);
      c.quadraticCurveTo(49 + dx, 22 + dx, 47 + dx, 19 + dx);
      c.fill();
    };
    note(-1.4, T1);
    note(0, T3);
    // Camera glyph.
    boxLine(c, 72, 21, 16, 16, 5, T3, 2.6);
    ring(c, 80, 29, 3.8, T3, 2.4);
    dot(c, 85, 24, 1.3, T3);
    // Vertical short with a play button.
    box(c, 109, 18, 14, 22, 4, T3);
    poly(c, [[113.5, 24.5], [113.5, 33.5], [120, 29]], T1);
  },
  "text-message-video-skills"(c) {
    tile(c, 60, 6, 40, 80, 8, T1);
    boxLine(c, 60, 6, 40, 80, 8, T2, 2.4);
    box(c, 73, 10, 14, 3, 1.5, T2);
    box(c, 65, 18, 22, 8, 4, T2);
    box(c, 73, 30, 22, 8, 4, T3);
    box(c, 65, 42, 18, 8, 4, T2);
    box(c, 79, 54, 16, 8, 4, T3);
    [83, 87, 91].forEach((x) => dot(c, x, 58, 1.1, T1));
    sparkle(c, 112, 22, 4, T3);
    sparkle(c, 48, 52, 3, T2);
  },
  "youtube-video-skills"(c) {
    for (let y = 2; y < ART_H; y += 3) box(c, 0, y, ART_W, 1, 0, 0.12);
    for (let x = 18; x <= 142; x += 4) {
      const h = 4 + Math.abs(Math.sin(x * 0.37) * Math.cos(x * 0.11)) * 30;
      box(c, x, 38 - h / 2, 2, h, 1, T1);
    }
    tile(c, 51, 17, 58, 42, 13, T3);
    poly(c, [[73, 28], [73, 48], [91, 38]], 0);
  },
  "ecommerce-video-skills"(c) {
    // Isometric-ish shopping trolley: inside, goods, front mesh, side, rim, handle, chassis, wheels.
    poly(c, [[52, 22], [64, 15], [124, 15], [112, 22]], 0.22);
    box(c, 68, 8, 15, 13, 1, T3);
    box(c, 68, 8, 15, 3, 1, T2);
    dot(c, 96, 14, 8, T2);
    dot(c, 94, 12, 4, T3);
    poly(c, [[52, 22], [112, 22], [104, 52], [60, 52]], T2);
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      line(c, [[52 + 60 * t, 22], [60 + 44 * t, 52]], T1, 1.1);
    }
    [32, 42].forEach((y) => {
      const k = (y - 22) / 30;
      line(c, [[52 + 8 * k, y], [112 - 8 * k, y]], T1, 1.1);
    });
    poly(c, [[112, 22], [124, 15], [116, 45], [104, 52]], 0.45);
    line(c, [[52, 22], [64, 15], [124, 15], [112, 22], [52, 22]], T3, 2);
    line(c, [[52, 22], [42, 12], [32, 12]], T3, 2.6);
    line(c, [[60, 52], [58, 60], [112, 60], [116, 45]], T3, 2.2);
    dot(c, 118, 64, 3.2, T2);
    [64, 104].forEach((x) => {
      dot(c, x, 66, 4.6, T3);
      dot(c, x, 66, 1.6, T1);
    });
  },
  "ad-video-skills"(c) {
    [14, 22, 30].forEach((r, i) => {
      c.beginPath();
      c.strokeStyle = tone(i === 2 ? T2 : T3);
      c.lineWidth = 2.4;
      c.lineCap = "round";
      c.arc(104, 40, r, -0.62, 0.62);
      c.stroke();
    });
    box(c, 64, 46, 7, 18, 2, T2);
    poly(c, [[56, 33], [100, 18], [100, 62], [56, 47]], T2);
    poly(c, [[56, 40], [100, 40], [100, 62], [56, 47]], 0.5);
    c.fillStyle = tone(T3);
    c.beginPath();
    c.ellipse(100, 40, 6, 22, 0, 0, TAU);
    c.fill();
    c.fillStyle = tone(T1);
    c.beginPath();
    c.ellipse(101, 40, 3.5, 17, 0, 0, TAU);
    c.fill();
    box(c, 46, 33, 11, 14, 3, T3);
  },
  "data-animation-skills"(c) {
    const base = 64;
    const hs = [14, 24, 19, 34, 46];
    const tops: Pt[] = [];
    hs.forEach((h, i) => {
      const x = 44 + i * 15;
      poly(c, [[x + 10, base - h], [x + 13, base - h - 3], [x + 13, base - 3], [x + 10, base]], T1);
      box(c, x, base - h, 10, h, 0, T2);
      poly(c, [[x, base - h], [x + 3, base - h - 3], [x + 13, base - h - 3], [x + 10, base - h]], T3);
      tops.push([x + 6, base - h - 10]);
    });
    line(c, [[40, base + 1], [124, base + 1]], T2, 1.5);
    line(c, tops, T3, 2);
    tops.forEach(([x, y]) => dot(c, x, y, 2.4, T3));
  },
  "explainer-video-skills"(c) {
    for (let a = -Math.PI; a <= 0.01; a += Math.PI / 5) {
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      line(c, [[80 + ca * 25, 30 + sa * 25], [80 + ca * 32, 30 + sa * 32]], T2, 2.4);
    }
    dot(c, 80, 30, 18, T2);
    dot(c, 78, 28, 16, T3);
    poly(c, [[71, 43], [89, 43], [86, 52], [74, 52]], T3);
    line(c, [[73, 36], [76, 31], [79, 36], [82, 31], [85, 36]], T1, 1.5);
    box(c, 73, 53, 14, 3, 1, T2);
    box(c, 73, 57, 14, 3, 1, T2);
    box(c, 77, 61, 6, 3, 1.5, T1);
    dot(c, 72, 22, 3, 1);
  },
  "map-animation-skills"(c) {
    const xs = [40, 58, 76, 94, 112];
    for (let i = 0; i < 4; i++) {
      const up = i % 2 === 0;
      poly(
        c,
        [
          [xs[i], up ? 20 : 16],
          [xs[i + 1], up ? 16 : 20],
          [xs[i + 1], up ? 62 : 66],
          [xs[i], up ? 66 : 62],
        ],
        up ? T2 : 0.5,
      );
    }
    line(c, [[46, 54], [58, 42], [72, 48], [86, 36], [98, 32]], T3, 1.8, [3, 3]);
    c.fillStyle = tone(T1);
    c.beginPath();
    c.ellipse(102, 44, 6, 1.8, 0, 0, TAU);
    c.fill();
    dot(c, 102, 22, 9.5, T3);
    poly(c, [[93.5, 25], [110.5, 25], [102, 42]], T3);
    dot(c, 102, 22, 3.6, T1);
  },
  "web-animation-skills"(c) {
    box(c, 32, 10, 96, 58, 5, 0.08);
    boxLine(c, 32, 10, 96, 58, 5, T2, 1.4);
    box(c, 32, 10, 96, 9, 5, T2);
    box(c, 32, 15, 96, 4, 0, T2);
    [38, 43.5, 49].forEach((x) => dot(c, x, 14.5, 1.7, T3));
    const at = (p: number): Pt => [46 + 64 * p, 48 - Math.sin(p * Math.PI * 0.85) * 22];
    const path: Pt[] = [];
    for (let k = 0; k <= 20; k++) path.push(at(k / 20));
    line(c, path, T1, 2, [2.5, 3]);
    [
      [0, T1],
      [0.25, 0.5],
      [0.5, T2],
    ].forEach(([p, v]) => dot(c, ...at(p), 4.6, v));
    dot(c, ...at(0.78), 6.5, T3);
    line(c, [[42, 62], [118, 62]], T2, 1);
  },
  "motion-design-skills"(c) {
    for (let x = 56; x <= 112; x += 8) for (let y = 18; y <= 62; y += 8) dot(c, x, y, 0.6, T1);
    line(c, [[48, 12], [48, 66], [116, 66]], T2, 1.5);
    line(c, [[50, 64], [86, 64]], T2, 1.2);
    line(c, [[112, 16], [76, 16]], T2, 1.2);
    c.strokeStyle = tone(T3);
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(50, 64);
    c.bezierCurveTo(86, 64, 76, 16, 112, 16);
    c.stroke();
    [
      [86, 64],
      [76, 16],
    ].forEach(([x, y]) => {
      box(c, x - 3, y - 3, 6, 6, 1, T1);
      boxLine(c, x - 3, y - 3, 6, 6, 1, T3, 1.4);
    });
    dot(c, 50, 64, 2.6, T3);
    dot(c, 112, 16, 2.6, T3);
  },
  "kinetic-typography-skills"(c) {
    [
      [-18, 0.24],
      [-12, 0.4],
      [-6, 0.58],
    ].forEach(([dx, v]) => text(c, "Aa", 84 + dx, 38, 42, v));
    text(c, "Aa", 84, 38, 42, T3);
    line(c, [[44, 62], [120, 62]], T2, 1.2, [2, 3]);
    dot(c, 104, 62, 2.2, T3);
  },
  "freelance-motion-skills"(c) {
    tile(c, 50, 8, 40, 54, 3, T2);
    poly(c, [[80, 8], [90, 18], [80, 18]], T3);
    poly(c, [[80, 8], [90, 8], [90, 18]], 0);
    box(c, 56, 14, 18, 3, 1.5, T3);
    [24, 30, 36, 42].forEach((y, i) => box(c, 56, y, i % 2 ? 20 : 28, 2.2, 1, T1));
    box(c, 56, 52, 28, 3, 1.5, T3);
    dot(c, 104, 48, 15, T1);
    dot(c, 102, 46, 15, T3);
    ring(c, 102, 46, 11, T2, 1.6);
    text(c, "$", 102, 47, 18, T1);
  },
  "webgl-animation-skills"(c, rand) {
    c.strokeStyle = tone(T2);
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(80, 40, 50, 13, -0.18, 0, TAU);
    c.stroke();
    poly(c, [[80, 14], [101, 26], [80, 38], [59, 26]], T3);
    poly(c, [[59, 26], [80, 38], [80, 62], [59, 50]], T2);
    poly(c, [[80, 38], [101, 26], [101, 50], [80, 62]], 0.45);
    for (let i = 0; i < 26; i++) {
      const x = 20 + rand() * 120;
      const y = 6 + rand() * 60;
      if (Math.abs(x - 80) < 26 && y > 10 && y < 64) continue;
      box(c, x, y, 1.6, 1.6, 0, 0.4 + rand() * 0.6);
    }
  },
  "manim-skills"(c) {
    line(c, [[40, 40], [124, 40]], T2, 1.4);
    line(c, [[48, 12], [48, 66]], T2, 1.4);
    const pts: Pt[] = [];
    for (let x = 48; x <= 120; x += 2) pts.push([x, 40 - 20 * Math.sin(((x - 48) / 72) * TAU)]);
    line(c, pts, T3, 2.6);
    line(c, [[56, 20], [76, 20]], T2, 1.2);
    dot(c, 66, 20, 3, T3);
    text(c, "∫", 134, 36, 34, T2);
  },
  "generative-illustration-skills"(c) {
    const sprite = [
      ".....X.....",
      ".....X.....",
      "..XXXXXXX..",
      ".XXXXXXXXX.",
      ".XX.XXX.XX.",
      ".XXXXXXXXX.",
      ".XXX...XXX.",
      "..XXXXXXX..",
      "...X...X...",
      "..XX...XX..",
    ];
    const px = 4.6;
    const x0 = 80 - (sprite[0].length * px) / 2;
    const y0 = 12;
    box(c, x0 + 3, y0 + 3, sprite[0].length * px - 6, sprite.length * px - 4, 2, T1);
    sprite.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === "X") box(c, x0 + i * px, y0 + j * px, px - 0.4, px - 0.4, 0, i >= 8 || j === 7 ? T2 : T3);
      }),
    );
    sparkle(c, 46, 20, 6, T3);
    sparkle(c, 116, 16, 4, T2);
    sparkle(c, 118, 46, 5.5, T3);
    sparkle(c, 44, 46, 3, T2);
  },
  "javascript-animation-skills"(c) {
    // Film strip whose frames hold a ball mid-bounce: animation drawn in code.
    box(c, 26, 16, 108, 44, 2, T2);
    for (let x = 29; x < 132; x += 7) {
      box(c, x, 19, 3.5, 3.5, 0.5, 0);
      box(c, x, 53.5, 3.5, 3.5, 0.5, 0);
    }
    [0, 1, 2, 3].forEach((i) => {
      const x = 31 + i * 25.5;
      box(c, x, 26, 22, 24, 1, 0.08);
      box(c, x + 2, 46, 18, 1.5, 0, T1);
      dot(c, x + 11, [42, 32, 30, 40][i], 4, T3);
    });
    text(c, "{", 16, 38, 24, T3);
    text(c, "}", 144, 38, 24, T3);
  },
  "lower-thirds-skills"(c) {
    box(c, 30, 8, 100, 60, 3, 0.12);
    boxLine(c, 30, 8, 100, 60, 3, T2, 1.5);
    dot(c, 100, 28, 9, T1);
    box(c, 85, 38, 30, 30, 12, T1);
    dot(c, 37, 15, 2, T3);
    box(c, 41, 13.5, 10, 3, 1, T2);
    box(c, 36, 44, 4, 16, 0, T3);
    box(c, 41, 44, 54, 9, 0, T3);
    box(c, 41, 54, 38, 6, 0, T2);
    box(c, 44, 47, 30, 3, 1, T1);
    box(c, 44, 55.5, 22, 2.5, 1, T1);
  },
  "b-roll-skills"(c) {
    dot(c, 54, 28, 11, T2);
    box(c, 36, 41, 36, 34, 14, T2);
    [14, 20].forEach((r) => {
      c.beginPath();
      c.strokeStyle = tone(T3);
      c.lineWidth = 1.8;
      c.lineCap = "round";
      c.arc(54, 28, r, -0.5, 0.35);
      c.stroke();
    });
    tile(c, 84, 10, 42, 24, 3, T1);
    [
      [89, 8],
      [96, 13],
      [103, 10],
      [110, 17],
      [117, 14],
    ].forEach(([x, h]) => box(c, x, 30 - h, 4, h, 0, T3));
    tile(c, 92, 40, 36, 20, 3, T2);
    line(c, [[97, 54], [105, 47], [112, 51], [122, 44]], T3, 1.8);
    sparkle(c, 80, 40, 3.5, T3);
  },
  "talking-head-skills"(c) {
    dot(c, 62, 38, 26, T1);
    c.save();
    c.beginPath();
    c.arc(62, 38, 26, 0, TAU);
    c.clip();
    dot(c, 62, 31, 9.5, T3);
    box(c, 44, 44, 36, 30, 15, T3);
    c.restore();
    ring(c, 62, 38, 26, T2, 1.6);
    for (let i = 0; i < 9; i++) {
      const h = 6 + Math.abs(Math.sin(i * 1.3 + 0.4)) * 22;
      box(c, 96 + i * 4.2, 38 - h / 2, 2.4, h, 1.2, i % 3 === 1 ? T2 : T3);
    }
  },

  // ---------- Documents & Slides ----------
  "office-files"(c) {
    const sheet = (cx: number, rot: number, v: number, lines: boolean) => {
      c.save();
      c.translate(cx, 40);
      c.rotate(rot);
      box(c, -16 + 2, -22 + 2, 32, 44, 2, T1);
      box(c, -16, -22, 32, 44, 2, v);
      poly(c, [[8, -22], [16, -14], [8, -14]], T3);
      poly(c, [[8, -22], [16, -22], [16, -14]], 0);
      box(c, -12, -18, 16, 4, 1, T3);
      if (lines) {
        [-8, -3, 2].forEach((y, i) => box(c, -12, y, i === 1 ? 18 : 24, 2, 1, T1));
        for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) box(c, -12 + k * 8.5, 8 + r * 4, 7, 3, 0, k ? T1 : T3);
      }
      c.restore();
    };
    sheet(60, -0.24, 0.45, false);
    sheet(80, -0.04, 0.55, false);
    sheet(100, 0.18, T2, true);
  },
  "slides-visual-docs"(c) {
    line(c, [[80, 56], [80, 66]], T2, 2.4);
    line(c, [[80, 62], [70, 72]], T2, 2.4);
    line(c, [[80, 62], [90, 72]], T2, 2.4);
    tile(c, 38, 8, 84, 48, 2, T1);
    boxLine(c, 38, 8, 84, 48, 2, T3, 2);
    box(c, 44, 13, 26, 3, 1, T3);
    dot(c, 60, 36, 12, T3);
    c.fillStyle = tone(T1);
    c.beginPath();
    c.moveTo(60, 36);
    c.arc(60, 36, 12, -Math.PI / 2, 0.2);
    c.fill();
    [
      [82, 10],
      [90, 16],
      [98, 22],
      [106, 13],
    ].forEach(([x, h]) => box(c, x, 48 - h, 6, h, 0, T2));
    line(c, [[80, 48.5], [114, 48.5]], T2, 1);
  },
};

function fallback(c: Ctx) {
  const g = c.createLinearGradient(0, 0, ART_W, ART_H);
  g.addColorStop(0, tone(0.9));
  g.addColorStop(1, tone(0.1));
  c.fillStyle = g;
  c.fillRect(0, 0, ART_W, ART_H);
}

/** Paints a pack's motif in greyscale, in ART_W x ART_H units (caller sets the transform). */
export function paintPackArt(c: Ctx, slug: string, seed: number) {
  let s = seed || 1;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  stage(c);
  (MOTIFS[slug] ?? fallback)(c, rand);
}
