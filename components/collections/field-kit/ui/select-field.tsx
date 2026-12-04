"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { SPRING, TRANSITION, cn, scaleIn, useDismiss } from "../lib/kit";
import {
  CONTROL,
  FieldShell,
  ICON_BUTTON,
  REQUIRED_MESSAGE,
  type FieldBaseProps,
  useFieldIds,
  useFieldValidation,
} from "./field";

export type OptionValue = string | number | boolean;

export interface SelectFieldOption<T extends OptionValue = string> {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
  meta?: ReactNode;
  keywords?: string[];
  disabled?: boolean;
}

export interface OptionRenderState {
  selected: boolean;
  active: boolean;
}

export type RenderOption<T extends OptionValue> = (
  option: SelectFieldOption<T>,
  state: OptionRenderState,
) => ReactNode;

const LIST_PADDING = 4;

const revealOption = (item: HTMLElement) => {
  const container = item.offsetParent;
  if (!(container instanceof HTMLElement)) return;
  const top = item.offsetTop;
  const bottom = top + item.offsetHeight;
  if (top < container.scrollTop)
    container.scrollTop = Math.max(0, top - LIST_PADDING);
  else if (bottom > container.scrollTop + container.clientHeight)
    container.scrollTop = bottom + LIST_PADDING - container.clientHeight;
};

interface SelectOptionListProps<T extends OptionValue> {
  listId: string;
  label: string;
  options: SelectFieldOption<T>[];
  isSelected: (value: T) => boolean;
  multiple?: boolean;
  activeIndex: number;
  optionId: (index: number) => string;
  emptyMessage: string;
  onActivate: (index: number) => void;
  onPick: (option: SelectFieldOption<T>) => void;
  renderOption?: RenderOption<T>;
}

const SelectOptionList = <T extends OptionValue>({
  listId,
  label,
  options,
  isSelected,
  multiple = false,
  activeIndex,
  optionId,
  emptyMessage,
  onActivate,
  onPick,
  renderOption,
}: SelectOptionListProps<T>) => {
  const groupId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const byPointer = useRef(false);

  useEffect(() => {
    if (byPointer.current) {
      byPointer.current = false;
      return;
    }
    const item = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    if (item) revealOption(item);
  }, [activeIndex]);

  return (
    <LayoutGroup id={groupId}>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        hidden={options.length === 0}
        className="relative max-h-64 overflow-y-auto overscroll-contain p-1"
        onMouseDown={(event) => event.preventDefault()}
      >
        {options.map((option, index) => {
          const selected = isSelected(option.value);
          const isActive = index === activeIndex;
          return (
            <li
              key={String(option.value)}
              id={optionId(index)}
              role="option"
              data-index={index}
              aria-selected={selected}
              aria-disabled={option.disabled || undefined}
              onMouseMove={() => {
                if (isActive || option.disabled) return;
                byPointer.current = true;
                onActivate(index);
              }}
              onClick={() => !option.disabled && onPick(option)}
              className={cn(
                "relative flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm",
                option.disabled && "cursor-not-allowed opacity-45",
                selected ? "font-medium text-strong" : "text-body",
              )}
            >
              {isActive && !option.disabled && (
                <motion.span
                  layoutId="active-option"
                  transition={SPRING.snappy}
                  className="absolute inset-0 rounded-md bg-surface-hover"
                  aria-hidden="true"
                />
              )}
              {multiple && (
                <span
                  className={cn(
                    "relative flex size-4 shrink-0 items-center justify-center rounded-xs border transition-colors duration-fast",
                    selected
                      ? "border-brand bg-brand text-on-brand"
                      : "border-line-strong bg-surface",
                  )}
                  aria-hidden="true"
                >
                  <motion.span
                    initial={false}
                    animate={{
                      scale: selected ? 1 : 0.4,
                      opacity: selected ? 1 : 0,
                    }}
                    transition={SPRING.bouncy}
                    className="inline-flex"
                  >
                    <CheckIcon size={11} strokeWidth={3.5} />
                  </motion.span>
                </span>
              )}
              {renderOption ? (
                <span className="relative flex min-w-0 flex-1 items-center gap-2.5">
                  {renderOption(option, { selected, active: isActive })}
                </span>
              ) : (
                <>
                  {option.icon && (
                    <span
                      className="relative inline-flex text-muted"
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                  )}
                  <span className="relative grid min-w-0 flex-1">
                    <span className="truncate">{option.label}</span>
                    {option.description && (
                      <span className="truncate text-caption text-muted">
                        {option.description}
                      </span>
                    )}
                  </span>
                  {option.meta && (
                    <span className="relative shrink-0 text-caption text-muted tabular-nums">
                      {option.meta}
                    </span>
                  )}
                </>
              )}
              {!multiple && selected && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={SPRING.bouncy}
                  className="relative inline-flex text-brand"
                  aria-hidden="true"
                >
                  <CheckIcon size={16} />
                </motion.span>
              )}
            </li>
          );
        })}
      </ul>
      {options.length === 0 && (
        <p className="px-3 py-6 text-center text-sm text-muted" role="status">
          {emptyMessage}
        </p>
      )}
    </LayoutGroup>
  );
};

