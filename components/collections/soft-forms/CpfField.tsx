"use client";

import { useId, useState } from "react";
import "./SoftField.css";

function format(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

function isValid(cpf: string) {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const check = (size: number) => {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(d[i]) * (size + 1 - i);
    return ((sum * 10) % 11) % 10;
  };
  return check(9) === Number(d[9]) && check(10) === Number(d[10]);
}

export default function CpfField() {
  const id = useId();
  const [value, setValue] = useState("");
  const digits = value.replace(/\D/g, "").length;
  const state =
    digits === 0
      ? "empty"
      : digits < 11
        ? "typing"
        : isValid(value)
          ? "valid"
          : "invalid";
  return (
    <div className="soft-field" data-state={state}>
      <label htmlFor={id}>CPF</label>
      <div className="soft-field-box">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          value={value}
          aria-invalid={state === "invalid"}
          aria-describedby={id + "-hint"}
          onChange={(e) => setValue(format(e.target.value))}
        />
        <span className="soft-field-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            {state === "valid" ? (
              <path d="m5 12 5 5 9-10" />
            ) : state === "invalid" ? (
              <path d="m7 7 10 10M17 7 7 17" />
            ) : (
              <path d="M4 6h16v12H4zM8 10h4M8 14h8" />
            )}
          </svg>
        </span>
      </div>
      <small id={id + "-hint"} aria-live="polite">
        {state === "valid"
          ? "Valid CPF"
          : state === "invalid"
            ? "Check digits don't match"
            : `${11 - digits} digits to go`}
      </small>
    </div>
  );
}
