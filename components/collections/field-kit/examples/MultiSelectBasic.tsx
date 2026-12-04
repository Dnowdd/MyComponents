"use client";

import { useState } from "react";

import { MultiSelectField } from "../ui/multi-select-field";
import type { SelectFieldOption } from "../ui/select-field";

const TEAMS: SelectFieldOption[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "finance", label: "Finance" },
  { value: "marketing", label: "Marketing" },
  { value: "operations", label: "Operations" },
  { value: "sales", label: "Sales" },
];

export default function MultiSelectBasic() {
  const [value, setValue] = useState<string[]>(["design", "engineering"]);
  return (
    <MultiSelectField
      label="Teams"
      options={TEAMS}
      value={value}
      onValueChange={setValue}
    />
  );
}
