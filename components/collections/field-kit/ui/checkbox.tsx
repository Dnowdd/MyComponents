"use client";

import { type ReactNode, useId } from "react";
import { CheckIcon } from "lucide-react";
import { motion } from "motion/react";

import { SPRING, cn } from "../lib/kit";

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  name?: string;
  className?: string;
}

const Checkbox = ({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  invalid = false,
  name,
  className,
}: CheckboxProps) => {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cn(
        "group/check flex items-start gap-3",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        className,
      )}
    >
      <span className="relative mt-0.5 flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          onChange={(event) => onCheckedChange(event.target.checked)}
        />
        <span
          className={cn(
            "flex size-4.5 items-center justify-center rounded-xs border shadow-xs transition-[background-color,border-color,transform] duration-fast group-active/check:scale-90 peer-focus-visible:shadow-focus motion-reduce:transition-none",
            checked
              ? "border-brand bg-brand text-on-brand"
              : invalid
                ? "border-danger bg-surface"
                : "border-line-strong bg-surface group-hover/check:border-line-hover",
          )}
          aria-hidden="true"
        >
          <motion.span
            initial={false}
            animate={{ scale: checked ? 1 : 0.4, opacity: checked ? 1 : 0 }}
            transition={SPRING.bouncy}
            className="inline-flex"
          >
            <CheckIcon size={12} strokeWidth={3.5} />
          </motion.span>
        </span>
      </span>
      <span className="grid gap-0.5">
        <span className="text-sm font-medium text-strong">{label}</span>
        {description && (
          <span id={`${id}-description`} className="text-caption text-muted">
            {description}
          </span>
        )}
      </span>
    </label>
  );
};

export { Checkbox };
