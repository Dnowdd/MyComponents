"use client";

import { useState } from "react";

import { DateField } from "../ui/date-field";

export default function DateFieldExample() {
  const [date, setDate] = useState("");
  return (
    <DateField label="Due date" value={date} onValueChange={setDate} required />
  );
}
