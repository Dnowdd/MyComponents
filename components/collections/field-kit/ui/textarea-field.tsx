"use client";

import {
  type CSSProperties,
  type TextareaHTMLAttributes,
  useLayoutEffect,
  useRef,
} from "react";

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
  style,
  "aria-describedby": describedByProp,
  ...props
}: TextareaFieldProps) => {
  const validation = useFieldValidation(
    runRules(value, rules, required),
    errorProp,
    !!rules || !!required,
    shakeKey,
  );
  const error = validation.error;
  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    hint,
    error,
    describedByProp,
  );
  const bounds: CSSProperties = {
    minHeight: `calc(${minRows}lh + var(--pad-y))`,
    maxHeight: `calc(${maxRows}lh + var(--pad-y))`,
  };
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const node = textareaRef.current;
    if (!node || CSS.supports("field-sizing", "content")) return;
    node.style.height = "auto";
    node.style.height = `${node.scrollHeight}px`;
  }, [value, minRows, maxRows]);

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
        ref={textareaRef}
        id={id}
        rows={minRows}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(
          CONTROL,
          "block field-sizing-content resize-none [--pad-y:calc(var(--spacing)*7.5)]",
        )}
        style={{ ...bounds, ...style }}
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
