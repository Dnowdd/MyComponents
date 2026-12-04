"use client";

import { useState } from "react";

import { NumberField } from "../ui/number-field";

export default function NumberFieldInteger() {
  const [value, setValue] = useState<number | null>(3);
  return (
    <NumberField
      label="Seats"
      value={value}
      onValueChange={setValue}
      min={1}
      max={50}
    />
  );
}
