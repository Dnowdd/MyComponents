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
  "value" | "onValueChange" | "mask" | "type" | "inputMode" | "trailing"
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
  const [whole = "", ...rest] = text
    .replace(/[^\d,.]/g, "")
    .replace(".", ",")
    .split(",");
  const digits = whole.replace(/\D/g, "");
  if (decimals === 0 || rest.length === 0) return negative + digits;
  return `${negative}${digits},${rest.join("").replace(/\D/g, "").slice(0, decimals)}`;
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
  ...props
}: NumberFieldProps) => {
  const editable = !disabled && !readOnly;
  const [draft, setDraft] = useState<string | null>(null);

  const bump = (direction: 1 | -1) => {
    setDraft(null);
    onValueChange(
      round(clamp((value ?? 0) + direction * step, min, max), decimals),
    );
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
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
        setDraft(decimals > 0 ? clean : null);
        const parsed = Number(clean.replace(",", "."));
        onValueChange(
          clean && clean !== "-" && Number.isFinite(parsed)
            ? round(clamp(parsed, min, max), decimals)
            : null,
        );
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={handleKey}
      inputClassName="tabular-nums"
      trailing={
        editable && (
          <>
            <button
              type="button"
              tabIndex={-1}
              className={ICON_BUTTON}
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

export const centsToAmount = (digits: string): string => {
  const cents = digits.replace(/\D/g, "").padStart(DECIMAL_SIZE + 1, "0");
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
  "value" | "onValueChange" | "mask" | "prefix" | "type" | "inputMode"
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

const MoneyField = ({ value, onValueChange, ...props }: MoneyFieldProps) => {
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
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
      onValueChange={(next) =>
        onValueChange(next.replace(/\D/g, "") ? centsToAmount(next) : "")
      }
      onPaste={handlePaste}
      inputClassName="tabular-nums"
    />
  );
};

export { NumberField, MoneyField };
