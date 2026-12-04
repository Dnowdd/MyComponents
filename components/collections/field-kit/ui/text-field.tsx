"use client";

import {
  type HTMLInputTypeAttribute,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  useRef,
  useState,
} from "react";
import { EyeIcon, EyeOffIcon, LoaderCircleIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn, scaleIn } from "../lib/kit";
import {
  CONTROL,
  FieldShell,
  ICON_BUTTON,
  RULES,
  runRules,
  type FieldBaseProps,
  type FieldRule,
  type FieldRules,
  useFieldIds,
  useFieldValidation,
} from "./field";

const digits = (value: string, max: number): string =>
  value.replace(/\D/g, "").slice(0, max);

const alphanumeric = (value: string, max: number): string =>
  value
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "")
    .slice(0, max);

const group = (raw: string, sizes: number[], separators: string[]): string => {
  let result = "";
  let offset = 0;
  sizes.forEach((size, index) => {
    const part = raw.slice(offset, offset + size);
    if (!part) return;
    result += (index > 0 ? separators[index - 1] : "") + part;
    offset += size;
  });
  return result;
};

export const maskCpf = (value: string): string =>
  group(digits(value, 11), [3, 3, 3, 2], [".", ".", "-"]);

export const maskCnpj = (value: string): string =>
  group(alphanumeric(value, 14), [2, 3, 3, 4, 2], [".", ".", "/", "-"]);

export const maskCep = (value: string): string =>
  group(digits(value, 8), [5, 3], ["-"]);

export const maskDigits =
  (max: number) =>
  (value: string): string =>
    digits(value, max);

export const maskInternationalPhone = (value: string): string =>
  digits(value, 14).replace(/(\d{3})(?=\d)/g, "$1 ");

export const maskTime = (value: string): string =>
  group(digits(value, 4), [2, 2], [":"]);

export const maskPhoneInput = (value: string): string => {
  const raw = digits(value, 11);
  if (raw.length <= 2) return raw;
  const area = `(${raw.slice(0, 2)}) `;
  if (raw.length <= 6) return `${area}${raw.slice(2)}`;
  if (raw.length <= 10) return `${area}${raw.slice(2, 6)}-${raw.slice(6)}`;
  return `${area}${raw[2]} ${raw.slice(3, 7)}-${raw.slice(7)}`;
};

const MASK_TOKENS: Record<string, RegExp> = {
  "9": /\d/,
  A: /[A-Za-z]/,
  "*": /[A-Za-z0-9]/,
};

export const createMask =
  (pattern: string) =>
  (value: string): string => {
    const chars = value.replace(/[^0-9A-Za-z]/g, "");
    let result = "";
    let pending = "";
    let at = 0;
    for (const token of pattern) {
      const test = MASK_TOKENS[token];
      if (!test) {
        pending += token;
        continue;
      }
      while (at < chars.length && !test.test(chars[at])) at++;
      if (at >= chars.length) break;
      result += pending + chars[at].toUpperCase();
      pending = "";
      at++;
    }
    return result;
  };

export interface FieldPreset {
  mask?: (value: string) => string;
  rules?: FieldRules;
  type?: HTMLInputTypeAttribute;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder?: string;
}

const PRESETS = {
  cpf: {
    mask: maskCpf,
    rules: RULES.cpf,
    inputMode: "numeric",
    autoComplete: "off",
    placeholder: "000.000.000-00",
  },
  cnpj: {
    mask: maskCnpj,
    rules: RULES.cnpj,
    autoComplete: "off",
    placeholder: "00.000.000/0000-00",
  },
  cep: {
    mask: maskCep,
    rules: RULES.cep,
    inputMode: "numeric",
    autoComplete: "postal-code",
    placeholder: "00000-000",
  },
  email: {
    rules: RULES.email,
    type: "email",
    inputMode: "email",
    autoComplete: "email",
    placeholder: "name@company.com",
  },
  phone: {
    mask: maskPhoneInput,
    rules: RULES.phoneBr,
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel-national",
    placeholder: "(00) 0 0000-0000",
  },
  time: {
    mask: maskTime,
    rules: RULES.time,
    inputMode: "numeric",
    autoComplete: "off",
    placeholder: "08:00",
  },
  url: {
    rules: RULES.url,
    type: "url",
    inputMode: "url",
    autoComplete: "url",
    placeholder: "company.com",
  },
} as const satisfies Record<string, FieldPreset>;

export type FieldPresetName = keyof typeof PRESETS;

