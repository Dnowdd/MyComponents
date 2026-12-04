"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import { XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { SPRING, cn, scaleIn, useDismiss } from "../lib/kit";
import {
  FieldShell,
  ICON_BUTTON,
  type FieldBaseProps,
  useFieldIds,
  useFieldValidation,
} from "./field";
import {
  SelectChevron,
  SelectPopover,
  type OptionValue,
  type RenderOption,
  type SelectFieldOption,
  useSelectNavigation,
} from "./select-field";

interface MultiSelectFooterProps {
  count: number;
  allSelected: boolean;
  onSelectAll: () => void;
  onClear: () => void;
}

const ACTION =
  "h-7 cursor-pointer rounded-md px-2 text-caption font-medium transition-colors duration-fast outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40";

const MultiSelectFooter = ({
  count,
  allSelected,
  onSelectAll,
  onClear,
}: MultiSelectFooterProps) => (
  <div
    className="flex items-center justify-between gap-2 border-t border-line bg-surface-muted px-2 py-1.5"
    onMouseDown={(event) => event.preventDefault()}
  >
    <span className="pl-1 text-caption text-muted" aria-live="polite">
      {count === 0
        ? "None selected"
        : count === 1
          ? "1 selected"
          : `${count} selected`}
    </span>
    <div className="flex gap-1">
      <button
        type="button"
        className={`${ACTION} text-muted hover:enabled:bg-surface-hover hover:enabled:text-strong`}
        onClick={onClear}
        disabled={count === 0}
      >
        Clear
      </button>
      <button
        type="button"
        className={`${ACTION} text-brand hover:enabled:bg-primary-50`}
        onClick={onSelectAll}
        disabled={allSelected}
      >
        Select all
      </button>
    </div>
  </div>
);

interface MultiSelectFieldProps<T extends OptionValue> extends FieldBaseProps {
  validate?: (value: NoInfer<T>[]) => string | null;
  id?: string;
  options: SelectFieldOption<T>[];
  value: NoInfer<T>[];
  onValueChange: (value: NoInfer<T>[]) => void;
  placeholder?: string;
  searchable?: boolean;
  maxVisible?: number;
  emptyMessage?: string;
  renderOption?: RenderOption<T>;
}

const CHIP =
  "inline-flex h-6 max-w-full items-center gap-0.5 rounded-md bg-primary-50 pl-2 text-caption font-medium text-primary-800 ring ring-primary-100 group-data-[mode=floating]/field:h-5.5";

