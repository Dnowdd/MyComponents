"use client";

import { useState } from "react";

import { Checkbox } from "../ui/checkbox";

export default function CheckboxExample() {
  const [checked, setChecked] = useState(true);
  return (
    <Checkbox
      checked={checked}
      onCheckedChange={setChecked}
      label="Send invoice by email"
      description="The client gets a copy as soon as it is issued."
    />
  );
}