const matches = <T extends OptionValue>(
  option: SelectFieldOption<T>,
  query: string,
): boolean => {
  const needle = normalize(query.trim());
  return [option.label, ...(option.keywords ?? [])].some((text) =>
    normalize(text).includes(needle),
  );
};

export const normalize = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const TYPEAHEAD_RESET = 500;

const nextEnabled = <T extends OptionValue>(
  options: SelectFieldOption<T>[],
  from: number,
  delta: 1 | -1,
): number => {
  if (options.length === 0) return -1;
  for (let step = 1; step <= options.length; step += 1) {
    const index = (from + delta * step + options.length) % options.length;
    if (!options[index].disabled) return index;
  }
  return -1;
};

interface Navigation<T extends OptionValue> {
  options: SelectFieldOption<T>[];
  selected: T | null;
  searchable: boolean;
  closeOnSelect?: boolean;
  onSelect: (option: SelectFieldOption<T>) => void;
  onClose: (focusTrigger: boolean) => void;
}

const useSelectNavigation = <T extends OptionValue>({
  options,
  selected,
  searchable,
  closeOnSelect = true,
  onSelect,
  onClose,
}: Navigation<T>) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const typed = useRef({ text: "", at: 0 });

  const visible =
    searchable && query
      ? options.filter((option) => matches(option, query))
      : options;

  const show = () => {
    const current = options.findIndex((option) => option.value === selected);
    setQuery("");
    setActiveIndex(current >= 0 ? current : nextEnabled(options, -1, 1));
    setOpen(true);
  };

  const hide = (focusTrigger: boolean) => {
    setOpen(false);
    onClose(focusTrigger);
  };

  const pick = (option: SelectFieldOption<T>) => {
    onSelect(option);
    if (closeOnSelect) hide(true);
  };

  const search = (next: string) => {
    setQuery(next);
    const filtered = options.filter((option) => matches(option, next));
    setActiveIndex(nextEnabled(filtered, -1, 1));
  };

  const typeahead = (char: string, at: number) => {
    const text =
      at - typed.current.at > TYPEAHEAD_RESET
        ? char
        : typed.current.text + char;
    typed.current = { text, at };
    const cycling = text.length > 1 && [...text].every((c) => c === text[0]);
    const needle = normalize(cycling ? text[0] : text);
    const from = text.length === 1 || cycling ? activeIndex : activeIndex - 1;
    const size = visible.length;
    for (let step = 1; step <= size; step += 1) {
      const index = (((from + step) % size) + size) % size;
      const option = visible[index];
      if (!option.disabled && normalize(option.label).startsWith(needle)) {
        setActiveIndex(index);
        return;
      }
    }
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    const { key } = event;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        show();
      }
      return;
    }

    if (key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      hide(true);
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        nextEnabled(visible, activeIndex, key === "ArrowDown" ? 1 : -1),
      );
    } else if ((key === "Home" || key === "End") && (!searchable || !query)) {
      event.preventDefault();
      setActiveIndex(
        key === "Home"
          ? nextEnabled(visible, -1, 1)
          : nextEnabled(visible, visible.length, -1),
      );
    } else if (key === "Enter" || (key === " " && !searchable)) {
      event.preventDefault();
      const option = visible[activeIndex];
      if (option && !option.disabled) pick(option);
    } else if (
      !searchable &&
      key.length === 1 &&
      /\S/.test(key) &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      typeahead(key, event.timeStamp);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) hide(false);
  };

  return {
    open,
    query,
    activeIndex,
    visible,
    show,
    hide,
    pick,
    search,
    setActiveIndex,
    handleKey,
    handleBlur,
  };
};

interface SelectPopoverProps<T extends OptionValue> {
  open: boolean;
  listId: string;
  label: string;
  searchable: boolean;
  query: string;
  onSearch: (query: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  activeDescendant?: string;
  options: SelectFieldOption<T>[];
  isSelected: (value: T) => boolean;
  multiple?: boolean;
  activeIndex: number;
  optionId: (index: number) => string;
  emptyMessage: string;
  onActivate: (index: number) => void;
  onPick: (option: SelectFieldOption<T>) => void;
  footer?: ReactNode;
  renderOption?: RenderOption<T>;
  className?: string;
}

export const SelectChevron = ({
  open,
  interactive,
  onToggle,
}: {
  open: boolean;
  interactive: boolean;
  onToggle: () => void;
}) => (
  <motion.span
    animate={{ rotate: open ? 180 : 0 }}
    transition={TRANSITION.base}
    className={cn(
      "flex size-8 items-center justify-center text-muted",
      interactive && "cursor-pointer",
    )}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onToggle}
    aria-hidden="true"
  >
    <ChevronDownIcon size={18} />
  </motion.span>
);

