export type PackTheme = {
  ramp: [string, string, string];
  seed: number;
};

const DEFAULT_THEME: PackTheme = {
  ramp: ["#171626", "#4F4B7A", "#C7C2FF"],
  seed: 7,
};

// Packs that always use the site's own Opal colours, whatever their hash says.
const OPAL_PACKS = new Set(["web-design-landing"]);

// Each pack takes a ramp from its category's family, chosen by slug hash.
const CATEGORY_RAMPS: Record<string, PackTheme["ramp"][]> = {
  "web-design-build": [
    ["#171626", "#4F4B7A", "#C7C2FF"],
    ["#082419", "#166544", "#34D399"],
    ["#062129", "#0F5C6E", "#38BDF8"],
  ],
  "motion-graphics": [
    ["#261409", "#7C3515", "#F59E0B"],
    ["#2B0F23", "#832463", "#F472B6"],
    ["#2A0B0B", "#8A1F1F", "#F87171"],
    ["#1D0F33", "#5B2B99", "#A78BFA"],
    ["#262006", "#78620F", "#FACC15"],
  ],
  "documents-slides": [
    ["#0B1A33", "#1E4D8C", "#60A5FA"],
    ["#14161C", "#3F4656", "#CBD5E1"],
    ["#0A2230", "#16607A", "#67E8F9"],
  ],
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Returns a deterministic Bayer 8x8 cover palette and wave seed for a starter pack slug. */
export function packThemeFor(slug: string, category?: string): PackTheme {
  const ramps = category ? CATEGORY_RAMPS[category] : undefined;
  if (!ramps) return DEFAULT_THEME;
  const h = hash(slug);
  return { ramp: OPAL_PACKS.has(slug) ? DEFAULT_THEME.ramp : ramps[h % ramps.length], seed: h % 97 };
}
