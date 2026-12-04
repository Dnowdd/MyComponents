"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LoaderCircleIcon, SearchIcon, XIcon } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { SPRING, cn, scaleIn, useDismiss } from "../lib/kit";
import { ICON_BUTTON } from "./field";

export interface SearchItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  meta?: ReactNode;
  shortcut?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

export interface SearchSection {
  id: string;
  title: string;
  items: SearchItem[];
}

export interface SearchItemState {
  active: boolean;
}

export type RenderSearchItem = (
  item: SearchItem,
  state: SearchItemState,
) => ReactNode;

const isMac = (): boolean => /Mac|iPhone|iPad/.test(navigator.platform);

const subscribeNothing = () => () => undefined;

const useIsMac = (): boolean =>
  useSyncExternalStore(subscribeNothing, isMac, () => false);

export const modKeyLabel = (mac = false): string => (mac ? "⌘" : "Ctrl");

const LABELS: Record<string, (mac: boolean) => string> = {
  mod: modKeyLabel,
  enter: () => "↵",
  up: () => "↑",
  down: () => "↓",
  left: () => "←",
  right: () => "→",
  esc: () => "Esc",
  space: () => "Space",
  tab: () => "Tab",
};

const KEY_ALIASES: Record<string, string> = {
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  esc: "escape",
  space: " ",
};

export const keyLabel = (key: string, mac = false): string =>
  LABELS[key.toLowerCase()]?.(mac) ?? key.toUpperCase();

interface KbdProps {
  children: ReactNode;
  className?: string;
}

const Kbd = ({ children, className }: KbdProps) => (
  <kbd
    className={cn(
      "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-line bg-surface px-1.5 font-sans text-caption font-medium text-muted shadow-xs",
      className,
    )}
  >
    {children}
  </kbd>
);

export const KeyCombo = ({ keys }: { keys: string[] }) => {
  const mac = useIsMac();
  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={keys.map((key) => keyLabel(key, mac)).join(" + ")}
    >
      {keys.map((key) => (
        <Kbd key={key}>{keyLabel(key, mac)}</Kbd>
      ))}
    </span>
  );
};

const HINTS = [
  { keys: ["down", "up"], label: "Move" },
  { keys: ["enter"], label: "Select" },
  { keys: ["esc"], label: "Close" },
];

const SearchFooter = () => (
  <div className="hidden items-center gap-5 border-t border-line bg-surface-muted px-4 py-2.5 text-caption text-muted sm:flex">
    {HINTS.map((hint) => (
      <span key={hint.label} className="inline-flex items-center gap-2">
        <KeyCombo keys={hint.keys} />
        {hint.label}
      </span>
    ))}
  </div>
);

interface SearchResultsProps {
  listId: string;
  sections: SearchSection[];
  activeId: string | null;
  optionId: (item: SearchItem) => string;
  onActivate: (id: string) => void;
  onPick: (item: SearchItem) => void;
  renderItem?: RenderSearchItem;
}

const revealItem = (item: HTMLElement) => {
  const container = item.offsetParent;
  if (!(container instanceof HTMLElement)) return;
  const title = item.previousElementSibling;
  const lead = title?.hasAttribute("data-title")
    ? (title as HTMLElement)
    : item;
  const top = lead.parentElement?.previousElementSibling ? lead.offsetTop : 0;
  const bottom = item.offsetTop + item.offsetHeight;
  if (top < container.scrollTop) container.scrollTop = top;
  else if (bottom > container.scrollTop + container.clientHeight)
    container.scrollTop = bottom - container.clientHeight + 8;
};

