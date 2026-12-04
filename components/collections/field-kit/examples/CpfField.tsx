"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function CpfField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="CPF"
      preset="cpf"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
