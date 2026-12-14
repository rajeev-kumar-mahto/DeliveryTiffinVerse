export interface Palette {
  id: string;
  name: string;
  primary: string;
  primaryHover: string;
  sidebarBg: string;
  sidebarBgDark: string;
  sidebarText: string;
  accent: string;
}

export const PALETTES: Palette[] = [
  {
    id: "blue",
    name: "Blue",
    primary: "#2563EB",
    primaryHover: "#1D4ED8",
    sidebarBg: "#F5F8FF",
    sidebarBgDark: "#141D2E",
    sidebarText: "#2563EB",
    accent: "#0EA5E9",
  },
  {
    id: "indigo",
    name: "Indigo",
    primary: "#4F46E5",
    primaryHover: "#4338CA",
    sidebarBg: "#F5F6FE",
    sidebarBgDark: "#171A33",
    sidebarText: "#4F46E5",
    accent: "#8B5CF6",
  },
  {
    id: "violet",
    name: "Violet",
    primary: "#7C3AED",
    primaryHover: "#6D28D9",
    sidebarBg: "#F7F4FE",
    sidebarBgDark: "#1E1836",
    sidebarText: "#7C3AED",
    accent: "#A855F7",
  },
  {
    id: "purple",
    name: "Purple",
    primary: "#9333EA",
    primaryHover: "#7E22CE",
    sidebarBg: "#FAF4FE",
    sidebarBgDark: "#221633",
    sidebarText: "#9333EA",
    accent: "#D946EF",
  },
  {
    id: "pink",
    name: "Pink",
    primary: "#DB2777",
    primaryHover: "#BE185D",
    sidebarBg: "#FDF3F8",
    sidebarBgDark: "#2E1424",
    sidebarText: "#DB2777",
    accent: "#F472B6",
  },
  {
    id: "rose",
    name: "Rose",
    primary: "#E11D48",
    primaryHover: "#BE123C",
    sidebarBg: "#FDF3F5",
    sidebarBgDark: "#2E1520",
    sidebarText: "#E11D48",
    accent: "#FB7185",
  },
  {
    id: "red",
    name: "Red",
    primary: "#DC2626",
    primaryHover: "#B91C1C",
    sidebarBg: "#FDF4F4",
    sidebarBgDark: "#2E1616",
    sidebarText: "#DC2626",
    accent: "#F97316",
  },
  {
    id: "orange",
    name: "Orange",
    primary: "#EA580C",
    primaryHover: "#C2410C",
    sidebarBg: "#FDF6F2",
    sidebarBgDark: "#2E1D12",
    sidebarText: "#EA580C",
    accent: "#F59E0B",
  },
  {
    id: "amber",
    name: "Amber",
    primary: "#D97706",
    primaryHover: "#B45309",
    sidebarBg: "#FDF9F0",
    sidebarBgDark: "#2B2110",
    sidebarText: "#D97706",
    accent: "#EA580C",
  },
  {
    id: "yellow",
    name: "Yellow",
    primary: "#CA8A04",
    primaryHover: "#A16207",
    sidebarBg: "#FDFBF0",
    sidebarBgDark: "#2A2510",
    sidebarText: "#CA8A04",
    accent: "#65A30D",
  },
  {
    id: "lime",
    name: "Lime",
    primary: "#65A30D",
    primaryHover: "#4D7C0F",
    sidebarBg: "#F8FBF1",
    sidebarBgDark: "#1D2610",
    sidebarText: "#65A30D",
    accent: "#16A34A",
  },
  {
    id: "green",
    name: "Green",
    primary: "#16A34A",
    primaryHover: "#15803D",
    sidebarBg: "#F3FBF6",
    sidebarBgDark: "#122619",
    sidebarText: "#16A34A",
    accent: "#84CC16",
  },
  {
    id: "emerald",
    name: "Emerald",
    primary: "#059669",
    primaryHover: "#047857",
    sidebarBg: "#F2FBF8",
    sidebarBgDark: "#10241E",
    sidebarText: "#059669",
    accent: "#10B981",
  },
  {
    id: "teal",
    name: "Teal",
    primary: "#0D9488",
    primaryHover: "#0F766E",
    sidebarBg: "#F2FBFA",
    sidebarBgDark: "#102424",
    sidebarText: "#0D9488",
    accent: "#14B8A6",
  },
  {
    id: "cyan",
    name: "Cyan",
    primary: "#0891B2",
    primaryHover: "#0E7490",
    sidebarBg: "#F2FAFC",
    sidebarBgDark: "#10242A",
    sidebarText: "#0891B2",
    accent: "#0D9488",
  },
  {
    id: "sky",
    name: "Sky",
    primary: "#0284C7",
    primaryHover: "#0369A1",
    sidebarBg: "#F2F9FD",
    sidebarBgDark: "#12242F",
    sidebarText: "#0284C7",
    accent: "#2563EB",
  },
  {
    id: "slate",
    name: "Slate",
    primary: "#475569",
    primaryHover: "#334155",
    sidebarBg: "#F6F7F9",
    sidebarBgDark: "#1B2027",
    sidebarText: "#475569",
    accent: "#64748B",
  },
  {
    id: "zinc",
    name: "Zinc",
    primary: "#52525B",
    primaryHover: "#3F3F46",
    sidebarBg: "#F7F7F8",
    sidebarBgDark: "#1E1E22",
    sidebarText: "#52525B",
    accent: "#71717A",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    primary: "#1F2937",
    primaryHover: "#111827",
    sidebarBg: "#F4F5F6",
    sidebarBgDark: "#1F2937",
    sidebarText: "#1F2937",
    accent: "#4B5563",
  },
  {
    id: "forest",
    name: "Forest",
    primary: "#166534",
    primaryHover: "#14532D",
    sidebarBg: "#F3F8F4",
    sidebarBgDark: "#12241A",
    sidebarText: "#166534",
    accent: "#65A30D",
  },
  {
    id: "ocean",
    name: "Ocean",
    primary: "#0369A1",
    primaryHover: "#075985",
    sidebarBg: "#F2F8FC",
    sidebarBgDark: "#10222E",
    sidebarText: "#0369A1",
    accent: "#0891B2",
  },
  {
    id: "sunset",
    name: "Sunset",
    primary: "#C2410C",
    primaryHover: "#9A3412",
    sidebarBg: "#FDF5F2",
    sidebarBgDark: "#2A1A12",
    sidebarText: "#C2410C",
    accent: "#DB2777",
  },
];

