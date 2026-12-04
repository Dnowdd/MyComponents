"use client";

import {
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { createPortal } from "react-dom";

import {
  DURATION,
  EASE,
  SPRING,
  TRANSITION,
  cn,
  scaleIn,
  slideDown,
} from "../lib/kit";

export const onlyDigits = (value?: string | null): string =>
  value ? String(value).replace(/\D/g, "") : "";

export const validateEmail = (email?: string | null): boolean =>
  !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const validatePhone = (phone?: string | null): boolean => {
  const digits = onlyDigits(phone);
  return digits.length === 10 || digits.length === 11;
};

export const validateCEP = (cep?: string | null): boolean =>
  onlyDigits(cep).length === 8;

export const validateUrl = (url?: string | null): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  try {
    const { hostname } = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    return /^[^\s.]+(\.[^\s.]+)+$/.test(hostname);
  } catch {
    return false;
  }
};

export const validateCPF = (cpf?: string | null): boolean => {
  const digits = onlyDigits(cpf);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  const checkDigit = (base: string, factor: number): number => {
    let total = 0;
    for (const digit of base) total += Number(digit) * factor--;
    const remainder = (total * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return (
    checkDigit(digits.slice(0, 9), 10) === Number(digits[9]) &&
    checkDigit(digits.slice(0, 10), 11) === Number(digits[10])
  );
};

export const validateCNPJ = (cnpj?: string | null): boolean => {
  if (!cnpj) return false;
  const normalized = String(cnpj)
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "");
  if (!/^[0-9A-Z]{12}\d{2}$/.test(normalized)) return false;
  if (/^(.)\1{13}$/.test(normalized)) return false;

  const checkDigit = (base: string): number => {
    const weights =
      base.length === 12
        ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
        : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let total = 0;
    for (let i = 0; i < base.length; i++)
      total += (base.charCodeAt(i) - 48) * weights[i];
    const remainder = total % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  return (
    checkDigit(normalized.slice(0, 12)) === Number(normalized[12]) &&
    checkDigit(normalized.slice(0, 13)) === Number(normalized[13])
  );
};

export type FieldRule =
  { pattern: RegExp; message: string } | ((value: string) => string | null);

export type FieldRules = FieldRule | FieldRule[];

export const PATTERNS = {
  time: /^([01]\d|2[0-3]):[0-5]\d$/,
  onlyLetters: /^[\p{L}\s'-]+$/u,
  onlyDigits: /^\d+$/,
} as const;

const check =
  (test: (value: string) => boolean, message: string): FieldRule =>
  (value) =>
    test(value) ? null : message;

export const RULES = {
  cpf: check(validateCPF, "Invalid CPF."),
  cnpj: check(validateCNPJ, "Invalid CNPJ."),
  cep: check(validateCEP, "Invalid CEP."),
  email: check(validateEmail, "Invalid email."),
  phoneBr: check(validatePhone, "Incomplete phone number."),
  url: check(validateUrl, "Invalid address."),
  time: {
    pattern: PATTERNS.time,
    message: "Use a time between 00:00 and 23:59.",
  },
  onlyLetters: { pattern: PATTERNS.onlyLetters, message: "Use letters only." },
  onlyDigits: { pattern: PATTERNS.onlyDigits, message: "Use numbers only." },
  minLength: (min: number): FieldRule =>
    check(
      (value) => value.trim().length >= min,
      `Use at least ${min} characters.`,
    ),
  maxLength: (max: number): FieldRule =>
    check((value) => value.length <= max, `Use at most ${max} characters.`),
} as const;

export const REQUIRED_MESSAGE = "Required field.";

export const runRules = (
  value: string,
  rules: FieldRules | undefined,
  required = false,
): string | null => {
  if (!value.trim()) return required ? REQUIRED_MESSAGE : null;
  const list =
    rules === undefined ? [] : Array.isArray(rules) ? rules : [rules];
  for (const rule of list) {
    const message =
      typeof rule === "function"
        ? rule(value)
        : rule.pattern.test(value)
          ? null
          : rule.message;
    if (message) return message;
  }
  return null;
};

const SHAKE = [0, -6, 6, -4, 4, 0];

const useShake = <T extends Element>(trigger: string | null) => {
  const [scope, animate] = useAnimate<T>();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!trigger || reduce || !scope.current) return;
    animate(
      scope.current,
      { x: SHAKE },
      { duration: DURATION.slow, ease: EASE.inOut },
    );
  }, [trigger, reduce, scope, animate]);

  return scope;
};

