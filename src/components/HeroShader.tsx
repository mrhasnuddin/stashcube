"use client";

import { useEffect, useRef } from "react";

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

const TOKEN_DEFAULTS = {
  c900: "#171626",
  c800: "#2C2A4A",
  c700: "#4F4B7A",
  c600: "#7E8CE0",
  c500: "#C7C2FF",
  c200: "#B8F2E6",
};

type RGB = [number, number, number];

function parseHexColor(hex: string, fallback: string): RGB {
  const clean = (hex || fallback).trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return parseHexColor(fallback, "#C7C2FF");
  }
  return [
    parseInt(full.slice(0, 2), 16) / 255,
    parseInt(full.slice(2, 4), 16) / 255,
    parseInt(full.slice(4, 6), 16) / 255,
  ];
}

function readThemePalette() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    cellSize: Math.max(4, parseFloat(v("--texture-pixel-cell")) || 8),
    c900Hex: v("--primitive-color-opal-900") || TOKEN_DEFAULTS.c900,
    c800Hex: v("--primitive-color-opal-800") || TOKEN_DEFAULTS.c800,
    c700Hex: v("--primitive-color-opal-700") || TOKEN_DEFAULTS.c700,
    c600Hex: v("--primitive-color-opal-600") || TOKEN_DEFAULTS.c600,
    c500Hex: v("--primitive-color-opal-500") || TOKEN_DEFAULTS.c500,
    c200Hex: v("--primitive-color-opal-200") || TOKEN_DEFAULTS.c200,
    c900: parseHexColor(v("--primitive-color-opal-900"), TOKEN_DEFAULTS.c900),
    c800: parseHexColor(v("--primitive-color-opal-800"), TOKEN_DEFAULTS.c800),
    c700: parseHexColor(v("--primitive-color-opal-700"), TOKEN_DEFAULTS.c700),
    c600: parseHexColor(v("--primitive-color-opal-600"), TOKEN_DEFAULTS.c600),
    c500: parseHexColor(v("--primitive-color-opal-500"), TOKEN_DEFAULTS.c500),
    c200: parseHexColor(v("--primitive-color-opal-200"), TOKEN_DEFAULTS.c200),
  };
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform vec2 u_resolution;
uniform vec2 u_cssSize;
uniform float u_dpr;
uniform float u_time;
uniform float u_cell;
uniform sampler2D u_bayer;
uniform vec3 u_trail[8];
uniform vec3 u_ripple;
uniform vec3 u_c900;
uniform vec3 u_c800;
uniform vec3 u_c700;
uniform vec3 u_c600;
uniform vec3 u_c500;
uniform vec3 u_c200;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  v += amp * vnoise(p);
  p = p * 2.03 + vec2(17.1, 31.7);
  amp *= 0.5;
  v += amp * vnoise(p);
  p = p * 2.07 + vec2(43.3, 11.9);
  amp *= 0.5;
  v += amp * vnoise(p);
  return v;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y) / u_dpr;
  vec2 cell = floor(px / u_cell);
  vec2 inCell = fract(px / u_cell);

  float gap = 1.0 / u_cell;
  float cellMask = step(inCell.x, 1.0 - gap) * step(inCell.y, 1.0 - gap);
  if (cellMask < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 cellPos = (cell + 0.5) * u_cell;
  vec2 uv = cellPos / max(u_cssSize, vec2(1.0));

  // Domain-warped organic flow field
  float t = u_time * 0.22;
  vec2 np = cellPos * 0.0055;
  vec2 warp = vec2(
    fbm(np + vec2(t * 0.6, -t * 0.35)),
    fbm(np + vec2(-t * 0.45, t * 0.5) + vec2(5.2, 1.3))
  );
  float flow = fbm(np * 1.15 + warp * 1.35 + vec2(t * 0.3, t * 0.15));
  float wave = 0.5 + 0.5 * sin((cellPos.x * 0.008 - cellPos.y * 0.006) + t * 2.2 + flow * 4.0);
  float organic = mix(flow, wave, 0.32);

  // Ambient brand silhouette: signature top-right density + balanced upper-left drift
  float dTopRight = length(vec2((1.0 - uv.x) * 1.1, uv.y * 1.35));
  float cornerTR = smoothstep(0.92, 0.04, dTopRight);

  float dTopLeft = length(vec2(uv.x * 1.3, (uv.y - 0.14) * 1.45));
  float cornerTL = smoothstep(0.76, 0.06, dTopLeft) * 0.55;

  float dBottomRight = length(vec2((1.0 - uv.x) * 1.35, (0.9 - uv.y) * 1.65));
  float cornerBR = smoothstep(0.72, 0.12, dBottomRight) * 0.26;

  float ambientSilhouette = max(cornerTR, max(cornerTL, cornerBR));
  float ambient = ambientSilhouette * (0.28 + 0.62 * organic) + max(0.0, organic - 0.56) * 0.28;

  // Attenuate ambient field around centered headline & terminal reading-well
  vec2 wellDelta = (uv - vec2(0.5, 0.48)) * vec2(1.25, 1.45);
  float wellDist = length(wellDelta);
  float readingWell = smoothstep(0.22, 0.68, wellDist);
  ambient *= mix(0.14, 1.0, readingWell);

  // Interactive cursor wake across 8 trailing samples (soft-max blend so it stays airy)
  float wake = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 pt = u_trail[i];
    if (pt.z > 0.002) {
      float fi = float(i) / 7.0;
      float radius = mix(155.0, 52.0, fi);
      float dist = length(cellPos - pt.xy);
      float falloff = smoothstep(radius, 0.0, dist);
      falloff = pow(falloff, 1.55);
      float weight = mix(1.0, 0.24, fi);
      float sampleWake = falloff * pt.z * weight;
      wake = max(wake, sampleWake) + min(wake, sampleWake) * 0.32;
    }
  }
  float wakeNoise = 0.74 + 0.38 * organic;
  wake = clamp(wake * wakeNoise, 0.0, 0.88);

  // Click ripple expanding ring
  float ripple = 0.0;
  if (u_ripple.z > 0.001 && u_ripple.z < 0.999) {
    float p = u_ripple.z;
    float rRadius = mix(14.0, 320.0, 1.0 - pow(1.0 - p, 2.2));
    float rWidth = mix(52.0, 26.0, p);
    float d = abs(length(cellPos - u_ripple.xy) - rRadius);
    float ring = smoothstep(rWidth, 0.0, d);
    ripple = ring * (1.0 - p) * 0.55;
  }

  // Cap cursor boost inside inner reading-well so text & terminal stay crisp
  float cursorWellCap = mix(0.48, 1.0, smoothstep(0.20, 0.56, wellDist));
  float interactive = (wake * 0.78 + ripple) * cursorWellCap;

  // Seamless feathering at bottom and extreme horizontal edges
  float edgeY = smoothstep(1.0, 0.72, uv.y);
  float edgeX = smoothstep(0.0, 0.05, uv.x) * smoothstep(1.0, 0.95, uv.x);
  float edgeMask = edgeY * edgeX;

  float field = (ambient * 0.78 + interactive) * edgeMask;

  // Bayer 8x8 ordered dither threshold
  vec2 bayerCoord = (mod(cell, 8.0) + 0.5) / 8.0;
  float threshold = (texture2D(u_bayer, bayerCoord).r * 63.0 + 0.5) / 64.0;

  if (field <= 0.02 || field <= threshold) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Stepped opal ramp from dark twilight to lavender opal-500
  vec3 col = u_c900;
  if (field > 0.20) col = u_c800;
  if (field > 0.36) col = u_c700;
  if (field > 0.52) col = u_c600;
  if (field > 0.68) col = u_c500;

  // Discrete stepped mint opal-200 pixel sparks (suppressed behind centered text)
  float sparkStep = floor(u_time * 3.5);
  float sparkHash = hash21(cell + vec2(sparkStep * 0.37, sparkStep * 0.71));
  float sparkChance = mix(0.014, 0.036, clamp(interactive, 0.0, 1.0));
  if (wellDist > 0.28 && field > 0.42 && sparkHash < sparkChance) {
    col = u_c200;
  }

  float wellAlpha = mix(0.68, 1.0, smoothstep(0.18, 0.52, wellDist));
  float alpha = mix(0.36, 0.58, clamp(interactive * 1.05, 0.0, 1.0)) * wellAlpha * edgeMask;

  // Premultiplied alpha output
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vertSrc: string, fragSrc: string) {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }
  return { program, vert, frag };
}

