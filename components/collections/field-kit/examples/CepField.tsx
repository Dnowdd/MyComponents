"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function CepField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="CEP"
      preset="cep"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
