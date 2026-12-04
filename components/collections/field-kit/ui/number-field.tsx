"use client";

import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  useState,
} from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { ICON_BUTTON } from "./field";
import { TextField, type TextFieldProps } from "./text-field";

interface NumberFieldProps extends Omit<
  TextFieldProps,
  | "value"
  | "onValueChange"
  | "mask"
  | "preset"
  | "type"
  | "inputMode"
  | "trailing"
> {
  value: number | null;
  onValueChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
  suffix?: ReactNode;
}

const clamp = (value: number, min?: number, max?: number): number =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

const round = (value: number, decimals: number): number =>
  Number(value.toFixed(decimals));

const display = (value: number | null): string =>
  value === null ? "" : String(value).replace(".", ",");

export const sanitizeNumber = (text: string, decimals: number): string => {
  const negative = text.trim().startsWith("-") ? "-" : "";
  const cleaned = text.replace(/[^\d,.]/g, "");
  const commas = cleaned.split(",").length - 1;
  const dots = cleaned.split(".").length - 1;
  const separator =
    commas > 0 && dots > 0
      ? Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."))
      : commas > 0
        ? cleaned.lastIndexOf(",")
        : dots === 1
          ? cleaned.indexOf(".")
          : -1;
  const whole = (
    separator >= 0 ? cleaned.slice(0, separator) : cleaned
  ).replace(/\D/g, "");
  if (decimals === 0 || separator < 0) return negative + whole;
  const fraction = cleaned
    .slice(separator + 1)
    .replace(/\D/g, "")
    .slice(0, decimals);
  return `${negative}${whole},${fraction}`;
};

const parse = (text: string): number | null => {
  const parsed = Number(text.replace(",", "."));
  return /\d/.test(text) && Number.isFinite(parsed) ? parsed : null;
};

const NumberField = ({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  decimals = 0,
  label,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ...props
}: NumberFieldProps) => {
  const editable = !disabled && !readOnly;
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (next: number | null) => {
    setDraft(null);
    const settled =
      next === null ? null : round(clamp(next, min, max), decimals);
    if (settled !== value) onValueChange(settled);
  };

  const bump = (direction: 1 | -1) => {
    const base = draft === null ? value : parse(draft);
    commit((base ?? 0) + direction * step);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (!editable || event.defaultPrevented) return;
    if (event.key === "Enter" && draft !== null) commit(parse(draft));
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    bump(event.key === "ArrowUp" ? 1 : -1);
  };

  return (
    <TextField
      {...props}
      label={label}
      disabled={disabled}
      readOnly={readOnly}
      inputMode={decimals > 0 ? "decimal" : "numeric"}
      role="spinbutton"
      aria-valuenow={value ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      value={draft ?? display(value)}
      onValueChange={(next) => {
        const clean = sanitizeNumber(next, decimals);
        setDraft(clean);
        onValueChange(parse(clean));
      }}
      onBlur={(event) => {
        if (draft !== null) commit(parse(draft));
        onBlur?.(event);
      }}
      onKeyDown={handleKey}
      inputClassName="tabular-nums"
      trailing={
        editable && (
          <>
            <button
              type="button"
              tabIndex={-1}
              className={ICON_BUTTON}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => bump(-1)}
              disabled={min !== undefined && (value ?? 0) <= min}
              aria-label={`Decrease ${label}`}
            >
              <MinusIcon size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              className={ICON_BUTTON}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => bump(1)}
              disabled={max !== undefined && (value ?? 0) >= max}
              aria-label={`Increase ${label}`}
            >
              <PlusIcon size={16} aria-hidden="true" />
            </button>
          </>
        )
      }
    />
  );
};

const DECIMAL_SIZE = 2;

const MAX_DIGITS = 15;

export const centsToAmount = (digits: string): string => {
  const significant = digits
    .replace(/\D/g, "")
    .replace(/^0+/, "")
    .slice(0, MAX_DIGITS);
  if (!significant) return "";
  const cents = significant.padStart(DECIMAL_SIZE + 1, "0");
  const split = cents.length - DECIMAL_SIZE;
  return `${cents.slice(0, split)}.${cents.slice(split)}`;
};

export const parsePastedAmount = (text: string): string | null => {
  const cleaned = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(cleaned)) return null;
  const separator = Math.max(
    cleaned.lastIndexOf(","),
    cleaned.lastIndexOf("."),
  );
  const decimals = separator >= 0 ? cleaned.length - separator - 1 : 0;
  const hasDecimals = decimals > 0 && decimals <= DECIMAL_SIZE;
  const whole = (hasDecimals ? cleaned.slice(0, separator) : cleaned).replace(
    /[.,]/g,
    "",
  );
  const fraction = hasDecimals ? cleaned.slice(separator + 1) : "";
  const amount = Number(`${whole || "0"}.${fraction || "0"}`);
  return Number.isFinite(amount) ? amount.toFixed(DECIMAL_SIZE) : null;
};

interface MoneyFieldProps extends Omit<
  TextFieldProps,
  | "value"
  | "onValueChange"
  | "mask"
  | "preset"
  | "prefix"
  | "type"
  | "inputMode"
> {
  value: string;
  onValueChange: (amount: string) => void;
}

const formatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatAmount = (amount: string): string => {
  const number = Number(amount);
  return amount && Number.isFinite(number) ? formatter.format(number) : "";
};

const MoneyField = ({
  value,
  onValueChange,
  onPaste,
  ...props
}: MoneyFieldProps) => {
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const amount = parsePastedAmount(event.clipboardData.getData("text"));
    if (amount === null) return;
    event.preventDefault();
    onValueChange(amount);
  };

  return (
    <TextField
      {...props}
      prefix="R$"
      inputMode="decimal"
      value={formatAmount(value)}
      onValueChange={(next) => onValueChange(centsToAmount(next))}
      onPaste={handlePaste}
      inputClassName="tabular-nums"
    />
  );
};

export { NumberField, MoneyField };
