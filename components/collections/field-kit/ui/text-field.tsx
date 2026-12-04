"use client";

import {
  type ChangeEvent,
  type HTMLInputTypeAttribute,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useLayoutEffect,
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

export const maskInternationalPhone = (value: string): string =>
  digits(value, 14).replace(/(\d{3})(?=\d)/g, "$1 ");

export const maskTime = (value: string): string =>
  group(digits(value, 4), [2, 2], [":"]);

export const maskPhoneInput = (value: string): string => {
  const all = digits(value, 20);
  // Typed overflow always starts with "(", so only pasted numbers lose the country code.
  const international =
    all.startsWith("55") &&
    (all.length === 13 ||
      (all.length === 12 && !value.trimStart().startsWith("(")));
  const raw = (international ? all.slice(2) : all).slice(0, 11);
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

const SIGNIFICANT = /[0-9A-Za-z]/;

const countSignificant = (text: string): number => {
  let count = 0;
  for (const char of text) if (SIGNIFICANT.test(char)) count++;
  return count;
};

const caretAfter = (text: string, significant: number): number => {
  if (significant <= 0) return 0;
  let count = 0;
  for (let index = 0; index < text.length; index++) {
    if (SIGNIFICANT.test(text[index]) && ++count === significant)
      return index + 1;
  }
  return text.length;
};

const matchesSafely = (node: HTMLInputElement, selector: string): boolean => {
  try {
    return node.matches(selector);
  } catch {
    return false;
  }
};

const isAutofilled = (node: HTMLInputElement): boolean =>
  matchesSafely(node, ":autofill") || matchesSafely(node, ":-webkit-autofill");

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
  onKeyDown,
  "aria-describedby": describedByProp,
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
    shakeKey,
  );
  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    hint,
    validation.error,
    describedByProp,
  );
  const localRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const isPassword = type === "password";
  const editable = !disabled && !readOnly;
  const canClear = clearable && editable && value.length > 0;

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      localRef.current = node;
      if (node) setAutofilled(isAutofilled(node));
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const restoreCaret = () => {
    const node = localRef.current;
    const caret = pendingCaret.current;
    pendingCaret.current = null;
    if (!node || caret === null || document.activeElement !== node) return;
    node.setSelectionRange(caret, caret);
  };

  useLayoutEffect(restoreCaret);

  const commitMasked = (raw: string, caretInRaw: number | null) => {
    const apply = mask;
    if (!apply) {
      onValueChange?.(raw);
      return;
    }
    const next = apply(raw);
    if (caretInRaw !== null) {
      pendingCaret.current = caretAfter(
        next,
        countSignificant(apply(raw.slice(0, caretInRaw))),
      );
    }
    onValueChange?.(next);
    queueMicrotask(restoreCaret);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAutofilled(false);
    commitMasked(event.target.value, event.target.selectionStart);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (!mask || event.defaultPrevented || !editable) return;
    const forward = event.key === "Delete";
    if (!forward && event.key !== "Backspace") return;
    const node = event.currentTarget;
    const { selectionStart: start, selectionEnd: end, value: text } = node;
    if (start === null || start !== end) return;
    const neighbor = forward ? text[start] : text[start - 1];
    if (neighbor === undefined || SIGNIFICANT.test(neighbor)) return;
    let target = forward ? start : start - 1;
    while (
      target >= 0 &&
      target < text.length &&
      !SIGNIFICANT.test(text[target])
    )
      target += forward ? 1 : -1;
    if (target < 0 || target >= text.length) return;
    event.preventDefault();
    commitMasked(text.slice(0, target) + text.slice(target + 1), target);
  };

  const keepFocus = (event: MouseEvent<HTMLButtonElement>) =>
    event.preventDefault();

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
      filled={value.length > 0 || autofilled}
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
                onMouseDown={keepFocus}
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
              onMouseDown={keepFocus}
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
        onChange={handleChange}
        onKeyDown={handleKeyDown}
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
