export type Theme = {
  accent: string;
  surface: string;
  ink: string;
  concept: string;
};

export const themes: Record<string, Theme> = {
  "field-kit": {
    accent: "#5a8bf7",
    surface: "#f1f5f9",
    ink: "#334155",
    concept:
      "Floating-label form fields with masks, live validation, and Brazilian presets: CPF, CNPJ, CEP, phones with country flags, and states with their flags.",
  },
};
