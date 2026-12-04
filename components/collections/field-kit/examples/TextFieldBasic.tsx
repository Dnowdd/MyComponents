"use client";

import { useState } from "react";
import { UserIcon } from "lucide-react";

import { TextField } from "../ui/text-field";

export default function TextFieldBasic() {
  const [value, setValue] = useState("");
  return (
    <TextField
      label="Full name"
      leadingIcon={<UserIcon size={16} />}
      clearable
      required
      autoComplete="name"
      value={value}
      onValueChange={setValue}
    />
  );
}
