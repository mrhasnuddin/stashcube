import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ITEMS_DIR = path.join(ROOT, "content", "items");
const PUBLIC_DIR = path.join(ROOT, "public");
const ONLY_MISSING = process.argv.includes("--missing");

const VALID_AESTHETICS = new Set([
  "minimal",
  "editorial",
  "brutalist",
  "kinetic-3d",
  "technical",
  "industrial",
  "luxury",
  "playful",
]);

const VALID_LAYOUTS = new Set([
  "full-bleed-hero",
  "editorial-scroll",
  "grid-index",
  "bento",
  "interactive-stage",
  "split-hero",
  "spatial-canvas",
]);

const VALID_MOTION = new Set([
  "webgl",
  "scroll-scrub",
  "shader-bg",
  "micro-interactions",
  "static-crisp",
]);

const CURATED = {
  "0g": {
    aesthetic: ["technical", "playful"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["shader-bg", "scroll-scrub"],
    designNotes: "Violet and pink gradient backgrounds behind clean card sections for a decentralized AI chain.",
  },
  "active-theory": {
    aesthetic: ["kinetic-3d", "luxury"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["webgl", "shader-bg"],
    designNotes: "Dark indigo WebGL stage with soft lighting and cursor-reactive scene transitions.",
  },
  "ameen-abdullah": {
    aesthetic: ["kinetic-3d", "minimal"],
    layout: ["interactive-stage", "editorial-scroll"],
    motion: ["webgl", "scroll-scrub"],
    designNotes: "Warm cream page with Three.js and WebGPU demos paced by GSAP scroll triggers.",
  },
  "april-zhu": {
    aesthetic: ["minimal", "technical"],
    layout: ["grid-index", "editorial-scroll"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Dark monochrome grid with restrained type and clear product case studies.",
  },
  avande: {
    aesthetic: ["minimal", "editorial"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Warm off-white background, dark charcoal type and tidy agency layout blocks.",
  },
  bequant: {
    aesthetic: ["technical", "industrial"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Dark B2B layout built from tight gray surfaces and structured network diagrams.",
  },
  bokoko33: {
    aesthetic: ["minimal", "playful"],
    layout: ["interactive-stage", "editorial-scroll"],
    motion: ["webgl", "micro-interactions"],
    designNotes: "Pale white and lilac canvas with subtle 3D depth and playful cursor details.",
  },
  "contra-rate-calculator": {
    aesthetic: ["technical", "playful"],
    layout: ["interactive-stage", "bento"],
    motion: ["micro-interactions", "shader-bg"],
    designNotes: "Dark interactive calculator with violet accents and responsive sliders.",
  },
  designlab: {
    aesthetic: ["editorial", "playful"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Mint green and forest palette with clear course cards and readable editorial type.",
  },
  dgrees: {
    aesthetic: ["luxury", "editorial"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["scroll-scrub", "webgl"],
    designNotes: "Deep navy studio site with bold display type and full-screen project reveals.",
  },
  "dmitrii-dark": {
    aesthetic: ["minimal", "technical"],
    layout: ["grid-index", "editorial-scroll"],
    motion: ["webgl", "micro-interactions"],
    designNotes: "Warm stone background that keeps focus on WebGL and technical art demos.",
  },
  "dorian-lods": {
    aesthetic: ["kinetic-3d", "editorial"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["webgl", "shader-bg"],
    designNotes: "Dark obsidian canvas with generative shader surfaces and tight interactive pacing.",
  },
  dragonfly: {
    aesthetic: ["minimal", "luxury"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "Plain black and white layout with disciplined typography and almost no ornament.",
  },
  drip: {
    aesthetic: ["technical", "playful"],
    layout: ["bento", "grid-index"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Dark creator marketplace built around dense media grids and Solana-native UI.",
  },
  easya: {
    aesthetic: ["technical", "playful"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Dark teal developer learning site with structured quest cards and clear onboarding.",
  },
  "electra-filmworks": {
    aesthetic: ["luxury", "editorial"],
    layout: ["full-bleed-hero", "grid-index"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "Warm cinema palette that pairs full-bleed film stills with simple production credits.",
  },
  eternacloud: {
    aesthetic: ["technical", "industrial"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["shader-bg", "micro-interactions"],
    designNotes: "Dark navy-violet B2B layout with technical schematics and structured product sections.",
  },
  etherfuse: {
    aesthetic: ["minimal", "technical"],
    layout: ["split-hero", "grid-index"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "Clean light-mode grayscale layout made for tokenized bonds and treasury products.",
  },
  "fancy-design": {
    aesthetic: ["playful", "luxury"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["webgl", "micro-interactions"],
    designNotes: "Soft lilac and pink gradients with glossy 3D objects and clear subscription tiers.",
  },
  "fantik-studio": {
    aesthetic: ["editorial", "minimal"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "Light gray studio page with heavy dark type, tight grids and quick motion reels.",
  },
  fobo: {
    aesthetic: ["technical", "brutalist"],
    layout: ["interactive-stage", "bento"],
    motion: ["shader-bg", "micro-interactions"],
    designNotes: "Dark DeFi launchpad built with hairline panels and terminal-style interactive states.",
  },
  glaido: {
    aesthetic: ["minimal", "technical"],
    layout: ["full-bleed-hero", "split-hero"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Near-black SaaS hero focused on live voice-to-text UI previews and simple type.",
  },
  greptile: {
    aesthetic: ["brutalist", "technical"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Bright mint-green hero that skips the usual dark devtool look in favor of sharp copy.",
  },
  "heron-ai": {
    aesthetic: ["minimal", "industrial"],
    layout: ["split-hero", "editorial-scroll"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Warm paper background with architectural line drawings and spec callouts.",
  },
  hype: {
    aesthetic: ["brutalist", "editorial"],
    layout: ["full-bleed-hero", "grid-index"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "High-contrast black and white agency site with oversized grotesque type and case grids.",
  },
  illoca: {
    aesthetic: ["industrial", "minimal"],
    layout: ["split-hero", "interactive-stage"],
    motion: ["webgl", "micro-interactions"],
    designNotes: "Warm sand palette, black type and interactive parametric 3D viewport demos.",
  },
  "jackie-zhang": {
    aesthetic: ["editorial", "luxury"],
    layout: ["editorial-scroll", "grid-index"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Warm peach-neutral portfolio with calm typography and plenty of whitespace.",
  },
  "kargul-studio": {
    aesthetic: ["minimal", "editorial"],
    layout: ["grid-index", "editorial-scroll"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "Monochrome light-gray studio index driven by strict grid alignment.",
  },
  "kpr-story": {
    aesthetic: ["brutalist", "kinetic-3d"],
    layout: ["interactive-stage", "editorial-scroll"],
    motion: ["webgl", "scroll-scrub"],
    designNotes: "Sci-fi terminal story site in muted coral, violet and dark purple with interactive chapters.",
  },
  liveblocks: {
    aesthetic: ["technical", "minimal"],
    layout: ["bento", "split-hero"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Dark devtool site with live multiplayer demos tucked into sharp bento cards.",
  },
  lusion: {
    aesthetic: ["kinetic-3d", "luxury"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["webgl", "scroll-scrub"],
    designNotes: "Real-time metallic WebGL scenes tied closely to scroll progression.",
  },
  "lvcidia-roadmap": {
    aesthetic: ["kinetic-3d", "brutalist"],
    layout: ["interactive-stage", "editorial-scroll"],
    motion: ["webgl", "scroll-scrub"],
    designNotes: "Crimson and amber space roadmap with heavy sci-fi art direction and scroll stages.",
  },
  "m-studio-paris": {
    aesthetic: ["minimal", "luxury"],
    layout: ["grid-index", "editorial-scroll"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "Pure white gallery for Paris photo studios with clean architectural crops and quiet type.",
  },
  "maket-brand-kit": {
    aesthetic: ["editorial", "minimal"],
    layout: ["grid-index", "bento"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "Cobalt blue brand-kit page laid out with token specimens, logo grids and usage rules.",
  },
  manifold: {
    aesthetic: ["minimal", "technical"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Dark charcoal creator tools site with restrained hierarchy and focused product previews.",
  },
  "matthew-yu": {
    aesthetic: ["minimal", "editorial"],
    layout: ["grid-index", "editorial-scroll"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Cool light-gray portfolio with tidy film and art thumbnails and minimal chrome.",
  },
  "maverick-protocol": {
    aesthetic: ["technical", "minimal"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["shader-bg", "micro-interactions"],
    designNotes: "Dark navy DeFi site with readable liquidity metrics and subtle background glow.",
  },
  namada: {
    aesthetic: ["brutalist", "technical"],
    layout: ["full-bleed-hero", "grid-index"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Bright yellow brutalist canvas with hard black ink type and stark cypherpunk graphics.",
  },
  "noomo-agency": {
    aesthetic: ["kinetic-3d", "playful"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["webgl", "scroll-scrub"],
    designNotes: "Periwinkle and lavender 3D worlds built around playful scroll transitions.",
  },
  overseer: {
    aesthetic: ["minimal", "technical"],
    layout: ["bento", "split-hero"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Light-mode AI observability dashboard with pale sage panels and dense trace tables.",
  },
  "peter-oravec": {
    aesthetic: ["minimal", "editorial"],
    layout: ["editorial-scroll", "grid-index"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Neutral slate developer portfolio with teal accents and tidy editorial spacing.",
  },
  resn: {
    aesthetic: ["kinetic-3d", "luxury"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["webgl", "shader-bg"],
    designNotes: "All-black creative studio site known for weird, interactive WebGL set pieces.",
  },
  shardeum: {
    aesthetic: ["technical", "playful"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["shader-bg", "scroll-scrub"],
    designNotes: "Cobalt and violet blockchain landing page with layered gradients and modular cards.",
  },
  "shopify-design": {
    aesthetic: ["editorial", "minimal"],
    layout: ["editorial-scroll", "grid-index"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "White and black editorial showcase with expressive type and long-form craft essays.",
  },
  "shopify-supply": {
    aesthetic: ["editorial", "kinetic-3d"],
    layout: ["spatial-canvas", "grid-index"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Spatial commerce canvas on periwinkle gray with tactile product filters.",
  },
  silencio: {
    aesthetic: ["minimal", "luxury"],
    layout: ["editorial-scroll", "grid-index"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "Alabaster studio site with wide open whitespace so brand marks carry the page.",
  },
  skarlo: {
    aesthetic: ["luxury", "editorial"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["scroll-scrub", "micro-interactions"],
    designNotes: "Deep moss and slate Nordic studio palette with calm editorial pacing.",
  },
  slopscan: {
    aesthetic: ["minimal", "technical"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Clean white and pale sage audit tool with direct score readouts and plain copy.",
  },
  solflare: {
    aesthetic: ["brutalist", "playful"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Bright yellow and charcoal contrast that gives this Solana wallet instant recall.",
  },
  soul: {
    aesthetic: ["minimal", "kinetic-3d"],
    layout: ["interactive-stage", "full-bleed-hero"],
    motion: ["shader-bg", "webgl"],
    designNotes: "Pitch-black animated canvas landing page with soft moving light and sparse type.",
  },
  space: {
    aesthetic: ["minimal", "technical"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "White and silver macOS utility aesthetic with clear disk-space product visuals.",
  },
  spark: {
    aesthetic: ["technical", "minimal"],
    layout: ["split-hero", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "High-contrast charcoal and silver DeFi page focused on clear stablecoin rate numbers.",
  },
  sunmetalon: {
    aesthetic: ["industrial", "luxury"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["scroll-scrub", "webgl"],
    designNotes: "Bronze and dark charcoal industrial storytelling built around dramatic metal visuals.",
  },
  taiko: {
    aesthetic: ["playful", "minimal"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["micro-interactions", "scroll-scrub"],
    designNotes: "Soft lavender light-mode rollup site with clean diagrams and light pink accents.",
  },
  "tars-ai": {
    aesthetic: ["brutalist", "technical"],
    layout: ["grid-index", "bento"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Black and white Swiss grid layout for an AI agent protocol on Solana.",
  },
  tempo: {
    aesthetic: ["minimal", "technical"],
    layout: ["split-hero", "editorial-scroll"],
    motion: ["static-crisp", "micro-interactions"],
    designNotes: "White and graphite payments site with plain institutional typography.",
  },
  tenbin: {
    aesthetic: ["luxury", "technical"],
    layout: ["full-bleed-hero", "bento"],
    motion: ["micro-interactions", "shader-bg"],
    designNotes: "Dark monochrome tokenization site with thin hairline dividers and steady pacing.",
  },
  thrine: {
    aesthetic: ["kinetic-3d", "minimal"],
    layout: ["interactive-stage", "grid-index"],
    motion: ["webgl", "micro-interactions"],
    designNotes: "Dark studio-lit 3D template editor framed inside clean browser chrome.",
  },
  "united-carriers": {
    aesthetic: ["industrial", "minimal"],
    layout: ["full-bleed-hero", "editorial-scroll"],
    motion: ["scroll-scrub", "static-crisp"],
    designNotes: "Dark B2B logistics site pairing moody cargo photography with sharp grids.",
  },
  x6sense: {
    aesthetic: ["minimal", "editorial"],
    layout: ["spatial-canvas", "grid-index"],
    motion: ["micro-interactions", "static-crisp"],
    designNotes: "Plain white design-reference board that keeps the UI out of the way of the screenshots.",
  },
};

function rgbDist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function toHex([r, g, b]) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

async function analyzeThumbnail(thumbPath) {
  const fullPath = path.join(PUBLIC_DIR, thumbPath.replace(/^\//, ""));
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing thumbnail: ${fullPath}`);
  }

  const { data } = await sharp(fullPath)
    .resize(64, 40, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const lums = [];
  const buckets = new Map();

  for (let i = 0; i < data.length; i += 3) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    lums.push(0.2126 * r + 0.7152 * g + 0.0722 * b);

    const qr = Math.min(255, Math.round(r / 24) * 24);
    const qg = Math.min(255, Math.round(g / 24) * 24);
    const qb = Math.min(255, Math.round(b / 24) * 24);
    const key = (qr << 16) | (qg << 8) | qb;
    const entry = buckets.get(key) ?? { c: 0, r: 0, g: 0, b: 0 };
    entry.c += 1;
    entry.r += r;
    entry.g += g;
    entry.b += b;
    buckets.set(key, entry);
  }

  const darkPct = lums.filter((l) => l < 105).length / lums.length;
  const lightPct = lums.filter((l) => l > 165).length / lums.length;
  const theme = darkPct > 0.52 ? "dark" : lightPct > 0.52 ? "light" : "mixed";

  const candidates = [...buckets.values()]
    .sort((a, b) => b.c - a.c)
    .map((e) => [e.r / e.c, e.g / e.c, e.b / e.c]);

  const picked = [];
  for (const cand of candidates) {
    if (picked.length >= 4) break;
    if (picked.every((p) => rgbDist(p, cand) >= 42)) {
      picked.push(cand);
    }
  }
  if (picked.length < 3) {
    for (const cand of candidates) {
      if (picked.length >= 4) break;
      if (picked.every((p) => rgbDist(p, cand) >= 20)) {
        picked.push(cand);
      }
    }
  }
  if (picked.length < 3) {
    for (const cand of candidates) {
      if (picked.length >= 3) break;
      const hex = toHex(cand);
      if (!picked.some((p) => toHex(p) === hex)) {
        picked.push(cand);
      }
    }
  }

  return { theme, palette: picked.map(toHex) };
}

function validateCurated(slug, entry) {
  for (const a of entry.aesthetic) {
    if (!VALID_AESTHETICS.has(a)) throw new Error(`Invalid aesthetic "${a}" for ${slug}`);
  }
  for (const l of entry.layout) {
    if (!VALID_LAYOUTS.has(l)) throw new Error(`Invalid layout "${l}" for ${slug}`);
  }
  for (const m of entry.motion) {
    if (!VALID_MOTION.has(m)) throw new Error(`Invalid motion "${m}" for ${slug}`);
  }
}

async function main() {
  const files = fs.readdirSync(ITEMS_DIR).filter((f) => f.endsWith(".json")).sort();
  let updated = 0;

  for (const file of files) {
    const filePath = path.join(ITEMS_DIR, file);
    const item = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (item.status === "archived" || item.category !== "inspiration") continue;
    if (ONLY_MISSING && item.visual) continue;

    const curated = CURATED[item.slug];
    if (!curated) {
      throw new Error(`Missing CURATED visual metadata for inspiration slug "${item.slug}"`);
    }
    validateCurated(item.slug, curated);

    const measured = item.thumbnail
      ? await analyzeThumbnail(item.thumbnail)
      : { theme: "dark", palette: [] };

    item.visual = {
      theme: curated.theme ?? measured.theme,
      aesthetic: curated.aesthetic,
      layout: curated.layout,
      motion: curated.motion,
      palette: measured.palette,
      designNotes: curated.designNotes,
    };

    fs.writeFileSync(filePath, `${JSON.stringify(item, null, 2)}\n`, "utf8");
    updated += 1;
  }

  console.log(`Enriched ${updated} inspiration items.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
