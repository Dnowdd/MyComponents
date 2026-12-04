"use client";

import { useState } from "react";

import { TextareaField } from "../ui/textarea-field";

export default function TextareaExample() {
  const [value, setValue] = useState("");
  return (
    <TextareaField
      label="Notes"
      hint="Grows as you type, up to 8 lines."
      maxLength={280}
      showCounter
      value={value}
      onValueChange={setValue}
    />
  );
}
