"use client";

import {
  type KeyboardEvent,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { LayoutGroup, motion } from "motion/react";

import { SPRING, TRANSITION, cn } from "../lib/kit";

export interface CalendarMonth {
  year: number;
  month: number;
}

export const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const pad = (value: number): string => String(value).padStart(2, "0");

export const toIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseIsoDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

export const isoToDisplay = (value: string): string => {
  const date = parseIsoDate(value);
  return date
    ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
    : "";
};

export const maskDateInput = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

export const displayToIso = (value: string): string | null => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [day, month, year] = match.slice(1);
  const iso = `${year}-${month}-${day}`;
  return parseIsoDate(iso) ? iso : null;
};

export const addDays = (date: Date, amount: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

export const addMonths = (date: Date, amount: number): Date => {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
};

export const shiftMonth = (
  { year, month }: CalendarMonth,
  amount: number,
): CalendarMonth => {
  const date = new Date(year, month + amount, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

export const monthOf = (date: Date): CalendarMonth => ({
  year: date.getFullYear(),
  month: date.getMonth(),
});

export const sameDay = (a: Date | null, b: Date | null): boolean =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const monthGrid = ({ year, month }: CalendarMonth): Date[] => {
  const first = new Date(year, month, 1);
  const start = addDays(first, -first.getDay());
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
};

export const clampDate = (
  date: Date,
  min: string | undefined,
  max: string | undefined,
): Date => {
  const iso = toIsoDate(date);
  if (min && iso < min) return parseIsoDate(min) ?? date;
  if (max && iso > max) return parseIsoDate(max) ?? date;
  return date;
};

export const isOutOfRange = (
  date: Date,
  min: string | undefined,
  max: string | undefined,
): boolean => {
  const iso = toIsoDate(date);
  return (!!min && iso < min) || (!!max && iso > max);
};

export const longDateLabel = (date: Date): string =>
  `${WEEKDAY_NAMES[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

interface PickerItem {
  key: number;
  label: string;
  fullLabel: string;
  active: boolean;
  current: boolean;
}

interface CalendarPickerProps {
  items: PickerItem[];
  onPick: (key: number) => void;
}

const CalendarPicker = ({ items, onPick }: CalendarPickerProps) => (
  <div className="grid grid-cols-3 gap-1.5 py-1">
    {items.map((item) => (
      <button
        key={item.key}
        type="button"
        aria-label={item.fullLabel}
        aria-pressed={item.active}
        onClick={() => onPick(item.key)}
        className={cn(
          "h-12 cursor-pointer rounded-md text-sm capitalize transition-[background-color,color,transform] duration-fast outline-none focus-visible:shadow-focus active:scale-95 motion-reduce:transition-none",
          item.active
            ? "bg-brand font-semibold text-white shadow-sm shadow-brand/30"
            : "text-body hover:bg-surface-hover hover:text-strong",
          item.current && !item.active && "font-semibold text-brand",
        )}
      >
        {item.label}
      </button>
    ))}
  </div>
);

interface CalendarDaysProps {
  ref?: Ref<HTMLDivElement>;
  month: CalendarMonth;
  focused: Date;
  selected: Date | null;
  today: Date;
  min?: string;
  max?: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPick: (date: Date) => void;
}

const CalendarDays = ({
  ref,
  month,
  focused,
  selected,
  today,
  min,
  max,
  onKeyDown,
  onPick,
}: CalendarDaysProps) => {
  const days = monthGrid(month);
  const weeks = Array.from({ length: 6 }, (_, row) =>
    days.slice(row * 7, row * 7 + 7),
  );

  return (
    <div ref={ref} role="grid" onKeyDown={onKeyDown} className="grid gap-1">
      <div role="row" className="grid grid-cols-7">
        {WEEKDAYS.map((day, index) => (
          <span
            key={WEEKDAY_NAMES[index]}
            role="columnheader"
            aria-label={WEEKDAY_NAMES[index]}
            className="flex h-8 items-center justify-center text-caption font-medium text-subtle"
          >
            {day}
          </span>
        ))}
      </div>
      {weeks.map((week) => (
        <div
          key={week[0].toDateString()}
          role="row"
          className="grid grid-cols-7"
        >
          {week.map((date) => {
            const inMonth = date.getMonth() === month.month;
            const isSelected = sameDay(date, selected);
            const isToday = sameDay(date, today);
            const isFocused = sameDay(date, focused);
            const disabled = isOutOfRange(date, min, max);

            return (
              <div
                key={date.toDateString()}
                role="gridcell"
                aria-selected={isSelected}
                className="flex justify-center"
              >
                <button
                  type="button"
                  tabIndex={isFocused ? 0 : -1}
                  data-focused={isFocused}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={longDateLabel(date)}
                  disabled={disabled}
                  onClick={() => onPick(date)}
                  className={cn(
                    "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-sm tabular-nums transition-[color,transform] duration-fast outline-none focus-visible:shadow-focus active:scale-90 disabled:cursor-not-allowed disabled:text-subtle disabled:line-through disabled:opacity-50 motion-reduce:transition-none",
                    isSelected
                      ? "font-semibold text-white"
                      : inMonth
                        ? "text-body hover:enabled:bg-surface-hover hover:enabled:text-strong"
                        : "text-subtle hover:enabled:bg-surface-hover",
                    isToday && !isSelected && "font-semibold text-brand",
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="selected-day"
                      transition={SPRING.snappy}
                      className="absolute inset-0 rounded-md bg-brand shadow-sm shadow-brand/30"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">{date.getDate()}</span>
                  {isToday && !isSelected && (
                    <span
                      className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

type CalendarView = "days" | "months" | "years";

interface CalendarProps {
  value: string;
  onSelect: (iso: string) => void;
  min?: string;
  max?: string;
  autoFocus?: boolean;
  className?: string;
}

const YEARS_PER_PAGE = 12;

const slide = {
  enter: (direction: number) => ({ x: direction * 24, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: TRANSITION.base },
};

const NAV_BUTTON =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition-[background-color,color,transform] duration-fast hover:bg-surface-hover hover:text-strong focus-visible:shadow-focus focus-visible:outline-none active:scale-95 motion-reduce:transition-none";

const KEY_STEPS: Record<string, (date: Date) => Date> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: (date) => addDays(date, -date.getDay()),
  End: (date) => addDays(date, 6 - date.getDay()),
  PageUp: (date) => addMonths(date, -1),
  PageDown: (date) => addMonths(date, 1),
};

const Calendar = ({
  value,
  onSelect,
  min,
  max,
  autoFocus = false,
  className,
}: CalendarProps) => {
  const id = useId();
  const [today] = useState(() => new Date());
  const selected = parseIsoDate(value);
  const [focused, setFocused] = useState<Date>(() =>
    clampDate(selected ?? today, min, max),
  );
  const [view, setView] = useState<CalendarView>("days");
  const [direction, setDirection] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(autoFocus);

  const visible = monthOf(focused);
  const yearPageStart =
    Math.floor(visible.year / YEARS_PER_PAGE) * YEARS_PER_PAGE;

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    gridRef.current
      ?.querySelector<HTMLButtonElement>('[data-focused="true"]')
      ?.focus();
  });

  const moveTo = (requested: Date, focus: boolean) => {
    const next = focus ? clampDate(requested, min, max) : requested;
    const before = visible.year * 12 + visible.month;
    const after = next.getFullYear() * 12 + next.getMonth();
    if (after !== before) setDirection(after > before ? 1 : -1);
    pendingFocus.current = focus;
    setFocused(next);
  };

  const step = (amount: number) => {
    if (view === "days") moveTo(addMonths(focused, amount), false);
    else if (view === "months") moveTo(addMonths(focused, amount * 12), false);
    else moveTo(addMonths(focused, amount * 12 * YEARS_PER_PAGE), false);
  };

  const handleGridKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = KEY_STEPS[event.key];
    if (!move) return;
    event.preventDefault();
    const next =
      event.shiftKey && event.key.startsWith("Page")
        ? addMonths(focused, event.key === "PageUp" ? -12 : 12)
        : move(focused);
    moveTo(next, true);
  };

  const pickMonth = (month: number) => {
    const next = new Date(visible.year, month, 1);
    moveTo(next, false);
    setView("days");
  };

  const pickYear = (year: number) => {
    moveTo(new Date(year, visible.month, 1), false);
    setView("months");
  };

  const title =
    view === "days"
      ? `${MONTH_NAMES[visible.month]} ${visible.year}`
      : view === "months"
        ? String(visible.year)
        : `${yearPageStart} – ${yearPageStart + YEARS_PER_PAGE - 1}`;

  const stepLabel =
    view === "days" ? "month" : view === "months" ? "year" : "years";

  return (
    <div className={cn("w-full select-none sm:w-72", className)}>
      <div className="mb-2 flex items-center justify-between gap-1">
        <button
          type="button"
          className={NAV_BUTTON}
          onClick={() => step(-1)}
          aria-label={`Previous ${stepLabel}`}
        >
          <ChevronLeftIcon size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-sm font-semibold text-strong capitalize transition-colors duration-fast hover:bg-surface-hover focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-default disabled:hover:bg-transparent"
          onClick={() => setView(view === "days" ? "months" : "years")}
          disabled={view === "years"}
          aria-live="polite"
        >
          {title}
          {view !== "years" && (
            <ChevronDownIcon
              size={14}
              className="text-muted"
              aria-hidden="true"
            />
          )}
        </button>
        <button
          type="button"
          className={NAV_BUTTON}
          onClick={() => step(1)}
          aria-label={`Next ${stepLabel}`}
        >
          <ChevronRightIcon size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="relative overflow-hidden">
        <LayoutGroup id={id}>
          <motion.div
            key={
              view === "days"
                ? `${visible.year}-${visible.month}`
                : `${view}-${view === "months" ? visible.year : yearPageStart}`
            }
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
          >
            {view === "days" ? (
              <CalendarDays
                ref={gridRef}
                month={visible}
                focused={focused}
                selected={selected}
                today={today}
                min={min}
                max={max}
                onKeyDown={handleGridKey}
                onPick={(date) => {
                  setFocused(date);
                  onSelect(toIsoDate(date));
                }}
              />
            ) : (
              <CalendarPicker
                items={
                  view === "months"
                    ? MONTH_NAMES.map((name, index) => ({
                        key: index,
                        label: name.slice(0, 3),
                        fullLabel: `${name} ${visible.year}`,
                        active: index === visible.month,
                        current:
                          index === today.getMonth() &&
                          visible.year === today.getFullYear(),
                      }))
                    : Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
                        const year = yearPageStart + index;
                        return {
                          key: year,
                          label: String(year),
                          fullLabel: String(year),
                          active: year === visible.year,
                          current: year === today.getFullYear(),
                        };
                      })
                }
                onPick={view === "months" ? pickMonth : pickYear}
              />
            )}
          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
};

export { CalendarPicker, CalendarDays, Calendar };