const DefaultItem = ({ item }: { item: SearchItem }) => (
  <>
    {item.icon && (
      <span
        className="relative flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-muted text-muted ring ring-line"
        aria-hidden="true"
      >
        {item.icon}
      </span>
    )}
    <span className="relative grid min-w-0 flex-1">
      <span className="truncate text-sm text-strong">{item.label}</span>
      {item.description && (
        <span className="truncate text-caption text-muted">
          {item.description}
        </span>
      )}
    </span>
    {item.meta && (
      <span className="relative shrink-0 rounded-full bg-surface-hover px-2 py-0.5 text-caption font-medium text-muted tabular-nums">
        {item.meta}
      </span>
    )}
    {item.shortcut && (
      <span className="relative shrink-0">
        <KeyCombo keys={item.shortcut} />
      </span>
    )}
  </>
);

const SearchResults = ({
  listId,
  sections,
  activeId,
  optionId,
  onActivate,
  onPick,
  renderItem,
}: SearchResultsProps) => {
  const groupId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const byPointer = useRef(false);

  useEffect(() => {
    if (byPointer.current) {
      byPointer.current = false;
      return;
    }
    if (!activeId) return;
    const item = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [],
    ).find((element) => element.dataset.item === activeId);
    if (item) revealItem(item);
  }, [activeId]);

  return (
    <LayoutGroup id={groupId}>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Results"
        className="grid gap-1"
        onMouseDown={(event) => event.preventDefault()}
      >
        {sections.map((section, sectionIndex) => (
          <div
            key={section.id}
            role="group"
            aria-labelledby={`${listId}-section-${sectionIndex}`}
            className="grid gap-0.5 border-t border-line pt-2 first:border-t-0 first:pt-0"
          >
            <p
              id={`${listId}-section-${sectionIndex}`}
              data-title=""
              className="px-2.5 pt-1 pb-1.5 text-caption font-medium text-muted"
            >
              {section.title}
            </p>
            {section.items.map((item) => {
              const active = item.id === activeId;
              return (
                <div
                  key={item.id}
                  id={optionId(item)}
                  role="option"
                  data-item={item.id}
                  aria-selected={active}
                  aria-disabled={item.disabled || undefined}
                  onMouseMove={() => {
                    if (active || item.disabled) return;
                    byPointer.current = true;
                    onActivate(item.id);
                  }}
                  onClick={() => !item.disabled && onPick(item)}
                  className={cn(
                    "relative flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 py-1.5",
                    item.disabled && "cursor-not-allowed opacity-45",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="active-result"
                      transition={SPRING.snappy}
                      className="absolute inset-0 rounded-md bg-surface-hover"
                      aria-hidden="true"
                    />
                  )}
                  {renderItem ? (
                    <span className="relative flex min-w-0 flex-1 items-center gap-3">
                      {renderItem(item, { active })}
                    </span>
                  ) : (
                    <DefaultItem item={item} />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </LayoutGroup>
  );
};

interface SearchComboboxProps {
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
  sections: SearchSection[];
  placeholder?: string;
  header?: ReactNode;
  footer?: ReactNode | false;
  emptyMessage?: ReactNode;
  loading?: boolean;
  shortcut?: string[] | false;
  renderItem?: RenderSearchItem;
  size?: "md" | "sm";
  className?: string;
  panelClassName?: string;
}

const matchesShortcut = (
  event: KeyboardEvent | globalThis.KeyboardEvent,
  keys: string[],
) => {
  const wantsMod = keys.includes("mod");
  const key = keys.find((part) => part !== "mod")?.toLowerCase();
  return (
    wantsMod === (event.metaKey || event.ctrlKey) &&
    !!key &&
    event.key.toLowerCase() === (KEY_ALIASES[key] ?? key)
  );
};

const SearchCombobox = ({
  label,
  query,
  onQueryChange,
  sections,
  placeholder = "Search…",
  header,
  footer,
  emptyMessage,
  loading = false,
  shortcut = ["mod", "k"],
  renderItem,
  size = "md",
  className,
  panelClassName,
}: SearchComboboxProps) => {
  const id = useId();
  const listId = `${id}-results`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const visibleSections = sections.filter((section) => section.items.length);
  const items = visibleSections
    .flatMap((section) => section.items)
    .filter((item) => !item.disabled);
  const current = items.some((item) => item.id === activeId)
    ? activeId
    : (items[0]?.id ?? null);
  const optionId = (item: SearchItem) =>
    `${id}-item-${visibleSections.flatMap((section) => section.items).indexOf(item)}`;
  const activeItem = items.find((item) => item.id === current);

  useDismiss(rootRef, open, () => setOpen(false));

  const focusFromShortcut = useEffectEvent(
    (event: globalThis.KeyboardEvent) => {
      if (!shortcut || !matchesShortcut(event, shortcut)) return;
      const target = event.target as HTMLElement | null;
      const editing =
        !!target &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (editing && !shortcut.includes("mod")) return;
      event.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    },
  );

  useEffect(() => {
    window.addEventListener("keydown", focusFromShortcut);
    return () => window.removeEventListener("keydown", focusFromShortcut);
  }, []);

  const pick = (item: SearchItem) => {
    setOpen(false);
    item.onSelect();
  };

  const move = (delta: 1 | -1) => {
    if (!items.length) return;
    const index = items.findIndex((item) => item.id === current);
    setActiveId(items[(index + delta + items.length) % items.length].id);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const typing =
      event.key.length === 1 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey;
    const shortcutItem = typing
      ? undefined
      : items.find(
          (item) => item.shortcut && matchesShortcut(event, item.shortcut),
        );
    if (open && shortcutItem) {
      event.preventDefault();
      pick(shortcutItem);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && open && activeItem) {
      event.preventDefault();
      pick(activeItem);
    } else if (event.key === "Escape" && (open || query)) {
      event.preventDefault();
      event.stopPropagation();
      if (open) setOpen(false);
      else onQueryChange("");
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onBlur={handleBlur}
    >
      <div
        className={cn(
          "flex items-center gap-2 border pr-2 pl-3.5 transition-[border-color,box-shadow,background-color] duration-fast focus-within:border-brand focus-within:bg-surface focus-within:shadow-focus",
          size === "sm"
            ? "h-9.5 rounded-full border-line bg-surface-muted"
            : "h-12 rounded-xl border-line-strong bg-surface shadow-xs",
        )}
      >
        <SearchIcon
          size={18}
          className="shrink-0 text-subtle"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open && activeItem ? optionId(activeItem) : undefined
          }
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={handleKey}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-strong outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden"
        />
        {loading && (
          <LoaderCircleIcon
            size={16}
            className="shrink-0 animate-spin text-muted motion-reduce:animate-none"
            aria-label="Searching"
          />
        )}
        <AnimatePresence initial={false}>
          {query && (
            <motion.button
              key="clear"
              type="button"
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className={ICON_BUTTON}
              onClick={() => {
                onQueryChange("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <XIcon size={16} aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
        {shortcut && (
          <span className="hidden sm:inline-flex">
            <KeyCombo keys={shortcut} />
          </span>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className={cn(
              "absolute inset-x-0 top-full z-40 mt-2 origin-top overflow-hidden rounded-xl border border-line bg-surface shadow-lg",
              panelClassName,
            )}
          >
            <div className="relative max-h-[min(30rem,70vh)] overflow-y-auto overscroll-contain p-2">
              {header && <div className="px-2.5 pt-1.5 pb-3">{header}</div>}
              <SearchResults
                listId={listId}
                sections={visibleSections}
                activeId={current}
                optionId={optionId}
                onActivate={setActiveId}
                onPick={pick}
                renderItem={renderItem}
              />
              {visibleSections.length === 0 && (
                <p
                  className="px-3 py-8 text-center text-sm text-muted"
                  role="status"
                >
                  {emptyMessage ??
                    (query
                      ? `Nothing found for “${query}”.`
                      : "Start typing to search.")}
                </p>
              )}
            </div>
            {footer === undefined ? <SearchFooter /> : footer}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { Kbd, SearchFooter, SearchResults, SearchCombobox };
