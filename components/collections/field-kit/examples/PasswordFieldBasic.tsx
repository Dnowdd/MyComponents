"use client";

import { useState } from "react";

import { PasswordField } from "../ui/password-field";

export default function PasswordFieldBasic() {
  const [value, setValue] = useState("");
  return (
    <PasswordField
      label="Password"
      autoComplete="current-password"
      value={value}
      onValueChange={setValue}
    />
  );
}
