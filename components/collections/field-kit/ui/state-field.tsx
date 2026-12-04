"use client";

import { useState } from "react";

import { cn } from "../lib/kit";
import type { FieldBaseProps } from "./field";
import { SelectField, normalize, type SelectFieldOption } from "./select-field";

export interface BrazilState {
  value: string;
  name: string;
  label: string;
}

const state = (value: string, name: string): BrazilState => ({
  value,
  name,
  label: `${name} (${value})`,
});

export const BRAZIL_STATES: BrazilState[] = [
  state("AC", "Acre"),
  state("AL", "Alagoas"),
  state("AP", "Amapá"),
  state("AM", "Amazonas"),
  state("BA", "Bahia"),
  state("CE", "Ceará"),
  state("DF", "Distrito Federal"),
  state("ES", "Espírito Santo"),
  state("GO", "Goiás"),
  state("MA", "Maranhão"),
  state("MT", "Mato Grosso"),
  state("MS", "Mato Grosso do Sul"),
  state("MG", "Minas Gerais"),
  state("PA", "Pará"),
  state("PB", "Paraíba"),
  state("PR", "Paraná"),
  state("PE", "Pernambuco"),
  state("PI", "Piauí"),
  state("RJ", "Rio de Janeiro"),
  state("RN", "Rio Grande do Norte"),
  state("RS", "Rio Grande do Sul"),
  state("RO", "Rondônia"),
  state("RR", "Roraima"),
  state("SC", "Santa Catarina"),
  state("SP", "São Paulo"),
  state("SE", "Sergipe"),
  state("TO", "Tocantins"),
];

export const findBrazilState = (value?: string | null): BrazilState | null => {
  const text = (value ?? "").trim();
  if (!text) return null;
  const code = text.toUpperCase();
  const needle = normalize(text);
  return (
    BRAZIL_STATES.find(
      (item) =>
        item.value === code ||
        normalize(item.name) === needle ||
        normalize(item.label) === needle,
    ) ?? null
  );
};

export const normalizeStateValue = (value?: string | null): string =>
  findBrazilState(value)?.value ?? (value ?? "").trim();

export const stateLabel = (value?: string | null): string =>
  findBrazilState(value)?.label ?? (value ?? "").trim();

export const STATE_FLAGS_PATH = "/flags/states";

const SLUGS: Record<string, string> = {
  AC: "acre",
  AL: "alagoas",
  AM: "amazonas",
  AP: "amapa",
  BA: "bahia",
  CE: "ceara",
  DF: "distrito-federal",
  ES: "espirito-santo",
  GO: "goias",
  MA: "maranhao",
  MG: "minas-gerais",
  MS: "mato-grosso-do-sul",
  MT: "mato-grosso",
  PA: "para",
  PB: "paraiba",
  PE: "pernambuco",
  PI: "piaui",
  PR: "parana",
  RJ: "rio-de-janeiro",
  RN: "rio-grande-do-norte",
  RO: "rondonia",
  RR: "roraima",
  RS: "rio-grande-do-sul",
  SC: "santa-catarina",
  SE: "sergipe",
  SP: "sao-paulo",
  TO: "tocantins",
};

interface StateFlagProps {
  code: string;
  className?: string;
}

const StateFlag = ({ code, className }: StateFlagProps) => {
  const slug = SLUGS[code];
  const [failed, setFailed] = useState<string | null>(null);
  const showImage = !!slug && failed !== slug;

  return (
    <span
      className={cn(
        "inline-flex h-3.5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-surface-hover text-2xs font-semibold text-muted ring ring-strong/10",
        className,
      )}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={`${STATE_FLAGS_PATH}/${slug}.svg`}
          alt=""
          className="size-full object-cover"
          loading="lazy"
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailed(slug);
          }}
          onError={() => setFailed(slug)}
        />
      ) : (
        code.slice(0, 2)
      )}
    </span>
  );
};

interface StateFieldProps extends Omit<FieldBaseProps, "label"> {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string | null | undefined;
  onValueChange: (value: string) => void;
}

const KNOWN_OPTIONS: SelectFieldOption[] = BRAZIL_STATES.map((state) => ({
  value: state.value,
  label: state.label,
  icon: <StateFlag code={state.value} />,
}));

export const stateFieldOptions = (
  value: string | null | undefined,
): SelectFieldOption[] => {
  const stored = normalizeStateValue(value);
  if (!stored || findBrazilState(stored)) return KNOWN_OPTIONS;
  return [{ value: stored, label: stored }, ...KNOWN_OPTIONS];
};

const StateField = ({
  label = "State",
  placeholder = "Select a state",
  value,
  onValueChange,
  required,
  ...props
}: StateFieldProps) => {
  const current = normalizeStateValue(value);

  return (
    <SelectField
      {...props}
      label={label}
      placeholder={placeholder}
      options={stateFieldOptions(value)}
      value={current || null}
      onValueChange={(next) => onValueChange(next ?? "")}
      required={required}
      clearable={!required}
      searchable
    />
  );
};

export { StateFlag, StateField };