function createBayerTexture(gl: WebGLRenderingContext) {
  const tex = gl.createTexture();
  if (!tex) return null;
  const data = new Uint8Array(8 * 8 * 4);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const idx = (y * 8 + x) * 4;
      const val = Math.round((BAYER_8[y][x] / 63) * 255);
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return tex;
}

const trailValueNoise = (a: number, b: number, s: number) =>
  (Math.sin(a * 0.37 + b * 0.21 + s) +
    Math.sin(a * 0.11 - b * 0.43 + s * 2.3) +
    Math.sin(a * 0.07 + b * 0.05 + s * 5.1)) /
  3;

export function HeroShader({ className = "hero-shader" }: { className?: string } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const palette = readThemePalette();
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cssW = canvas.clientWidth;
    let cssH = canvas.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let isVisible = true;
    let isDocVisible = !document.hidden;
    let isReduced = reduceQuery.matches;
    let isContextLost = false;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;

    // Pointer & trail state (CSS pixels relative to canvas)
    let pointerActive = false;
    let targetX = 0;
    let targetY = 0;
    let headX = 0;
    let headY = 0;
    let headEnergy = 0;
    let lastTrailSampleX = 0;
    let lastTrailSampleY = 0;
    const trail = new Float32Array(8 * 3); // [x, y, energy] x 8
    const ripple = { x: 0, y: 0, progress: 1, active: false };

    const updateSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = canvas.clientWidth;
      cssH = canvas.clientHeight;
      if (!cssW || !cssH) return false;
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      return true;
    };

    const gl =
      (canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext("experimental-webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      }) as WebGLRenderingContext | null);

    // WebGL setup state
    let glState: {
      program: WebGLProgram;
      vert: WebGLShader;
      frag: WebGLShader;
      buffer: WebGLBuffer;
      bayerTex: WebGLTexture;
      uResolution: WebGLUniformLocation | null;
      uCssSize: WebGLUniformLocation | null;
      uDpr: WebGLUniformLocation | null;
      uTime: WebGLUniformLocation | null;
      uCell: WebGLUniformLocation | null;
      uBayer: WebGLUniformLocation | null;
      uTrail: WebGLUniformLocation | null;
      uRipple: WebGLUniformLocation | null;
    } | null = null;

    const initWebGL = () => {
      if (!gl) return false;
      const compiled = createProgram(gl, VERT_SRC, FRAG_SRC);
      if (!compiled) return false;
      const buffer = gl.createBuffer();
      const bayerTex = createBayerTexture(gl);
      if (!buffer || !bayerTex) {
        if (buffer) gl.deleteBuffer(buffer);
        if (bayerTex) gl.deleteTexture(bayerTex);
        gl.deleteProgram(compiled.program);
        gl.deleteShader(compiled.vert);
        gl.deleteShader(compiled.frag);
        return false;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );

      gl.useProgram(compiled.program);
      const aPos = gl.getAttribLocation(compiled.program, "a_pos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c900"), palette.c900);
      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c800"), palette.c800);
      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c700"), palette.c700);
      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c600"), palette.c600);
      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c500"), palette.c500);
      gl.uniform3fv(gl.getUniformLocation(compiled.program, "u_c200"), palette.c200);

      glState = {
        program: compiled.program,
        vert: compiled.vert,
        frag: compiled.frag,
        buffer,
        bayerTex,
        uResolution: gl.getUniformLocation(compiled.program, "u_resolution"),
        uCssSize: gl.getUniformLocation(compiled.program, "u_cssSize"),
        uDpr: gl.getUniformLocation(compiled.program, "u_dpr"),
        uTime: gl.getUniformLocation(compiled.program, "u_time"),
        uCell: gl.getUniformLocation(compiled.program, "u_cell"),
        uBayer: gl.getUniformLocation(compiled.program, "u_bayer"),
        uTrail:
          gl.getUniformLocation(compiled.program, "u_trail[0]") ??
          gl.getUniformLocation(compiled.program, "u_trail"),
        uRipple: gl.getUniformLocation(compiled.program, "u_ripple"),
      };
      return true;
    };

    const usingWebGL = gl ? initWebGL() : false;
    const ctx2d = usingWebGL ? null : canvas.getContext("2d");

    if (!usingWebGL && !ctx2d) {
      return;
    }

    const stepSimulation = (dt: number) => {
      elapsed += dt;

      if (pointerActive) {
        const lerp = 1 - Math.exp(-12 * dt);
        headX += (targetX - headX) * lerp;
        headY += (targetY - headY) * lerp;
        headEnergy = Math.min(1, headEnergy + dt * 5.5);

        const movedDist = Math.hypot(headX - lastTrailSampleX, headY - lastTrailSampleY);
        if (movedDist > 12) {
          for (let i = 7; i > 0; i--) {
            trail[i * 3] = trail[(i - 1) * 3];
            trail[i * 3 + 1] = trail[(i - 1) * 3 + 1];
            trail[i * 3 + 2] = trail[(i - 1) * 3 + 2];
          }
          lastTrailSampleX = headX;
          lastTrailSampleY = headY;
        }
        trail[0] = headX;
        trail[1] = headY;
        trail[2] = headEnergy;
      } else {
        headEnergy = Math.max(0, headEnergy - dt * 1.6);
      }

      const decay = dt / 0.78;
      for (let i = pointerActive ? 1 : 0; i < 8; i++) {
        trail[i * 3 + 2] = Math.max(0, trail[i * 3 + 2] - decay);
      }

      if (ripple.active) {
        ripple.progress += dt / 0.65;
        if (ripple.progress >= 1) {
          ripple.progress = 1;
          ripple.active = false;
        }
      }
    };

    const renderWebGL = (staticFrame: boolean) => {
      if (!gl || !glState || isContextLost) return;
      if (!cssW || !cssH) return;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(glState.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glState.bayerTex);

      gl.uniform1i(glState.uBayer, 0);
      gl.uniform2f(glState.uResolution, canvas.width, canvas.height);
      gl.uniform2f(glState.uCssSize, cssW, cssH);
      gl.uniform1f(glState.uDpr, dpr);
      gl.uniform1f(glState.uTime, staticFrame ? 0 : elapsed);
      gl.uniform1f(glState.uCell, palette.cellSize);

      if (glState.uTrail) {
        if (staticFrame) {
          gl.uniform3fv(glState.uTrail, new Float32Array(8 * 3));
        } else {
          gl.uniform3fv(glState.uTrail, trail);
        }
      }
      if (glState.uRipple) {
        gl.uniform3f(
          glState.uRipple,
          ripple.x,
          ripple.y,
          staticFrame ? 1 : ripple.active ? ripple.progress : 1,
        );
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const render2D = (staticFrame: boolean) => {
      if (!ctx2d || !cssW || !cssH) return;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, cssW, cssH);

      const cell = palette.cellSize;
      const cols = Math.ceil(cssW / cell);
      const rows = Math.ceil(cssH / cell);
      const t = staticFrame ? 0 : elapsed * 0.65;
      const shades: [number, string][] = [
        [0.74, palette.c500Hex],
        [0.54, palette.c600Hex],
        [0.34, palette.c700Hex],
        [0.16, palette.c800Hex],
        [0, palette.c900Hex],
      ];

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          const y = j * cell;
          const cx = x + cell * 0.5;
          const cy = y + cell * 0.5;
          const u = cx / cssW;
          const v = cy / cssH;

          const dTR = Math.hypot((1 - u) * 1.1, v * 1.35);
          const cornerTR = Math.max(0, 1 - dTR / 0.9);
          const dTL = Math.hypot(u * 1.3, (v - 0.14) * 1.45);
          const cornerTL = Math.max(0, 1 - dTL / 0.74) * 0.52;

          const n = 0.5 + 0.5 * trailValueNoise(i * 0.65 + t, j * 0.65 - t * 0.5, 3);
          const wellDist = Math.hypot((u - 0.5) * 1.25, (v - 0.48) * 1.45);
          const wellT = Math.min(1, Math.max(0, (wellDist - 0.22) / 0.46));
          const well = 0.14 + 0.86 * wellT;
          const wellCapT = Math.min(1, Math.max(0, (wellDist - 0.2) / 0.36));
          const wellCap = 0.48 + 0.52 * wellCapT;
          const wellAlphaT = Math.min(1, Math.max(0, (wellDist - 0.18) / 0.34));
          const wellAlpha = 0.68 + 0.32 * wellAlphaT;

          let wake = 0;
          if (!staticFrame && trail[2] > 0.01) {
            const dist = Math.hypot(cx - trail[0], cy - trail[1]);
            if (dist < 155) {
              wake = Math.pow(1 - dist / 155, 1.55) * trail[2];
            }
          }

          const edgeY = v > 0.72 ? Math.max(0, (1 - v) / 0.28) : 1;
          const field = (Math.max(cornerTR, cornerTL) * (0.28 + 0.65 * n) * well + wake * 0.68 * wellCap) * edgeY;
          if (field <= 0.03 || field <= (BAYER_8[j % 8][i % 8] + 0.5) / 64) continue;

          const shade = shades.find((s) => field >= s[0])?.[1] ?? palette.c900Hex;
          ctx2d.globalAlpha = (0.34 + Math.min(0.24, wake * 0.24)) * wellAlpha;
          ctx2d.fillStyle = shade;
          ctx2d.fillRect(x, y, cell - 1, cell - 1);
        }
      }
      ctx2d.globalAlpha = 1;
    };

    const renderFrame = (staticFrame: boolean) => {
      if (usingWebGL) {
        renderWebGL(staticFrame);
      } else {
        render2D(staticFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible || !isDocVisible || isReduced || isContextLost) return;
      const dt = lastTime ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 0.016;
      lastTime = now;
      stepSimulation(dt);
      renderFrame(false);
      rafId = requestAnimationFrame(tick);
    };

    const startOrSyncLoop = () => {
      if (isReduced) {
        stopLoop();
        updateSize();
        renderFrame(true);
        return;
      }
      if (!isVisible || !isDocVisible || isContextLost) {
        stopLoop();
        return;
      }
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Pointer event handlers — compute coordinates from getBoundingClientRect inside handlers only
    const onPointerMove = (e: PointerEvent) => {
      if (isReduced) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < -40 || y < -40 || x > rect.width + 40 || y > rect.height + 40) {
        pointerActive = false;
        return;
      }
      targetX = x;
      targetY = y;
      if (!pointerActive) {
        headX = x;
        headY = y;
        lastTrailSampleX = x;
        lastTrailSampleY = y;
        trail[0] = x;
        trail[1] = y;
      }
      pointerActive = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isReduced) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        ripple.x = x;
        ripple.y = y;
        ripple.progress = 0;
        ripple.active = true;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibilityChange = () => {
      isDocVisible = !document.hidden;
      startOrSyncLoop();
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      startOrSyncLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      stopLoop();
    };

    const onContextRestored = () => {
      isContextLost = false;
      if (glState && gl) {
        gl.deleteTexture(glState.bayerTex);
        gl.deleteBuffer(glState.buffer);
        gl.deleteProgram(glState.program);
        gl.deleteShader(glState.vert);
        gl.deleteShader(glState.frag);
        glState = null;
      }
      initWebGL();
      updateSize();
      startOrSyncLoop();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (updateSize()) {
        renderFrame(isReduced);
      }
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        startOrSyncLoop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reduceQuery.addEventListener("change", onReducedMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    updateSize();
    startOrSyncLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceQuery.removeEventListener("change", onReducedMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);

      if (gl && glState) {
        gl.deleteTexture(glState.bayerTex);
        gl.deleteBuffer(glState.buffer);
        gl.deleteProgram(glState.program);
        gl.deleteShader(glState.vert);
        gl.deleteShader(glState.frag);
        glState = null;
      }
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
