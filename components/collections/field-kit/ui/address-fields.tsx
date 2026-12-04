"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";

import { onlyDigits } from "./field";
import { StateField } from "./state-field";
import { TextField } from "./text-field";

const CEP_API_URL = "https://viacep.com.br/ws";

export interface CepAddress {
  cep: string;
  street: string;
  district: string;
  city: string;
  state: string;
}

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean | string;
}

export type CepLookupResult =
  | { status: "found"; address: CepAddress }
  | { status: "not-found" }
  | { status: "error" };

export const CEP_LOOKUP_TIMEOUT = 8000;

export const fetchAddressByCep = async (
  cep: string,
  signal?: AbortSignal,
): Promise<CepLookupResult> => {
  const digits = onlyDigits(cep);
  if (digits.length !== 8) return { status: "not-found" };
  const timeout = AbortSignal.timeout(CEP_LOOKUP_TIMEOUT);
  try {
    const response = await fetch(`${CEP_API_URL}/${digits}/json/`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (response.status === 404 || response.status === 400)
      return { status: "not-found" };
    if (!response.ok) return { status: "error" };
    const data = (await response.json()) as ViaCepResponse | null;
    if (!data || data.erro) return { status: "not-found" };
    return {
      status: "found",
      address: {
        cep: data.cep ?? digits,
        street: data.logradouro ?? "",
        district: data.bairro ?? "",
        city: data.localidade ?? "",
        state: (data.uf ?? "").toUpperCase(),
      },
    };
  } catch {
    return { status: "error" };
  }
};

export const CEP_LOOKUP_DELAY = 500;

interface CepLookupOutcome {
  digits: string;
  status: CepLookupResult["status"];
}

export const useCepLookup = (onFound: (address: CepAddress) => void) => {
  const [query, setQuery] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<CepLookupOutcome | null>(null);
  const handleFound = useEffectEvent(onFound);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const result = await fetchAddressByCep(query, controller.signal);
      if (controller.signal.aborted) return;
      setOutcome({ digits: query, status: result.status });
      if (result.status === "found") handleFound(result.address);
    }, CEP_LOOKUP_DELAY);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const lookup = (cep: string) => {
    const digits = onlyDigits(cep);
    if (digits.length === 8) {
      setQuery(digits);
      return;
    }
    setQuery(null);
    setOutcome(null);
  };

  const settled = query !== null && outcome?.digits === query;

  return {
    lookup,
    isLoading: query !== null && !settled,
    notFound: settled && outcome?.status === "not-found",
    failed: settled && outcome?.status === "error",
  };
};

export interface AddressValue {
  cep: string;
  street: string;
  addressNumber: string;
  complement: string;
  district: string;
  city: string;
  state: string;
}

export const EMPTY_ADDRESS: AddressValue = {
  cep: "",
  street: "",
  addressNumber: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

interface AddressFieldsProps {
  value: AddressValue;
  onChange: (patch: Partial<AddressValue>) => void;
  cepError?: string | null;
  disabled?: boolean;
}

type TextKey = Exclude<keyof AddressValue, "cep" | "state">;

const TEXT_FIELDS: {
  key: TextKey;
  label: string;
  placeholder: string;
  autoComplete: string;
}[] = [
  {
    key: "street",
    label: "Street",
    placeholder: "Street, avenue…",
    autoComplete: "address-line1",
  },
  {
    key: "addressNumber",
    label: "Number",
    placeholder: "No.",
    autoComplete: "off",
  },
  {
    key: "complement",
    label: "Complement",
    placeholder: "Apartment, suite, block…",
    autoComplete: "address-line2",
  },
  {
    key: "district",
    label: "District",
    placeholder: "District",
    autoComplete: "address-level3",
  },
  {
    key: "city",
    label: "City",
    placeholder: "City",
    autoComplete: "address-level2",
  },
];

type AutofillKey = keyof Pick<
  AddressValue,
  "street" | "district" | "city" | "state"
>;

const AUTOFILL_KEYS: AutofillKey[] = ["street", "district", "city", "state"];

const AddressFields = ({
  value,
  onChange,
  cepError,
  disabled,
}: AddressFieldsProps) => {
  const baseId = useId();
  const autofilled = useRef<Partial<Record<AutofillKey, string>>>({});
  const { lookup, isLoading, notFound, failed } = useCepLookup(
    (address: CepAddress) => {
      const patch: Partial<Record<AutofillKey, string>> = {};
      for (const key of AUTOFILL_KEYS) {
        const next = address[key];
        const current = value[key];
        if (next && (!current || current === autofilled.current[key]))
          patch[key] = next;
      }
      autofilled.current = { ...autofilled.current, ...patch };
      if (Object.keys(patch).length > 0) onChange(patch);
    },
  );

  const handleCepChange = (cep: string) => {
    onChange({ cep });
    lookup(cep);
  };

  return (
    <>
      <TextField
        id={`${baseId}-cep`}
        label="CEP"
        preset="cep"
        value={value.cep}
        onValueChange={handleCepChange}
        error={cepError}
        loading={isLoading}
        disabled={disabled}
        hint={
          isLoading ? (
            <span role="status">Looking up address…</span>
          ) : notFound ? (
            <span role="status">CEP not found.</span>
          ) : failed ? (
            <span role="status">
              Couldn&apos;t look up the CEP. Fill in the address manually.
            </span>
          ) : undefined
        }
      />

      {TEXT_FIELDS.map((field) => (
        <TextField
          key={field.key}
          id={`${baseId}-${field.key}`}
          label={field.label}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete}
          value={value[field.key]}
          onValueChange={(next) => onChange({ [field.key]: next })}
          disabled={disabled}
        />
      ))}

      <StateField
        id={`${baseId}-state`}
        value={value.state}
        onValueChange={(state) => onChange({ state })}
        disabled={disabled}
      />
    </>
  );
};

export { AddressFields };
