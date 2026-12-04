"use client";

import { useEffect, useId, useRef, useState } from "react";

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

export const fetchAddressByCep = async (
  cep: string,
): Promise<CepAddress | null> => {
  const digits = onlyDigits(cep);
  if (digits.length !== 8) return null;
  try {
    const response = await fetch(`${CEP_API_URL}/${digits}/json/`);
    if (!response.ok) return null;
    const data = (await response.json()) as ViaCepResponse | null;
    if (!data || data.erro) return null;
    return {
      cep: data.cep ?? digits,
      street: data.logradouro ?? "",
      district: data.bairro ?? "",
      city: data.localidade ?? "",
      state: (data.uf ?? "").toUpperCase(),
    };
  } catch {
    return null;
  }
};

export const CEP_LOOKUP_DELAY = 500;

export const useCepLookup = (onFound: (address: CepAddress) => void) => {
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const onFoundRef = useRef(onFound);
  const requestRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    onFoundRef.current = onFound;
  }, [onFound]);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      requestRef.current += 1;
    },
    [],
  );

  const lookup = (cep: string) => {
    clearTimeout(timerRef.current);
    const request = ++requestRef.current;

    if (onlyDigits(cep).length !== 8) {
      setIsLoading(false);
      setNotFound(false);
      return;
    }

    setIsLoading(true);
    setNotFound(false);
    timerRef.current = setTimeout(async () => {
      const address = await fetchAddressByCep(cep);
      if (request !== requestRef.current) return;
      setIsLoading(false);
      setNotFound(!address);
      if (address) onFoundRef.current(address);
    }, CEP_LOOKUP_DELAY);
  };

  return { lookup, isLoading, notFound };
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

const AddressFields = ({
  value,
  onChange,
  cepError,
  disabled,
}: AddressFieldsProps) => {
  const baseId = useId();
  const { lookup, isLoading, notFound } = useCepLookup((address: CepAddress) =>
    onChange({
      street: address.street,
      district: address.district,
      city: address.city,
      state: address.state,
    }),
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
