"use client";

import { useState } from "react";

import { SelectField, type SelectFieldOption } from "../ui/select-field";

const CITIES: SelectFieldOption[] = [
  "Belo Horizonte",
  "Brasília",
  "Curitiba",
  "Florianópolis",
  "Fortaleza",
  "Goiânia",
  "Porto Alegre",
  "Recife",
  "Rio de Janeiro",
  "Salvador",
  "São Paulo",
].map((city) => ({ value: city, label: city }));

export default function SelectFieldSearchable() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <SelectField
      label="City"
      options={CITIES}
      value={value}
      onValueChange={setValue}
      searchable
      clearable
    />
  );
}
