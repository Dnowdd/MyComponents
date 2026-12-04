"use client";

import { useState } from "react";

import { MonthYearField } from "../ui/month-year-field";

export default function MonthYearExample() {
  const [value, setValue] = useState("");
  return (
    <MonthYearField label="Billing month" value={value} onChange={setValue} />
  );
}
