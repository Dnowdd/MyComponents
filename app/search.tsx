"use client";

import {
  type ComponentType,
  type CSSProperties,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { previews } from "@/components/catalog";
import type { GalleryCollection } from "@/lib/gallery";
import { themes } from "@/lib/themes";
import { Icon } from "./icons";
import { goTo, type Target } from "./reveal";
import { styleVars, useShowcaseStyle } from "./showcase-style";

type Entry = {
  key: string;
  target: Target;
  collection: string;
  section: string;
  name: string;
  variant: string | null;
  category: string;
  preview: ComponentType | null;
  surface: string;
  wide: boolean;
  text: string;
  rank: string;
};

type Scope = "current" | "all";

const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function buildEntries(gallery: GalleryCollection[]): Entry[] {
  return gallery.flatMap((collection) =>
    collection.components.flatMap((component) => {
      const group =
        collection.groups.find((g) => g.id === component.group)?.name ?? "";
      const multi = component.variants.length > 1;
      return component.variants.map((variant) => ({
        key: `${collection.id}/${component.id}/${variant.id}`,
        target: {
          collection: collection.id,
          component: component.id,
          variant: multi ? variant.id : undefined,
        },
        collection: collection.id,
        section: gallery.length > 1 ? `${collection.name} · ${group}` : group,
        name: component.name,
        variant: multi ? variant.name : null,
        category: component.category,
        preview: previews[`${component.id}/${variant.id}`] ?? null,
        surface: themes[collection.id]?.surface ?? "#f1f5f9",
        wide: component.wide,
        rank: fold(`${component.name} ${multi ? variant.name : ""}`),
        text: fold(
          [
            component.name,
            multi ? variant.name : "",
            component.category,
            component.description,
            group,
            collection.name,
          ].join(" "),
        ),
      }));
    }),
  );
}

function filter(entries: Entry[], query: string) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return entries;
  return entries
    .filter((entry) => terms.every((term) => entry.text.includes(term)))
    .map((entry) => ({
      entry,
      score: terms.reduce(
        (sum, term) =>
          sum +
          (entry.rank.startsWith(term)
            ? 0
            : entry.rank.includes(` ${term}`)
              ? 1
              : entry.rank.includes(term)
                ? 2
                : 4),
        0,
      ),
    }))
    .sort((a, b) => a.score - b.score)
    .map(({ entry }) => entry);
}

const DEBOUNCE_MS = 160;

const subscribeNever = () => () => {};
const readMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

export default function Search({
  gallery,
  current,
}: {
  gallery: GalleryCollection[];
  current: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scope, setScope] = useState<Scope>("current");
  const mac = useSyncExternalStore(subscribeNever, readMac, () => null);
  const style = useShowcaseStyle();
  const entries = useMemo(() => buildEntries(gallery), [gallery]);
  const multiple = gallery.length > 1;
  const results = useMemo(() => {
    const pool =
      multiple && scope === "current"
        ? entries.filter((e) => e.collection === current)
        : entries;
    return term ? filter(pool, term) : [];
  }, [entries, term, scope, current, multiple]);
  const showing = open && term !== "";
  const active = Math.min(activeIndex, Math.max(results.length - 1, 0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input, textarea, select") !== null);
      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !typing)
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const next = query.trim();
    if (!next) return;
    const timer = setTimeout(() => setTerm(next), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!showing) return;
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, showing]);

  const update = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
    setOpen(true);
    if (!value.trim()) setTerm("");
  };

  const choose = (entry: Entry) => {
    update("");
    setOpen(false);
    inputRef.current?.blur();
    goTo(entry.target);
  };

  const sections: { name: string; items: { entry: Entry; index: number }[] }[] =
    [];
  results.forEach((entry, index) => {
    const name = entry.section;
    const last = sections[sections.length - 1];
    if (last && last.name === name) last.items.push({ entry, index });
    else sections.push({ name, items: [{ entry, index }] });
  });

  return (
    <div className="search" ref={rootRef}>
      <Icon name="search" size={16} />
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded={showing}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showing && results.length > 0 ? `${id}-${active}` : undefined
        }
        aria-label="Search components"
        placeholder="Search components"
        value={query}
        onChange={(e) => update(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            if (results.length === 0) return;
            const step = e.key === "ArrowDown" ? 1 : -1;
            setActiveIndex((active + step + results.length) % results.length);
          }
          if (e.key === "Enter" && showing && results[active]) {
            e.preventDefault();
            choose(results[active]);
          }
          if (e.key === "Escape") {
            e.preventDefault();
            if (query) update("");
            else {
              setOpen(false);
              inputRef.current?.blur();
            }
          }
        }}
      />
      {mac !== null && !query && (
        <kbd className="search-kbd">{mac ? "⌘K" : "Ctrl K"}</kbd>
      )}
      {showing && (
        <div className="search-pop">
          {multiple && (
            <div
              className="seg search-scope"
              role="tablist"
              aria-label="Search in"
            >
              <button
                role="tab"
                aria-selected={scope === "current"}
                onClick={() => setScope("current")}
              >
                This collection
              </button>
              <button
                role="tab"
                aria-selected={scope === "all"}
                onClick={() => setScope("all")}
              >
                All collections
              </button>
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Components"
            className="search-list"
          >
            {sections.map((section, s) => (
              <li key={s} role="presentation">
                {sections.length > 1 && (
                  <span className="search-section" role="presentation">
                    {section.name}
                  </span>
                )}
                <ul role="presentation" className="search-grid">
                  {section.items.map(({ entry, index }) => (
                    <li
                      key={entry.key}
                      id={`${id}-${index}`}
                      role="option"
                      aria-selected={index === active}
                      data-index={index}
                      className="search-option"
                      data-wide={entry.wide || undefined}
                      onPointerMove={() => {
                        if (index !== active) setActiveIndex(index);
                      }}
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => choose(entry)}
                    >
                      <span className="search-option-head">
                        <span className="search-name">
                          {entry.name}
                          {entry.variant && <em>{entry.variant}</em>}
                        </span>
                        <span className="search-meta">{entry.category}</span>
                      </span>
                      {entry.preview && (
                        <div
                          className="search-preview"
                          inert
                          aria-hidden="true"
                          style={
                            {
                              ...styleVars(style),
                              background: entry.surface,
                            } as CSSProperties
                          }
                        >
                          <entry.preview />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p className="search-empty">
              No components match &ldquo;{term}&rdquo;.
            </p>
          )}
          <div className="search-foot" aria-hidden="true">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> to move
            </span>
            <span>
              <kbd>↵</kbd> to open
            </span>
            <span>
              <kbd>esc</kbd> to close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
