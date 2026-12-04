"use client";

import { useState } from "react";

import { StateField } from "../ui/state-field";

export default function StateFieldExample() {
  const [state, setState] = useState("SP");
  return <StateField value={state} onValueChange={setState} required />;
}