const useFieldValidation = (
  message: string | null,
  external: string | null | undefined,
  checked: boolean,
  shakeKey = 0,
) => {
  const [touched, setTouched] = useState(false);
  const [lastShakeKey, setLastShakeKey] = useState(shakeKey);
  if (shakeKey !== lastShakeKey) {
    setLastShakeKey(shakeKey);
    if (shakeKey === 0) setTouched(false);
  }
  const revealed = touched || shakeKey > 0;
  const error = external ?? (revealed ? message : null);

  return {
    error,
    valid: checked && revealed && !message,
    touch: () => setTouched(true),
  };
};

interface FloatingLabelProps {
  htmlFor: string;
  floated: boolean;
  focused: boolean;
  invalid: boolean;
  disabled: boolean;
  children: ReactNode;
}

const FLOATED = { y: -8, scale: 0.75 };
const RESTING = { y: 0, scale: 1 };

const FloatingLabel = ({
  htmlFor,
  floated,
  focused,
  invalid,
  disabled,
  children,
}: FloatingLabelProps) => (
  <motion.label
    htmlFor={htmlFor}
    initial={false}
    animate={floated ? FLOATED : RESTING}
    transition={SPRING.snappy}
    style={{ originX: 0, originY: 0 }}
    className={cn(
      "pointer-events-none absolute top-3.75 left-3.5 max-w-[calc(100%-1.75rem)] truncate text-sm transition-colors duration-fast group-data-[leading=true]/field:left-2.5",
      invalid
        ? "text-danger-strong"
        : focused
          ? "text-brand"
          : disabled
            ? "text-subtle"
            : "text-muted",
    )}
  >
    {children}
  </motion.label>
);

interface FieldMessageProps {
  hint?: ReactNode;
  hintId?: string;
  error?: string | null;
  errorId?: string;
  counter?: string;
}

