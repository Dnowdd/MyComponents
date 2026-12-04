"use client";

import { useState } from "react";

import { NumberField } from "../ui/number-field";

export default function NumberFieldDecimal() {
  const [value, setValue] = useState<number | null>(12.5);
  return (
    <NumberField
      label="Discount"
      value={value}
      onValueChange={setValue}
      min={0}
      max={100}
      step={0.5}
      decimals={2}
      suffix="%"
    />
  );
}
