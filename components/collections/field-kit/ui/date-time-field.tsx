"use client";

import { useId, useState } from "react";

import { parseIsoDate } from "./calendar";
import { DateField } from "./date-field";
import { PATTERNS } from "./field";
import { TextField } from "./text-field";

export type LocalDateTime = string;

interface DateTimeFieldsProps {
  legend: string;
  value: LocalDateTime;
  onChange: (value: LocalDateTime) => void;
  id?: string;
  min?: LocalDateTime;
  max?: LocalDateTime;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
}

interface Parts {
  date: string;
  time: string;
}

interface Draft {
  parts: Parts;
  emitted: LocalDateTime;
}

const splitValue = (value: LocalDateTime): Parts => {
  const [date = "", time = ""] = value.split("T");
  return { date, time: time.slice(0, 5) };
};

const timeBoundError = (
  { date, time }: Parts,
  min: Parts,
  max: Parts,
): string | null => {
  if (!date) return null;
  if (date === max.date && max.time && time > max.time)
    return `Pick a time up to ${max.time}.`;
  if (date === min.date && min.time && time < min.time)
    return `Pick a time from ${min.time}.`;
  return null;
};

const isComplete = (parts: Parts, min: Parts, max: Parts): boolean =>
  !!parseIsoDate(parts.date) &&
  PATTERNS.time.test(parts.time) &&
  (!min.date || parts.date >= min.date) &&
  (!max.date || parts.date <= max.date) &&
  timeBoundError(parts, min, max) === null;

const DateTimeFields = ({
  legend,
  value,
  onChange,
  id: explicitId,
  min,
  max,
  hint,
  required = false,
  disabled = false,
}: DateTimeFieldsProps) => {
  const generatedId = useId();
  const id = explicitId ?? generatedId;
  const [draft, setDraft] = useState<Draft | null>(null);
  const parts =
    draft && draft.emitted === value ? draft.parts : splitValue(value);
  const minParts = splitValue(min ?? "");
  const maxParts = splitValue(max ?? "");

  const update = (patch: Partial<Parts>) => {
    const next = { ...parts, ...patch };
    const emitted = isComplete(next, minParts, maxParts)
      ? `${next.date}T${next.time}`
      : "";
    setDraft({ parts: next, emitted });
    if (emitted !== value) onChange(emitted);
  };

  const onMinDate = !!parts.date && parts.date === minParts.date;
  const onMaxDate = !!parts.date && parts.date === maxParts.date;
  const fromTime = onMinDate ? minParts.time : "";
  const untilTime = onMaxDate ? maxParts.time : "";
  const timeHint =
    fromTime && untilTime
      ? `Between ${fromTime} and ${untilTime} on this date`
      : untilTime
        ? `Until ${untilTime} on this date`
        : fromTime
          ? `From ${fromTime} on this date`
          : undefined;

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
          min={minParts.date || undefined}
          max={maxParts.date || undefined}
          disabled={disabled}
          required={required}
        />
        <TextField
          id={`${id}-time`}
          label="Time"
          preset="time"
          rules={(time) =>
            timeBoundError({ ...parts, time }, minParts, maxParts)
          }
          value={parts.time}
          onValueChange={(time) => update({ time })}
          disabled={disabled}
          required={required}
          hint={timeHint}
        />
      </div>
      {hint && <p className="text-caption text-muted">{hint}</p>}
    </fieldset>
  );
};

export { DateTimeFields };
