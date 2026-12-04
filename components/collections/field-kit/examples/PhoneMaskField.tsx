"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function PhoneMaskField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Phone"
      preset="phone"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
