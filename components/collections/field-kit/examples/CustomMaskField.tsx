"use client";

import { useState } from "react";
import { CarFrontIcon } from "lucide-react";

import { TextField, createMask } from "../ui/text-field";

const maskPlate = createMask("AAA-9*99");

export default function CustomMaskField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="License plate"
      hint="9 is a digit, A a letter, * either."
      leadingIcon={<CarFrontIcon size={18} />}
      mask={maskPlate}
      rules={{
        pattern: /^[A-Z]{3}-\d[A-Z0-9]\d{2}$/,
        message: "Use the ABC-1D23 format.",
      }}
      placeholder="ABC-1D23"
      autoComplete="off"
      value={value}
      onValueChange={setValue}
    />
  );
}
