"use client";

import { useState } from "react";

import { SelectField, type SelectFieldOption } from "../ui/select-field";

const PRIORITIES: SelectFieldOption[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent", disabled: true },
];

export default function SelectFieldBasic() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <SelectField
      label="Priority"
      options={PRIORITIES}
      value={value}
      onValueChange={setValue}
      required
    />
  );
}
