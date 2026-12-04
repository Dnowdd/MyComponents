"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function CnpjField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="CNPJ"
      preset="cnpj"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