const SelectPopover = <T extends OptionValue>({
  open,
  listId,
  label,
  searchable,
  query,
  onSearch,
  onKeyDown,
  activeDescendant,
  footer,
  className,
  ...list
}: SelectPopoverProps<T>) => (
  <AnimatePresence>
    {open && (
      <motion.div
        variants={scaleIn}
        initial="hidden"
        animate="visible"
        exit="hidden"
        className={cn(
          "absolute inset-x-0 top-full z-30 mt-1.5 origin-top overflow-hidden rounded-lg border border-line bg-surface shadow-lg",
          className,
        )}
      >
        {searchable && (
          <div className="relative border-b border-line p-1.5">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-subtle"
              aria-hidden="true"
            />
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendant}
              aria-label={`Search ${label}`}
              placeholder="Search…"
              value={query}
              onChange={(event) => onSearch(event.target.value)}
              onKeyDown={onKeyDown}
              className="h-9 w-full rounded-md bg-surface-muted pr-3 pl-8.5 text-sm text-strong outline-none placeholder:text-subtle focus:bg-surface-hover"
            />
          </div>
        )}
        <SelectOptionList listId={listId} label={label} {...list} />
        {footer}
      </motion.div>
    )}
  </AnimatePresence>
);

interface SelectFieldProps<T extends OptionValue> extends FieldBaseProps {
  validate?: (value: NoInfer<T> | null) => string | null;
  id?: string;
  options: SelectFieldOption<T>[];
  value: NoInfer<T> | null;
  onValueChange: (value: NoInfer<T> | null) => void;
  placeholder?: string;
  searchable?: boolean;
  clearable?: boolean;
  emptyValue?: NoInfer<T>;
  emptyMessage?: string;
  renderOption?: RenderOption<T>;
}

const SelectField = <T extends OptionValue>({
  id: explicitId,
  options,
  value,
  onValueChange,
  placeholder: placeholderProp,
  searchable = false,
  clearable = false,
  emptyValue,
  emptyMessage = "No options found",
  label,
  hint,
  error: errorProp,
  disabled,
  readOnly,
  required,
  validate,
  renderOption,
  ...shellProps
}: SelectFieldProps<T>) => {
  const isEmpty = (candidate: T | null) =>
    candidate === null ||
    (emptyValue !== undefined && candidate === emptyValue);
  const emptyOption = options.find((option) => isEmpty(option.value));
  const choices = options.filter((option) => !isEmpty(option.value));
  const placeholder = emptyOption?.label ?? placeholderProp ?? "Select";
  const resetValue = emptyOption ? emptyOption.value : (emptyValue ?? null);
  const validation = useFieldValidation(
    required && isEmpty(value) ? REQUIRED_MESSAGE : (validate?.(value) ?? null),
    errorProp,
    !!validate || !!required,
    shellProps.shakeKey,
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
  const selected = isEmpty(value)
    ? null
    : (choices.find((option) => option.value === value) ?? null);
  const editable = !disabled && !readOnly;
  const canClear = (clearable || !!emptyOption) && editable && !!selected;

  const nav = useSelectNavigation({
    options: choices,
    selected: value,
    searchable,
    onSelect: (option) => onValueChange(option.value),
    onClose: (focusTrigger) => focusTrigger && triggerRef.current?.focus(),
  });

  useDismiss(rootRef, nav.open, () => nav.hide(false));

  const toggle = () => {
    if (!editable) return;
    if (nav.open) nav.hide(true);
    else nav.show();
  };

  const activeDescendant =
    nav.open && nav.activeIndex >= 0 ? optionId(nav.activeIndex) : undefined;

  return (
    <div ref={rootRef} className={shellProps.className} onBlur={nav.handleBlur}>
      <FieldShell
        {...shellProps}
        className={undefined}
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
        filled={!!selected}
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
                  onClick={() => {
                    onValueChange(resetValue);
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
                toggle();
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
            onKeyDown={nav.handleKey}
            activeDescendant={activeDescendant}
            options={nav.visible}
            isSelected={(option) => option === value}
            activeIndex={nav.activeIndex}
            optionId={optionId}
            emptyMessage={emptyMessage}
            onActivate={nav.setActiveIndex}
            onPick={nav.pick}
            renderOption={renderOption}
          />
        }
      >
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
          onClick={toggle}
          onKeyDown={editable ? nav.handleKey : undefined}
          className={cn(
            CONTROL,
            "flex cursor-pointer items-center text-left disabled:cursor-not-allowed",
            readOnly && "cursor-default",
          )}
        >
          {selected ? (
            <span className="flex min-w-0 items-center gap-2">
              {selected.icon && (
                <span className="inline-flex text-muted" aria-hidden="true">
                  {selected.icon}
                </span>
              )}
              <span className="truncate">{selected.label}</span>
            </span>
          ) : (
            <span className="truncate text-subtle transition-opacity duration-fast group-data-[mode=floating]/field:opacity-0 group-data-[mode=floating]/field:group-focus-within/field:opacity-100">
              {placeholder}
            </span>
          )}
        </button>
      </FieldShell>
    </div>
  );
};

export { SelectOptionList, useSelectNavigation, SelectPopover, SelectField };
