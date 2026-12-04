"use client";

import type { TextareaHTMLAttributes } from "react";

import { cn } from "../lib/kit";
import {
  CONTROL,
  FieldShell,
  runRules,
  type FieldBaseProps,
  type FieldRules,
  useFieldIds,
  useFieldValidation,
} from "./field";

interface TextareaFieldProps
  extends
    Omit<
      TextareaHTMLAttributes<HTMLTextAreaElement>,
      "value" | "onChange" | "className" | "disabled" | "readOnly" | "required"
    >,
    FieldBaseProps {
  rules?: FieldRules;
  value: string;
  onValueChange: (value: string) => void;
  minRows?: number;
  maxRows?: number;
  showCounter?: boolean;
}

const TextareaField = ({
  label,
  hint,
  error: errorProp,
  valid,
  tooltip,
  required,
  rules,
  disabled,
  readOnly,
  shakeKey,
  className,
  value,
  onValueChange,
  minRows = 3,
  maxRows = 8,
  showCounter = false,
  maxLength,
  id: explicitId,
  ...props
}: TextareaFieldProps) => {
  const validation = useFieldValidation(
    runRules(value, rules, required),
    errorProp,
    !!rules || !!required,
  );
  const error = validation.error;
  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    hint,
    error,
  );
  const rows = Math.max(minRows, Math.min(maxRows, value.split("\n").length));

  return (
    <FieldShell
      id={id}
      hintId={hintId}
      errorId={errorId}
      label={label}
      hint={hint}
      error={error}
      onLeave={validation.touch}
      valid={valid ?? validation.valid}
      tooltip={tooltip}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      shakeKey={shakeKey}
      className={className}
      filled={value.length > 0}
      multiline
      counter={
        showCounter && maxLength ? `${value.length}/${maxLength}` : undefined
      }
    >
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(CONTROL, "block resize-none")}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
    </FieldShell>
  );
};

export { TextareaField };