export interface FontChoice {
  id: string;
  name: string;
  stack: string;
}

export const FONTS: FontChoice[] = [
  {
    id: "inter",
    name: "Inter",
    stack: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: "roboto",
    name: "Roboto",
    stack: "'Roboto', 'Inter', system-ui, -apple-system, sans-serif",
  },
  {
    id: "poppins",
    name: "Poppins",
    stack: "'Poppins', 'Inter', system-ui, sans-serif",
  },
  {
    id: "nunito",
    name: "Nunito",
    stack: "'Nunito', 'Inter', system-ui, sans-serif",
  },
  {
    id: "manrope",
    name: "Manrope",
    stack: "'Manrope', 'Inter', system-ui, sans-serif",
  },
  {
    id: "ibm-plex-sans",
    name: "IBM Plex Sans",
    stack: "'IBM Plex Sans', 'Inter', system-ui, sans-serif",
  },
  {
    id: "source-sans-3",
    name: "Source Sans 3",
    stack: "'Source Sans 3', 'Inter', system-ui, sans-serif",
  },
  {
    id: "system",
    name: "System",
    stack: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
];

export type Density = "comfortable" | "compact";

export interface DensityChoice {
  id: Density;
  name: string;
}

export const DENSITIES: DensityChoice[] = [
  { id: "comfortable", name: "Comfortable" },
  { id: "compact", name: "Compact" },
];

export const DEFAULT_PALETTE = "charcoal";
export const DEFAULT_FONT = "inter";
export const DEFAULT_DENSITY: Density = "comfortable";

export function getPalette(id: string): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0]!;
}

/** Semantic (meaning) colours — the only hex values allowed outside theme.ts. */
export const SEMANTIC_COLORS = {
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
  info: "#0EA5E9",
  violet: "#7C3AED",
} as const;

/** Per-file-type icon colours (FileIcon) — file-kind identity, not brand styling. */
export const FILE_KIND_COLORS: Record<string, { color: string; bg: string }> = {
  pdf: { color: "#DC2626", bg: "#FEE2E2" },
  word: { color: "#2563EB", bg: "#DBEAFE" },
  excel: { color: "#16A34A", bg: "#DCFCE7" },
  powerpoint: { color: "#EA580C", bg: "#FFEDD5" },
  image: { color: "#7C3AED", bg: "#EDE9FE" },
  video: { color: "#DB2777", bg: "#FCE7F3" },
  audio: { color: "#0891B2", bg: "#CFFAFE" },
  zip: { color: "#CA8A04", bg: "#FEF9C3" },
  code: { color: "#334155", bg: "#E2E8F0" },
  text: { color: "#64748B", bg: "#F1F5F9" },
  folder: { color: "#CA8A04", bg: "#FEF9C3" },
  other: { color: "#64748B", bg: "#F1F5F9" },
};

/** Mix a hex colour toward white (0 = unchanged, 1 = white) — palette tints. */
export function tint(hex: string, amount: number): string {
  const n = hex.replace("#", "");
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `#${mix(r).toString(16).padStart(2, "0")}${mix(g).toString(16).padStart(2, "0")}${mix(b).toString(16).padStart(2, "0")}`;
}

/** Chart palette: one fixed set of flat, distinct categorical colours, shared
    by EVERY chart in the app (dashboard, Reports, Analytics, component
    demos) via chartColors() — never per-page colours. Categorical colours
    are data identity, not brand: the old implementation returned tints of
    the active brand palette, so with the default charcoal palette every
    slice/series came out as grey shades and the charts read as monochrome.
    Flat colours only, no gradients; each is legible on light and dark
    surfaces. Order is stable so a series keeps its colour everywhere. */
export const CHART_COLORS = [
  "#2563EB", // blue — first series / revenue line
  "#16A34A", // green
  "#D97706", // amber
  "#7C3AED", // violet
  "#E11D48", // rose
  "#0891B2", // cyan
  "#65A30D", // lime
  "#DB2777", // pink
] as const;

/** Shared chart colours. The paletteId argument is kept so existing call
    sites need no change; the palette intentionally does NOT vary with the
    brand palette — a categorical chart must stay readable and distinct
    whatever theme the user picks. */
export function chartColors(_paletteId: string): string[] {
  return [...CHART_COLORS];
}

/** Primary hex of a palette — use this instead of hardcoding a brand colour in a page. */
export function palettePrimary(paletteId: string): string {
  return getPalette(paletteId).primary;
}

export function getFont(id: string): FontChoice {
  return FONTS.find((f) => f.id === id) ?? FONTS[0]!;
}

export function resolveTheme(
  theme: "light" | "dark" | "auto",
): "light" | "dark" {
  if (theme !== "auto") return theme;
  try {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function"
    ) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
  } catch {
    // matchMedia unavailable; fall through to light
  }
  return "light";
}
