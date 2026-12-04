"use client";

import { useId } from "react";
import { CheckIcon } from "lucide-react";
import { motion } from "motion/react";

import { SPRING, cn } from "../lib/kit";
import { TextField, type TextFieldProps } from "./text-field";

export interface PasswordRule {
  label: string;
  test: (value: string) => boolean;
}

export const PASSWORD_RULES: PasswordRule[] = [
  { label: "8 or more characters", test: (value) => value.length >= 8 },
  { label: "An uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "A lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "A number", test: (value) => /\d/.test(value) },
];

export type PasswordStrength = "empty" | "weak" | "medium" | "strong";

export const passwordStrength = (value: string): PasswordStrength => {
  if (!value) return "empty";
  const passed = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  if (passed === PASSWORD_RULES.length) return "strong";
  return passed >= 2 ? "medium" : "weak";
};

export const passwordError = (value: string): string | null =>
  PASSWORD_RULES.every((rule) => rule.test(value))
    ? null
    : "The password does not meet the requirements.";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "preset"> & {
  showRules?: boolean;
};

const STRENGTH: Record<
  PasswordStrength,
  { label: string; bars: number; tone: string }
> = {
  empty: { label: "", bars: 0, tone: "bg-line-strong" },
  weak: { label: "Weak", bars: 1, tone: "bg-danger" },
  medium: { label: "Fair", bars: 2, tone: "bg-warning" },
  strong: { label: "Strong", bars: 3, tone: "bg-success" },
};

const PasswordRules = ({ value, id }: { value: string; id: string }) => {
  const strength = STRENGTH[passwordStrength(value)];

  return (
    <div className="grid gap-2 pt-0.5">
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-3 gap-1" aria-hidden="true">
          {[1, 2, 3].map((bar) => (
            <span
              key={bar}
              className="h-1 overflow-hidden rounded-full bg-surface-hover"
            >
              <span
                className={cn(
                  "block h-full w-full origin-left rounded-full transition-transform duration-slow ease-out-expo motion-reduce:transition-none",
                  strength.tone,
                  bar <= strength.bars ? "scale-x-100" : "scale-x-0",
                )}
              />
            </span>
          ))}
        </div>
        <span
          className="w-10 text-right font-medium text-muted"
          aria-live="polite"
        >
          {strength.label}
        </span>
      </div>
      <ul id={id} className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const passed = rule.test(value);
          return (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 transition-colors duration-fast",
                passed ? "text-success-strong" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "relative flex size-3.5 items-center justify-center rounded-full transition-colors duration-fast",
                  passed ? "bg-success" : "bg-line-strong",
                )}
                aria-hidden="true"
              >
                <motion.span
                  initial={false}
                  animate={{ scale: passed ? 1 : 0, opacity: passed ? 1 : 0 }}
                  transition={SPRING.bouncy}
                  className="inline-flex text-white"
                >
                  <CheckIcon size={10} strokeWidth={3} />
                </motion.span>
              </span>
              {rule.label}
              <span className="sr-only">{passed ? "(met)" : "(pending)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const PasswordField = ({
  showRules = false,
  className,
  "aria-describedby": describedBy,
  ...props
}: PasswordFieldProps) => {
  const rulesId = useId();

  return (
    <div className={cn("grid content-start gap-2", className)}>
      <TextField
        {...props}
        type="password"
        aria-describedby={
          showRules
            ? [describedBy, rulesId].filter(Boolean).join(" ")
            : describedBy
        }
      />
      {showRules && (
        <div className="text-caption">
          <PasswordRules value={props.value} id={rulesId} />
        </div>
      )}
    </div>
  );
};

export { PasswordField };
