"use client";

import { useEffect, useRef } from "react";
import { ART_H, ART_W, paintPackArt } from "@/lib/pack-art";
import { packThemeFor } from "@/lib/pack-themes";

const CELL = 4;

const BAYER_8 = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const t: number[][] = [];
    for (let y = 0; y < 2 * n; y++) {
      t[y] = [];
      for (let x = 0; x < 2 * n; x++) {
        t[y][x] = 4 * m[y % n][x % n] + (y < n ? (x < n ? 0 : 2) : x < n ? 3 : 1);
      }
    }
    m = t;
  }
  return m;
})();

/** Renders the ordered Bayer 8x8 dither cover artwork for a starter pack card. */
export function PackCoverCanvas({ slug, category }: { slug: string; category?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const { ramp, seed } = packThemeFor(slug, category);

    const draw = () => {
      const w = cv.clientWidth || 360;
      const h = cv.clientHeight || 225;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Paint the motif in greyscale at one pixel per cell, then dither each cell into the ramp.
      const cell = CELL;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.fillStyle = "#000";
      o.fillRect(0, 0, cols, rows);
      const s = Math.max(cols / ART_W, rows / ART_H);
      o.setTransform(s, 0, 0, s, (cols - ART_W * s) / 2, (rows - ART_H * s) / 2);
      paintPackArt(o, slug, seed);
      const px = o.getImageData(0, 0, cols, rows).data;

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const lum = px[(j * cols + i) * 4] / 255;
          const threshold = (BAYER_8[j % 8][i % 8] + 0.5) / 64;
          const level = Math.min(3, Math.floor(lum * 3 + threshold));
          if (!level) continue;
          ctx.fillStyle = ramp[level - 1];
          ctx.fillRect(i * cell, j * cell, cell - 1, cell - 1);
        }
      }
    };

    draw();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", draw);
      return () => window.removeEventListener("resize", draw);
    }

    const observer = new ResizeObserver(draw);
    observer.observe(cv);
    return () => observer.disconnect();
  }, [slug, category]);

  return <canvas ref={ref} className="bundle-dither-cv" aria-hidden="true" />;
}
