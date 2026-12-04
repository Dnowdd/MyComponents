"use client";

import { useState, useSyncExternalStore } from "react";

import { cn } from "../lib/kit";
import { MONTH_NAMES } from "./calendar";
import type { FieldBaseProps } from "./field";
import { SelectField, type SelectFieldOption } from "./select-field";

interface MonthYearFieldProps extends Pick<
  FieldBaseProps,
  "error" | "hint" | "required" | "disabled" | "shakeKey" | "className"
> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  emptyLabel?: string;
}

interface YearDraft {
  year: string;
  emitted: string;
}

const YEARS_BACK = 5;
const YEARS_AHEAD = 10;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const pad = (value: number): string => String(value).padStart(2, "0");

const yearRange = (current: number, selected: number | null): number[] => {
  const first = Math.min(current - YEARS_BACK, selected ?? current);
  const last = Math.max(current + YEARS_AHEAD, selected ?? current);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};

const subscribeNever = () => () => {};
const readYear = () => new Date().getFullYear();

const MonthYearField = ({
  label,
  value,
  onChange,
  emptyLabel = "Select month",
  className,
  ...field
}: MonthYearFieldProps) => {
  const currentYear = useSyncExternalStore(
    subscribeNever,
    readYear,
    () => null,
  );
  const [draft, setDraft] = useState<YearDraft | null>(null);
  const valid = MONTH_PATTERN.test(value);
  const [validYear, month] = valid ? value.split("-") : ["", ""];
  const year = validYear || (draft?.emitted === value ? draft.year : "");

  const emit = (nextYear: string, nextMonth: string) => {
    const next = nextYear && nextMonth ? `${nextYear}-${nextMonth}` : "";
    setDraft({ year: nextYear, emitted: next });
    if (next !== value) onChange(next);
  };

  const months: SelectFieldOption[] = [
    { value: "", label: emptyLabel },
    ...MONTH_NAMES.map((name, index) => ({
      value: pad(index + 1),
      label: name,
    })),
  ];

  const anchor = currentYear ?? (year ? Number(year) : null);
  const years: SelectFieldOption[] = (
    anchor === null ? [] : yearRange(anchor, year ? Number(year) : null)
  ).map((option) => ({ value: String(option), label: String(option) }));

  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2",
        className,
      )}
    >
      <SelectField
        {...field}
        label={label}
        options={months}
        value={month}
        emptyValue=""
        searchable
        onValueChange={(next) =>
          emit(year || (currentYear ? String(currentYear) : ""), next ?? "")
        }
      />
      <SelectField
        disabled={field.disabled}
        label="Year"
        placeholder="Year"
        options={years}
        value={year || null}
        onValueChange={(next) => emit(next ?? "", month)}
      />
    </div>
  );
};

export { MonthYearField };