const FieldMessage = ({
  hint,
  hintId,
  error,
  errorId,
  counter,
}: FieldMessageProps) => {
  const visible = !!hint || !!error || !!counter;

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 text-caption",
        visible && "mt-1.5 min-h-4",
      )}
    >
      <div className="relative min-w-0 flex-1" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          {error ? (
            <motion.p
              key="error"
              id={errorId}
              variants={slideDown}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="flex items-start gap-1 font-medium text-danger-strong"
            >
              <CircleAlertIcon
                size={14}
                className="mt-px shrink-0"
                aria-hidden="true"
              />
              {error}
            </motion.p>
          ) : (
            hint && (
              <motion.div
                key="hint"
                id={hintId}
                variants={slideDown}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="text-muted"
              >
                {hint}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
      {counter && (
        <span className="shrink-0 text-subtle tabular-nums" aria-hidden="true">
          {counter}
        </span>
      )}
    </div>
  );
};

interface TooltipProps {
  content: string;
  children: ReactNode;
  align?: "center" | "end";
}

const noop = () => () => {};
const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

const HOVER_DELAY = 120;
const GAP = 10;
const END_OVERHANG = 8;

const placeAbove = (trigger: HTMLElement, end: boolean): CSSProperties => {
  const rect = trigger.getBoundingClientRect();
  const top = rect.top - GAP;
  return end
    ? { top, right: window.innerWidth - rect.right - END_OVERHANG }
    : { top, left: rect.left + rect.width / 2 };
};

const bubble = {
  hidden: {
    opacity: 0,
    y: 4,
    scale: 0.96,
    transition: TRANSITION.fast,
    transitionEnd: { visibility: "hidden" as const },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    visibility: "visible" as const,
    transition: TRANSITION.base,
  },
};

const Tooltip = ({ content, children, align = "center" }: TooltipProps) => {
  const id = useId();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties>({});
  const timer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLSpanElement>(null);
  const end = align === "end";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const show = (delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (trigger.current) setPlace(placeAbove(trigger.current, end));
      setOpen(true);
    }, delay);
  };

  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  return (
    <span
      ref={trigger}
      className="relative outline-none focus-visible:shadow-focus inline-flex cursor-help items-center rounded-full"
      tabIndex={0}
      aria-describedby={id}
      onPointerEnter={() => show(HOVER_DELAY)}
      onPointerLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          hide();
        }
      }}
    >
      {children}
      {mounted &&
        createPortal(
          <motion.span
            role="tooltip"
            id={id}
            data-state={open ? "open" : "closed"}
            initial={false}
            animate={open ? "visible" : "hidden"}
            variants={bubble}
            style={{ ...place, originY: 1, originX: end ? 1 : 0.5 }}
            className={cn(
              "pointer-events-none invisible fixed z-1200 -translate-y-full w-max max-w-64 rounded-lg bg-tooltip px-3 py-2 text-left text-caption font-normal whitespace-normal text-tooltip-ink shadow-lg shadow-black/20 ring ring-white/8",
              !end && "-translate-x-1/2",
            )}
          >
            {content}
            <span
              className={cn(
                "absolute -bottom-1 size-2 rotate-45 rounded-xs bg-tooltip",
                end ? "right-3.5" : "left-1/2 -translate-x-1/2",
              )}
              aria-hidden="true"
            />
          </motion.span>,
          document.body,
        )}
    </span>
  );
};

export interface FieldBaseProps {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  valid?: boolean;
  tooltip?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  shakeKey?: number;
  className?: string;
}

interface FieldShellProps extends FieldBaseProps {
  id: string;
  hintId: string;
  errorId: string;
  filled: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  counter?: string;
  multiline?: boolean;
  popover?: ReactNode;
  onLeave?: () => void;
  children: ReactNode;
}

export const CONTROL =
  "w-full min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-strong outline-none placeholder:text-subtle disabled:cursor-not-allowed disabled:text-muted group-data-[mode=floating]/field:pt-5.5 group-data-[mode=floating]/field:pb-2 group-data-[mode=floating]/field:placeholder:opacity-0 group-data-[mode=floating]/field:focus:placeholder:opacity-100";

export const ICON_BUTTON =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-[background-color,color,transform] duration-fast outline-none hover:bg-surface-hover hover:text-strong focus-visible:shadow-focus active:scale-90 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none";

export const ADDON =
  "flex shrink-0 items-center bg-surface-muted px-3 text-sm font-medium text-muted";

export const useFieldIds = (
  explicitId: string | undefined,
  hint: ReactNode,
  error: string | null | undefined,
  extraDescribedBy?: string,
) => {
  const generated = useId();
  const id = explicitId ?? generated;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [error ? errorId : hint ? hintId : null, extraDescribedBy]
      .filter(Boolean)
      .join(" ") || undefined;
  return { id, hintId, errorId, describedBy };
};

const frameTone = (
  error: boolean,
  valid: boolean,
  disabled: boolean,
  readOnly: boolean,
): string => {
  if (disabled) return "border-line bg-surface-hover shadow-none";
  if (error) return "border-danger bg-surface focus-within:shadow-focus-danger";
  if (valid)
    return "border-success bg-surface focus-within:shadow-focus-success";
  if (readOnly)
    return "border-line bg-surface-muted shadow-none focus-within:border-line-strong";
  return "border-line-strong bg-surface hover:border-line-hover focus-within:border-brand focus-within:shadow-focus";
};