export const FIELD_PRESETS: Record<FieldPresetName, FieldPreset> = PRESETS;

type NativeInput = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "value"
  | "onChange"
  | "prefix"
  | "className"
  | "disabled"
  | "readOnly"
  | "required"
  | "popover"
>;

export interface TextFieldProps extends NativeInput, FieldBaseProps {
  value: string;
  onValueChange?: (value: string) => void;
  mask?: (value: string) => string;
  preset?: FieldPresetName;
  rules?: FieldRules;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  clearable?: boolean;
  loading?: boolean;
  showCounter?: boolean;
  trailing?: ReactNode;
  popover?: ReactNode;
  inputClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

const TextField = ({
  label,
  hint,
  error,
  valid,
  tooltip,
  required,
  disabled,
  readOnly,
  shakeKey,
  className,
  value,
  onValueChange,
  mask: maskProp,
  preset: presetName,
  rules,
  leadingIcon,
  trailingIcon,
  prefix,
  suffix,
  clearable = false,
  loading = false,
  showCounter = false,
  trailing,
  popover,
  inputClassName,
  type: typeProp,
  inputMode,
  autoComplete,
  placeholder,
  id: explicitId,
  maxLength,
  ref,
  ...inputProps
}: TextFieldProps) => {
  const preset = presetName ? FIELD_PRESETS[presetName] : undefined;
  const mask = maskProp ?? preset?.mask;
  const type = typeProp ?? preset?.type ?? "text";
  const allRules = [preset?.rules, rules]
    .flat()
    .filter((rule): rule is FieldRule => !!rule);
  const validation = useFieldValidation(
    runRules(value, allRules, required),
    error,
    allRules.length > 0 || !!required,
  );
  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    hint,
    validation.error,
  );
  const localRef = useRef<HTMLInputElement>(null);
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const editable = !disabled && !readOnly;
  const canClear = clearable && editable && value.length > 0;

  const setRefs = (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const clear = () => {
    onValueChange?.("");
    localRef.current?.focus();
  };

  return (
    <FieldShell
      id={id}
      hintId={hintId}
      errorId={errorId}
      label={label}
      hint={hint}
      error={validation.error}
      valid={valid ?? validation.valid}
      onLeave={validation.touch}
      popover={popover}
      tooltip={tooltip}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      shakeKey={shakeKey}
      className={className}
      filled={value.length > 0}
      leading={leadingIcon}
      prefix={prefix}
      suffix={suffix}
      counter={
        showCounter && maxLength ? `${value.length}/${maxLength}` : undefined
      }
      trailing={
        <>
          <AnimatePresence initial={false}>
            {canClear && (
              <motion.button
                key="clear"
                type="button"
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className={ICON_BUTTON}
                onClick={clear}
                aria-label={`Clear ${label}`}
              >
                <XIcon size={16} aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
          {loading && (
            <span className="flex size-8 items-center justify-center text-muted">
              <LoaderCircleIcon
                size={16}
                className="animate-spin motion-reduce:animate-none"
                aria-label="Loading"
              />
            </span>
          )}
          {isPassword && (
            <button
              type="button"
              className={ICON_BUTTON}
              onClick={() => setRevealed((current) => !current)}
              aria-label={revealed ? "Hide password" : "Show password"}
              aria-pressed={revealed}
              disabled={disabled}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.span
                  key={revealed ? "hide" : "show"}
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  className="inline-flex"
                >
                  {revealed ? (
                    <EyeOffIcon size={16} aria-hidden="true" />
                  ) : (
                    <EyeIcon size={16} aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          )}
          {trailing}
          {trailingIcon && (
            <span
              className="flex size-8 items-center justify-center text-subtle"
              aria-hidden="true"
            >
              {trailingIcon}
            </span>
          )}
        </>
      }
    >
      <input
        ref={setRefs}
        id={id}
        type={isPassword && revealed ? "text" : type}
        value={value}
        onChange={(event) =>
          onValueChange?.(mask ? mask(event.target.value) : event.target.value)
        }
        className={cn(CONTROL, !!leadingIcon && "pl-2.5", inputClassName)}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={validation.error ? true : undefined}
        aria-describedby={describedBy}
        maxLength={maxLength}
        inputMode={inputMode ?? preset?.inputMode}
        autoComplete={autoComplete ?? preset?.autoComplete}
        placeholder={placeholder ?? preset?.placeholder}
        {...inputProps}
      />
    </FieldShell>
  );
};

export { TextField };
