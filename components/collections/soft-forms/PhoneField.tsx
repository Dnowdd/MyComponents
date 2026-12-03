"use client";

import { useId, useState } from "react";
import "./SoftField.css";

function format(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export default function PhoneField() {
  const id = useId();
  const [value, setValue] = useState("");
  const digits = value.replace(/\D/g, "").length;
  const state = digits === 0 ? "empty" : digits >= 10 ? "valid" : "invalid";
  return (
    <div className="soft-field" data-state={state}>
      <label htmlFor={id}>Phone</label>
      <div className="soft-field-box">
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="(11) 98765-4321"
          value={value}
          aria-describedby={id + "-hint"}
          onChange={(e) => setValue(format(e.target.value))}
        />
        <span className="soft-field-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            {state === "valid" ? (
              <path d="m5 12 5 5 9-10" />
            ) : (
              <path d="M7 3h10v18H7zM11 18h2" />
            )}
          </svg>
        </span>
      </div>
      <small id={id + "-hint"} aria-live="polite">
        {state === "valid"
          ? digits === 11
            ? "Mobile number"
            : "Landline number"
          : state === "invalid"
            ? "Keep typing…"
            : "Area code first"}
      </small>
    </div>
  );
}
