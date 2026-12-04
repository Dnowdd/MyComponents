"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function TimeField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Start time"
      preset="time"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
