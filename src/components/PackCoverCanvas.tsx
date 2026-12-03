"use client";

import { useEffect, useRef } from "react";
import { packThemeFor } from "@/lib/pack-themes";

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

      const cell = 6;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const u = i / Math.max(1, cols - 1);
          const v = j / Math.max(1, rows - 1);
          const wave = 0.14 * Math.sin(i * 0.31 + seed) * Math.cos(j * 0.27 - seed * 0.5);
          const grad = (1 - u * 0.65) * 0.55 + (1 - v) * 0.45 + wave;
          const threshold = (BAYER_8[j % 8][i % 8] + 0.5) / 64;
          if (grad <= threshold * 0.92) continue;
          let fill = ramp[0];
          if (grad > 0.42) fill = ramp[1];
          if (grad > 0.72) fill = ramp[2];
          ctx.fillStyle = fill;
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
