"use client";

import { type FocusEvent, type KeyboardEvent, useRef, useState } from "react";
import { CalendarDaysIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn, scaleIn, useDismiss } from "../lib/kit";
import {
  Calendar,
  displayToIso,
  isoToDisplay,
  maskDateInput,
  useToday,
} from "./calendar";
import {
  CONTROL,
  FieldShell,
  ICON_BUTTON,
  REQUIRED_MESSAGE,
  type FieldBaseProps,
  useFieldIds,
  useFieldValidation,
} from "./field";

interface DateFieldProps extends FieldBaseProps {
  id?: string;
  value: string;
  onValueChange: (iso: string) => void;
  min?: string;
  max?: string;
  validate?: (iso: string) => string | null;
}

const FOOTER_BUTTON =
  "h-8 cursor-pointer rounded-md px-2.5 text-sm font-medium transition-[background-color,color] duration-fast outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

const rangeError = (iso: string, min?: string, max?: string): string | null => {
  if (min && iso < min) return `Pick a date on or after ${isoToDisplay(min)}.`;
  if (max && iso > max) return `Pick a date on or before ${isoToDisplay(max)}.`;
  return null;
};

const DateField = ({
  id: explicitId,
  value,
  onValueChange,
  min,
  max,
  validate,
  label,
  hint,
  error,
  disabled,
  readOnly,
  required,
  className,
  ...shellProps
}: DateFieldProps) => {
  const [typed, setTyped] = useState<{ text: string; value: string } | null>(
    null,
  );
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editable = !disabled && !readOnly;
  const today = useToday();
  const todayBlocked = !today || rangeError(today, min, max) !== null;

  const draft = typed && typed.value === value ? typed.text : null;
  const setDraft = (text: string | null, emitted = value) =>
    setTyped(text === null ? null : { text, value: emitted });
  const text = draft ?? isoToDisplay(value);
  const draftIncomplete =
    draft !== null && draft.length > 0 && draft.length < 10;
  const draftInvalid =
    draft !== null && draft.length === 10 && !displayToIso(draft);
  const localError = draftInvalid
    ? "Invalid date. Use dd/mm/yyyy."
    : value
      ? rangeError(value, min, max)
      : null;
  const validation = useFieldValidation(
    !value && required
      ? REQUIRED_MESSAGE
      : value
        ? (validate?.(value) ?? null)
        : null,
    error ?? localError,
    !!required || !!validate,
    shellProps.shakeKey,
  );
  const shownError = validation.error;
  const shownHint =
    hint ?? (draftIncomplete ? "Keep typing: dd/mm/yyyy" : undefined);

  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    shownHint,
    shownError,
  );

  const close = (focusInput: boolean) => {
    setOpen(false);
    if (focusInput) inputRef.current?.focus();
  };

  useDismiss(rootRef, open, () => setOpen(false));

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !rootRef.current?.contains(next))
      setOpen(false);
  };

  const handleType = (raw: string) => {
    const masked = maskDateInput(raw);
    const iso = displayToIso(masked) ?? "";
    setDraft(masked, iso);
    if (iso !== value) onValueChange(iso);
  };

  const handleBlur = () => {
    if (draft !== null && !draftIncomplete && !draftInvalid) setDraft(null);
  };

  const pick = (iso: string) => {
    setDraft(null);
    onValueChange(iso);
    close(true);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && event.altKey && editable) {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  };

  return (
    <div ref={rootRef} onBlur={handleRootBlur} className={className}>
      <FieldShell
        {...shellProps}
        id={id}
        hintId={hintId}
        errorId={errorId}
        label={label}
        hint={shownHint}
        error={shownError}
        onLeave={validation.touch}
        valid={shellProps.valid ?? validation.valid}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        filled={text.length > 0}
        trailing={
          <button
            type="button"
            className={cn(ICON_BUTTON, open && "bg-surface-hover text-brand")}
            onClick={() => (open ? close(true) : setOpen(true))}
            disabled={!editable}
            aria-label={open ? "Close calendar" : "Open calendar"}
            aria-expanded={open}
            aria-haspopup="dialog"
          >
            <CalendarDaysIcon size={18} aria-hidden="true" />
          </button>
        }
        popover={
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-label={`Choose ${label}`}
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;
                  event.stopPropagation();
                  close(true);
                }}
                className="absolute inset-x-0 top-full z-30 mt-1.5 origin-top rounded-xl border border-line bg-surface p-3 shadow-lg sm:left-auto sm:origin-top-right"
              >
                <Calendar
                  value={value}
                  onSelect={pick}
                  min={min}
                  max={max}
                  autoFocus
                />
                <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
                  <button
                    type="button"
                    className={cn(
                      FOOTER_BUTTON,
                      "text-muted hover:bg-surface-hover hover:text-strong",
                    )}
                    onClick={() => {
                      setDraft(null);
                      onValueChange("");
                      close(true);
                    }}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className={cn(
                      FOOTER_BUTTON,
                      "text-brand hover:bg-brand-soft",
                    )}
                    disabled={todayBlocked}
                    onClick={() => today && pick(today)}
                  >
                    Today
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        }
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/yyyy"
          value={text}
          onChange={(event) => handleType(event.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKey}
          className={cn(CONTROL, "tabular-nums")}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy}
        />
      </FieldShell>
    </div>
  );
};

export { DateField };
