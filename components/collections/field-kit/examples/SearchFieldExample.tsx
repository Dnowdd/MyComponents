"use client";

import { useState } from "react";

import { SearchField } from "../ui/search-field";

export default function SearchFieldExample() {
  const [value, setValue] = useState("");
  return (
    <SearchField
      label="Search clients"
      value={value}
      onValueChange={setValue}
    />
  );
}
