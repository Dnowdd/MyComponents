"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function EmailField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Email"
      preset="email"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
