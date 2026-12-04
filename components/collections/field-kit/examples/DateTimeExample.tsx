"use client";

import { useState } from "react";

import { DateTimeFields } from "../ui/date-time-field";

export default function DateTimeExample() {
  const [value, setValue] = useState("");
  return <DateTimeFields legend="Meeting" value={value} onChange={setValue} />;
}
