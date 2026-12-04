"use client";

import { useState } from "react";

import { TextField } from "../ui/text-field";

export default function UrlField() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Website"
      preset="url"
      required
      value={value}
      onValueChange={setValue}
    />
  );
}
