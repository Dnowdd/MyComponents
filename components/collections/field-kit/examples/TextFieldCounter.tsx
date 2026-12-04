"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function TextFieldCounter() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Project name"
      tooltip="Shown on invoices and reports."
      hint="Keep it short and recognizable."
      maxLength={40}
      showCounter
      value={value}
      onValueChange={setValue}
    />
  );
}
