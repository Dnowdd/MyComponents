"use client";

import { useState } from "react";

import { DateField } from "./date-field";
import { TextField, maskTime } from "./text-field";

interface DateTimeFieldsProps {
  legend: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
  max?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
}

interface Parts {
  date: string;
  time: string;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const splitValue = (value: string): Parts => {
  const [date = "", time = ""] = value.split("T");
  return { date, time };
};

const validateTime = (time: string): string | null =>
  TIME_PATTERN.test(time) ? null : "Invalid time. Use hh:mm.";

const DateTimeFields = ({
  legend,
  value,
  onChange,
  id = "datetime",
  max,
  hint,
  required = false,
  disabled = false,
}: DateTimeFieldsProps) => {
  const [draft, setDraft] = useState<Parts>({ date: "", time: "" });
  const parts = value ? splitValue(value) : draft;
  const [maxDate = "", maxTime = ""] = max ? max.split("T") : [];

  const update = (patch: Partial<Parts>) => {
    const next = { ...parts, ...patch };
    setDraft(next);
    onChange(next.date || next.time ? `${next.date}T${next.time}` : "");
  };

  return (
    <fieldset className="m-0 grid gap-1.5 border-0 p-0" disabled={disabled}>
      <legend className="mb-1.5 text-xs leading-[normal] font-medium text-body">
        {legend}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          id={`${id}-date`}
          label="Date"
          value={parts.date}
          onValueChange={(date) => update({ date })}
          max={maxDate || undefined}
          disabled={disabled}
          required={required}
        />
        <TextField
          id={`${id}-time`}
          label="Time"
          placeholder="08:00"
          inputMode="numeric"
          mask={maskTime}
          rules={validateTime}
          value={parts.time}
          onValueChange={(time) => update({ time })}
          disabled={disabled}
          required={required}
          hint={
            parts.date && parts.date === maxDate && maxTime
              ? `Until ${maxTime} today`
              : undefined
          }
        />
      </div>
      {hint && <p className="text-caption text-muted">{hint}</p>}
    </fieldset>
  );
};

export { DateTimeFields };
