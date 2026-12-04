import { useSyncExternalStore, type CSSProperties } from "react";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

export const ACCENTS = [
  {
    id: "blue",
    name: "Blue",
    scale: [
      "#eff5ff",
      "#dbe7ff",
      "#bcd2ff",
      "#8fb4ff",
      "#5a8bf7",
      "#2f66e6",
      "#1d4ed8",
      "#1a43b3",
      "#173a94",
      "#16336f",
    ],
  },
  {
    id: "violet",
    name: "Violet",
    scale: [
      "#f5f3ff",
      "#ede9fe",
      "#ddd6fe",
      "#c4b5fd",
      "#a78bfa",
      "#8b5cf6",
      "#7c3aed",
      "#6d28d9",
      "#5b21b6",
      "#4c1d95",
    ],
  },
  {
    id: "emerald",
    name: "Emerald",
    scale: [
      "#ecfdf5",
      "#d1fae5",
      "#a7f3d0",
      "#6ee7b7",
      "#34d399",
      "#10b981",
      "#059669",
      "#047857",
      "#065f46",
      "#064e3b",
    ],
  },
  {
    id: "rose",
    name: "Rose",
    scale: [
      "#fff1f2",
      "#ffe4e6",
      "#fecdd3",
      "#fda4af",
      "#fb7185",
      "#f43f5e",
      "#e11d48",
      "#be123c",
      "#9f1239",
      "#881337",
    ],
  },
  {
    id: "orange",
    name: "Orange",
    scale: [
      "#fff7ed",
      "#ffedd5",
      "#fed7aa",
      "#fdba74",
      "#fb923c",
      "#f97316",
      "#ea580c",
      "#c2410c",
      "#9a3412",
      "#7c2d12",
    ],
  },
] as const;

export const CORNERS = [
  {
    id: "sharp",
    name: "Sharp",
    radii: ["0.125rem", "0.1875rem", "0.25rem", "0.375rem", "0.5rem"],
  },
  {
    id: "soft",
    name: "Soft",
    radii: ["0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem"],
  },
  {
    id: "round",
    name: "Round",
    radii: ["0.375rem", "0.5rem", "0.75rem", "1rem", "1.25rem"],
  },
] as const;

const RADII = ["xs", "sm", "md", "lg", "xl"] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];
export type CornerId = (typeof CORNERS)[number]["id"];
export type ShowcaseStyle = { accent: AccentId; corners: CornerId };

export const DEFAULT_STYLE: ShowcaseStyle = { accent: "blue", corners: "soft" };

const accentOf = (id: AccentId) =>
  ACCENTS.find((a) => a.id === id) ?? ACCENTS[0];
const cornersOf = (id: CornerId) =>
  CORNERS.find((c) => c.id === id) ?? CORNERS[1];

function focusColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16} ${(n >> 8) & 255} ${n & 255} / 0.28)`;
}

function tokens(style: ShowcaseStyle): [string, string][] {
  const { scale } = accentOf(style.accent);
  const { radii } = cornersOf(style.corners);
  return [
    ...STEPS.map((step, i): [string, string] => [
      `--color-primary-${step}`,
      scale[i],
    ]),
    ["--color-focus", focusColor(scale[6])],
    ...RADII.map((r, i): [string, string] => [`--radius-${r}`, radii[i]]),
  ];
}

export function styleVars(style: ShowcaseStyle): CSSProperties {
  const { scale } = accentOf(style.accent);
  const focus = focusColor(scale[6]);
  return {
    ...Object.fromEntries(tokens(style)),
    "--color-brand": scale[6],
    "--color-brand-hover": scale[7],
    "--shadow-focus": `0 0 0 0.1875rem ${focus}`,
    "--shadow-focus-inset": `inset 0 0 0 0.1875rem ${focus}`,
  } as CSSProperties;
}

export function styleCss(style: ShowcaseStyle) {
  const lines = tokens(style).map(([name, value]) => `  ${name}: ${value};`);
  return `@theme {\n${lines.join("\n")}\n}\n`;
}

export const swatchOf = (id: AccentId) => accentOf(id).scale[5];

const STORAGE_KEY = "showcase-style";
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedStyle: ShowcaseStyle = DEFAULT_STYLE;

function parse(raw: string | null): ShowcaseStyle {
  if (!raw) return DEFAULT_STYLE;
  try {
    const value = JSON.parse(raw);
    return {
      accent: ACCENTS.some((a) => a.id === value.accent)
        ? value.accent
        : DEFAULT_STYLE.accent,
      corners: CORNERS.some((c) => c.id === value.corners)
        ? value.corners
        : DEFAULT_STYLE.corners,
    };
  } catch {
    return DEFAULT_STYLE;
  }
}

function readStyle(): ShowcaseStyle {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {}
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedStyle = parse(raw);
  }
  return cachedStyle;
}

function subscribeStyle(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function setShowcaseStyle(style: ShowcaseStyle) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(style));
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useShowcaseStyle() {
  return useSyncExternalStore(subscribeStyle, readStyle, () => DEFAULT_STYLE);
}

export const isDefaultStyle = (style: ShowcaseStyle) =>
  style.accent === DEFAULT_STYLE.accent &&
  style.corners === DEFAULT_STYLE.corners;

export const toneOf = (id: AccentId) => accentOf(id).scale[6];
