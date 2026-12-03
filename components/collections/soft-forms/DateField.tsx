"use client";

import { useId, useState } from "react";
import "./SoftField.css";

function format(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function parse(value: string) {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

export default function DateField() {
  const id = useId();
  const [value, setValue] = useState("");
  const date = parse(value);
  const state =
    value.length === 0
      ? "empty"
      : value.length < 10
        ? "typing"
        : date
          ? "valid"
          : "invalid";
  return (
    <div className="soft-field" data-state={state}>
      <label htmlFor={id}>Date</label>
      <div className="soft-field-box">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="DD/MM/YYYY"
          value={value}
          aria-invalid={state === "invalid"}
          aria-describedby={id + "-hint"}
          onChange={(e) => setValue(format(e.target.value))}
        />
        <span className="soft-field-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            {state === "valid" ? (
              <path d="m5 12 5 5 9-10" />
            ) : (
              <path d="M4 6h16v14H4zM4 10h16M9 3v5M15 3v5" />
            )}
          </svg>
        </span>
      </div>
      <small id={id + "-hint"} aria-live="polite">
        {date
          ? date.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })
          : state === "invalid"
            ? "That day doesn't exist"
            : "Day, month, year"}
      </small>
    </div>
  );
}
