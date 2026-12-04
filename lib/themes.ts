export type Theme = {
  accent: string;
  concept: string;
};

export const themes: Record<string, Theme> = {
  "field-kit": {
    accent: "#5a8bf7",
    concept:
      "Floating-label form fields with masks, live validation, and Brazilian presets: CPF, CNPJ, CEP, phones with country flags, and states with their flags.",
  },
};