const MultiSelectField = <T extends OptionValue>({
  id: explicitId,
  options,
  value,
  onValueChange,
  placeholder = "Select",
  searchable = false,
  maxVisible = 2,
  emptyMessage = "No options found",
  label,
  hint,
  error: errorProp,
  disabled,
  readOnly,
  required,
  validate,
  renderOption,
  className,
  ...shellProps
}: MultiSelectFieldProps<T>) => {
  const validation = useFieldValidation(
    required && value.length === 0
      ? "Choose at least one option."
      : (validate?.(value) ?? null),
    errorProp,
    !!validate || !!required,
  );
  const error = validation.error;
  const { id, hintId, errorId, describedBy } = useFieldIds(
    explicitId,
    hint,
    error,
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const editable = !disabled && !readOnly;
  const chosen = options.filter((option) => value.includes(option.value));
  const visibleChips = chosen.slice(0, maxVisible);
  const hidden = chosen.length - visibleChips.length;

  const toggleValue = (next: T) =>
    onValueChange(
      value.includes(next)
        ? value.filter((item) => item !== next)
        : [...value, next],
    );

  const nav = useSelectNavigation({
    options,
    selected: value[0] ?? null,
    searchable,
    closeOnSelect: false,
    onSelect: (option) => toggleValue(option.value),
    onClose: (focusTrigger) => focusTrigger && triggerRef.current?.focus(),
  });

  useDismiss(rootRef, nav.open, () => nav.hide(false));

  const toggleOpen = () => {
    if (!editable) return;
    if (nav.open) nav.hide(true);
    else nav.show();
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    const searching = nav.open && searchable && nav.query.length > 0;
    if (event.key === "Backspace" && !searching && value.length > 0) {
      event.preventDefault();
      onValueChange(value.slice(0, -1));
      return;
    }
    nav.handleKey(event);
  };

  const handleAreaPointer = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    event.preventDefault();
    toggleOpen();
    triggerRef.current?.focus();
  };

  const activeDescendant =
    nav.open && nav.activeIndex >= 0 ? optionId(nav.activeIndex) : undefined;
  const enabledValues = options
    .filter((option) => !option.disabled)
    .map((option) => option.value);

  return (
    <div ref={rootRef} className={className}>
      <FieldShell
        {...shellProps}
        id={id}
        hintId={hintId}
        errorId={errorId}
        label={label}
        hint={hint}
        error={error}
        onLeave={validation.touch}
        valid={shellProps.valid ?? validation.valid}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        filled={chosen.length > 0}
        trailing={
          <>
            <AnimatePresence initial={false}>
              {editable && chosen.length > 0 && (
                <motion.button
                  key="clear"
                  type="button"
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  className={ICON_BUTTON}
                  onClick={() => {
                    onValueChange([]);
                    triggerRef.current?.focus();
                  }}
                  aria-label={`Clear ${label}`}
                >
                  <XIcon size={16} aria-hidden="true" />
                </motion.button>
              )}
            </AnimatePresence>
            <SelectChevron
              open={nav.open}
              interactive={editable}
              onToggle={() => {
                toggleOpen();
                triggerRef.current?.focus();
              }}
            />
          </>
        }
        popover={
          <SelectPopover
            open={nav.open}
            listId={listId}
            label={label}
            searchable={searchable}
            query={nav.query}
            onSearch={nav.search}
            onKeyDown={handleKey}
            activeDescendant={activeDescendant}
            options={nav.visible}
            isSelected={(option) => value.includes(option)}
            multiple
            activeIndex={nav.activeIndex}
            optionId={optionId}
            emptyMessage={emptyMessage}
            onActivate={nav.setActiveIndex}
            onPick={nav.pick}
            renderOption={renderOption}
            footer={
              <MultiSelectFooter
                count={value.length}
                allSelected={enabledValues.every((item) =>
                  value.includes(item),
                )}
                onSelectAll={() => onValueChange(enabledValues)}
                onClear={() => onValueChange([])}
              />
            }
          />
        }
      >
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-wrap items-center gap-1.5 px-3.5 py-2.5 group-data-[mode=floating]/field:pt-5.5 group-data-[mode=floating]/field:pb-2",
            editable ? "cursor-pointer" : "cursor-not-allowed",
          )}
          onPointerDown={handleAreaPointer}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {visibleChips.map((option) => (
              <motion.span
                key={String(option.value)}
                layout
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={SPRING.smooth}
                className={CHIP}
              >
                <span className="truncate">{option.label}</span>
                {editable ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-primary-700 transition-colors duration-fast hover:bg-primary-100 hover:text-primary-900"
                    onClick={() => toggleValue(option.value)}
                    aria-label={`Remove ${option.label}`}
                  >
                    <XIcon size={12} aria-hidden="true" />
                  </button>
                ) : (
                  <span className="w-1.5" />
                )}
              </motion.span>
            ))}
            {hidden > 0 && (
              <motion.span
                key="more"
                layout
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className={cn(
                  CHIP,
                  "bg-surface-hover pr-2 text-muted ring-line",
                )}
              >
                +{hidden}
              </motion.span>
            )}
          </AnimatePresence>
          <button
            ref={triggerRef}
            id={id}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={nav.open}
            aria-controls={nav.open ? listId : undefined}
            aria-activedescendant={searchable ? undefined : activeDescendant}
            aria-invalid={error ? true : undefined}
            aria-required={required || undefined}
            aria-describedby={describedBy}
            aria-readonly={readOnly || undefined}
            disabled={disabled}
            onClick={toggleOpen}
            onKeyDown={editable ? handleKey : undefined}
            className={cn(
              "h-6 flex-1 cursor-pointer bg-transparent text-left text-sm outline-none disabled:cursor-not-allowed group-data-[mode=floating]/field:h-5.5",
              chosen.length ? "min-w-1" : "min-w-12",
            )}
          >
            {chosen.length === 0 && (
              <span className="text-subtle transition-opacity duration-fast group-data-[mode=floating]/field:opacity-0 group-data-[mode=floating]/field:group-focus-within/field:opacity-100">
                {placeholder}
              </span>
            )}
            <span className="sr-only">
              {chosen.length
                ? `${chosen.length} selected: ${chosen.map((option) => option.label).join(", ")}`
                : "None selected"}
            </span>
          </button>
        </div>
      </FieldShell>
    </div>
  );
};

export { MultiSelectFooter, MultiSelectField };
