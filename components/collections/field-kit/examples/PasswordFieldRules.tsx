"use client";

import { useState } from "react";

import { PasswordField, passwordError } from "../ui/password-field";

export default function PasswordFieldRules() {
  const [value, setValue] = useState("");
  return (
    <PasswordField
      label="New password"
      autoComplete="new-password"
      showRules
      rules={passwordError}
      value={value}
      onValueChange={setValue}
    />
  );
}