const RequiredStar = () => (
  <span className="text-danger" aria-hidden="true">
    {" "}
    *
  </span>
);

const FieldShell = ({
  id,
  hintId,
  errorId,
  label,
  hint,
  error,
  valid = false,
  tooltip,
  required = false,
  disabled = false,
  readOnly = false,
  shakeKey = 0,
  className,
  filled,
  leading,
  trailing,
  prefix,
  suffix,
  counter,
  multiline = false,
  popover,
  onLeave,
  children,
}: FieldShellProps) => {
  const [focused, setFocused] = useState(false);
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setFocused(false);
    onLeave?.();
  };
  const shakeRef = useShake<HTMLDivElement>(
    error ? `${error}|${shakeKey}` : null,
  );
  const tip = tooltip && (
    <Tooltip content={tooltip} align="end">
      <InfoIcon size={14} className="text-subtle" aria-hidden="true" />
      <span className="sr-only">More about {label}</span>
    </Tooltip>
  );

  return (
    <div
      className={cn("group/field grid content-start", className)}
      data-mode="floating"
      data-filled={filled}
      data-invalid={!!error}
      data-disabled={disabled}
      data-leading={!!leading}
    >
      <motion.div
        ref={shakeRef}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        className={cn(
          "relative flex w-full rounded-md border shadow-xs focus-within:z-20 transition-[border-color,box-shadow,background-color] duration-fast motion-reduce:transition-none",
          multiline ? "items-start" : "items-stretch",
          !multiline && "min-h-13",
          frameTone(!!error, valid, disabled, readOnly),
        )}
      >
        {prefix && (
          <span
            className={cn(ADDON, "rounded-l-[inherit] border-r border-line")}
          >
            {prefix}
          </span>
        )}
        {leading && (
          <span
            className={cn(
              "flex shrink-0 items-center pl-3.5 text-subtle transition-colors duration-fast group-focus-within/field:text-brand",
              multiline && "pt-3",
            )}
            aria-hidden="true"
          >
            {leading}
          </span>
        )}
        <div className="relative flex min-w-0 flex-1">
          <FloatingLabel
            htmlFor={id}
            floated={filled || focused}
            focused={focused}
            invalid={!!error}
            disabled={disabled}
          >
            {label}
            {required && <RequiredStar />}
          </FloatingLabel>
          {children}
        </div>
        <div
          className={cn(
            "flex shrink-0 items-center gap-0.5 pr-1.5 empty:hidden",
            multiline && "pt-1.5",
          )}
        >
          <AnimatePresence initial={false}>
            {error ? (
              <motion.span
                key="error"
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="flex size-8 items-center justify-center text-danger"
                aria-hidden="true"
              >
                <CircleAlertIcon size={18} />
              </motion.span>
            ) : (
              valid && (
                <motion.span
                  key="valid"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1, transition: SPRING.bouncy }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="flex size-8 items-center justify-center text-success"
                  aria-hidden="true"
                >
                  <CircleCheckIcon size={18} />
                </motion.span>
              )
            )}
          </AnimatePresence>
          {trailing}
          {tip && (
            <span className="flex size-8 items-center justify-center">
              {tip}
            </span>
          )}
        </div>
        {suffix && (
          <span
            className={cn(ADDON, "rounded-r-[inherit] border-l border-line")}
          >
            {suffix}
          </span>
        )}
        {popover}
      </motion.div>

      <FieldMessage
        hint={hint}
        hintId={hintId}
        error={error}
        errorId={errorId}
        counter={counter}
      />
    </div>
  );
};

export {
  useShake,
  useFieldValidation,
  FloatingLabel,
  FieldMessage,
  Tooltip,
  FieldShell,
};
