export type Theme = {
  accent: string;
  surface: string;
  ink: string;
  tags: string[];
  concept: string;
};

export const themes: Record<string, Theme> = {
  "signal-studio": {
    accent: "#c3f56b",
    surface: "#0e100d",
    ink: "#eef2e8",
    tags: ["Audio UI", "Dark", "Monospace"],
    concept:
      "Tactile controls, live meters, and rhythmic interfaces inspired by the analog recording studio.",
  },
  "soft-forms": {
    accent: "#b48ad6",
    surface: "#f4ecfb",
    ink: "#3f2b4e",
    tags: ["Soft UI", "Pastel", "Rounded"],
    concept:
      "Playful shapes, gentle colors, and friendly feedback for everyday forms.",
  },
  "paper-works": {
    accent: "#d0694f",
    surface: "#f3ead6",
    ink: "#2f2721",
    tags: ["Editorial", "Serif", "Print"],
    concept:
      "Print-inspired components with expressive typography, crisp rules, and tactile details.",
  },
};
