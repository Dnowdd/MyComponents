"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { previews } from "@/components/catalog";
import type {
  GalleryCollection,
  GalleryComponent,
  GalleryGroup,
} from "@/lib/gallery";
import type { Theme } from "@/lib/themes";
import { Icon } from "./icons";
import { styleVars, toneOf, useShowcaseStyle } from "./showcase-style";
import Reticle, { FIRE_EVENT } from "./reticle";
import { onReveal, targetUrl } from "./reveal";
import { useShelf } from "./use-shelf";

export type OpenSource = (
  component: GalleryComponent,
  variantId: string,
) => void;

const fire = (el: Element | null) =>
  el?.dispatchEvent(new CustomEvent(FIRE_EVENT, { bubbles: true }));

function Item({
  collectionId,
  component,
  active,
  onActive,
  near,
  onSource,
}: {
  collectionId: string;
  component: GalleryComponent;
  active: number;
  onActive: (index: number) => void;
  near: boolean;
  onSource: OpenSource;
}) {
  const count = component.variants.length;
  const multi = count > 1;
  const variant = component.variants[active];
  const next = component.variants[(active + 1) % count];
  const go = (delta: number) => onActive((active + delta + count) % count);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  const openCode = (el: Element) => {
    fire(el);
    onSource(component, variant.id);
  };

  return (
    <article
      className={
        "item" + (multi ? " multi" : "") + (component.wide ? " wide" : "")
      }
      data-item={component.id}
      data-near={near || undefined}
      tabIndex={0}
      aria-label={`${component.name}${multi ? `, ${variant.name}` : ""}`}
      aria-keyshortcuts="Enter"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter") {
          e.preventDefault();
          openCode(e.currentTarget);
        }
        if (multi && (e.key === "[" || e.key === "]")) {
          e.preventDefault();
          go(e.key === "]" ? 1 : -1);
        }
      }}
    >
      <header className="item-head">
        <h3 title={component.description}>{component.name}</h3>
        {multi && <span className="item-variant">{variant.name}</span>}
        <div className="item-side">
          {multi && (
            <div className="variant-nav">
              <button
                className="nav-arrow"
                aria-label={`Previous ${component.name} variant`}
                onClick={() => go(-1)}
              >
                <Icon name="left" size={14} />
              </button>
              <div
                className="dots"
                role="tablist"
                aria-label={`${component.name} variants`}
              >
                {component.variants.map((v, i) => (
                  <button
                    key={v.id}
                    role="tab"
                    aria-selected={i === active}
                    aria-label={v.name}
                    title={v.name}
                    onClick={() => onActive(i)}
                  />
                ))}
              </div>
              <button
                className="nav-arrow"
                aria-label={`Next ${component.name} variant`}
                onClick={() => go(1)}
              >
                <Icon name="right" size={14} />
              </button>
            </div>
          )}
          <button
            className="icon-btn hover-tool"
            aria-label={`Copy link to ${component.name}${multi ? ` (${variant.name})` : ""}`}
            title={copied ? "Link copied" : "Copy link"}
            data-done={copied || undefined}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  targetUrl({
                    collection: collectionId,
                    component: component.id,
                    variant: multi ? variant.id : undefined,
                  }),
                );
                setCopied(true);
                clearTimeout(copyTimer.current);
                copyTimer.current = setTimeout(() => setCopied(false), 1600);
              } catch {}
            }}
          >
            <Icon name={copied ? "check" : "link"} size={16} />
            <span className="sr-only" aria-live="polite">
              {copied ? "Link copied" : ""}
            </span>
          </button>
          <button
            className="icon-btn hover-tool"
            aria-label={`View code for ${component.name}${multi ? ` (${variant.name})` : ""}`}
            title="Code"
            onClick={(e) => openCode(e.currentTarget)}
          >
            <Icon name="code" size={16} />
          </button>
        </div>
      </header>

      <div className="deck">
        {multi && (
          <button
            className="peek-btn"
            tabIndex={-1}
            aria-label={`Show ${next.name}`}
            onClick={() => go(1)}
          />
        )}
        {component.variants.map((v, i) => {
          const pos = (i - active + count) % count;
          const role =
            pos === 0
              ? "front"
              : pos === 1
                ? "next"
                : pos === count - 1
                  ? "prev"
                  : "rest";
          const Preview = previews[`${component.id}/${v.id}`];
          return (
            <div
              key={v.id}
              className="sheet"
              data-role={role}
              inert={pos !== 0}
              aria-hidden={pos !== 0 || undefined}
            >
              {Preview && <Preview />}
            </div>
          );
        })}
      </div>
    </article>
  );
}

const DIRECTIONS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

function neighbor(from: HTMLElement, key: string) {
  const dir = DIRECTIONS[key];
  const track = from.parentElement;
  if (!dir || !track) return null;
  const a = from.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of track.querySelectorAll<HTMLElement>("[data-item]")) {
    if (el === from) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax;
    const dy = r.top + r.height / 2 - ay;
    const along = dx * dir[0] + dy * dir[1];
    if (along <= 1) continue;
    const across = Math.abs(dx * dir[1] - dy * dir[0]);
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

function Group({
  collectionId,
  group,
  components,
  onSource,
}: {
  collectionId: string;
  group: GalleryGroup;
  components: GalleryComponent[];
  onSource: OpenSource;
}) {
  const { viewportRef, trackRef, handlers, ...shelf } = useShelf();
  const groupRef = useRef<HTMLElement>(null);
  const style = useShowcaseStyle();
  const [active, setActive] = useState<Record<string, number>>({});

  useEffect(
    () =>
      onReveal((target) => {
        if (target.collection !== collectionId) return;
        const component = components.find((c) => c.id === target.component);
        if (!component) return;
        const index = Math.max(
          0,
          component.variants.findIndex((v) => v.id === target.variant),
        );
        setActive((current) => ({ ...current, [component.id]: index }));
        requestAnimationFrame(() => {
          const el = trackRef.current?.querySelector<HTMLElement>(
            `[data-item="${component.id}"]`,
          );
          if (!el) return;
          groupRef.current?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
          });
          el.focus({ preventScroll: true });
          fire(el);
        });
      }),
    [collectionId, components, trackRef],
  );

  return (
    <section
      ref={groupRef}
      className="group"
      aria-label={group.name}
      style={styleVars(style)}
      onKeyDown={(e) => {
        const from = e.target as HTMLElement;
        if (!from.matches("[data-item]") || !(e.key in DIRECTIONS)) return;
        e.preventDefault();
        neighbor(from, e.key)?.focus({ preventScroll: true });
      }}
    >
      <Reticle
        areaRef={groupRef}
        near={shelf.near}
        tone={toneOf(style.accent)}
      />
      <header className="group-head">
        <div className="group-title">
          <h3>
            {group.name}
            <span>{components.length}</span>
          </h3>
          <p>{group.description}</p>
        </div>
        {shelf.max > 0 && (
          <div className="shelf-nav">
            <button
              className="icon-btn"
              aria-label={`Scroll ${group.name} back`}
              disabled={shelf.x <= 0}
              onClick={() => shelf.step(-1)}
            >
              <Icon name="left" size={18} />
            </button>
            <button
              className="icon-btn"
              aria-label={`Scroll ${group.name} forward`}
              disabled={shelf.x >= shelf.max}
              onClick={() => shelf.step(1)}
            >
              <Icon name="right" size={18} />
            </button>
          </div>
        )}
      </header>

      <div
        ref={viewportRef}
        className={"shelf" + (shelf.dragging ? " dragging" : "")}
        {...handlers}
      >
        <i className="shelf-fade start" data-on={shelf.x > 0 || undefined} />
        <i
          className="shelf-fade end"
          data-on={shelf.x < shelf.max || undefined}
        />
        <div
          ref={trackRef}
          className="shelf-track"
          style={{ transform: `translate3d(${-shelf.x}px, 0, 0)` }}
        >
          {components.map((c) => (
            <Item
              key={c.id}
              collectionId={collectionId}
              component={c}
              active={active[c.id] ?? 0}
              onActive={(index) =>
                setActive((current) => ({ ...current, [c.id]: index }))
              }
              near={shelf.near === c.id}
              onSource={onSource}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Slide({
  collection,
  theme,
  onSource,
}: {
  collection: GalleryCollection;
  theme: Theme;
  onSource: OpenSource;
}) {
  const variants = collection.components.reduce(
    (n, c) => n + c.variants.length,
    0,
  );
  const deps = new Set(
    collection.components.flatMap((c) =>
      c.variants.flatMap((v) => v.dependencies.map((d) => d.name)),
    ),
  ).size;
  const groups = collection.groups.map((group) => ({
    group,
    components: collection.components.filter((c) => c.group === group.id),
  }));

  return (
    <div
      className="collection"
      style={
        {
          "--surface": theme.surface,
          "--stage-ink": theme.ink,
        } as CSSProperties
      }
    >
      <div className="collection-head">
        <div>
          <h2>{collection.name}</h2>
          <p>{theme.concept}</p>
        </div>
        <dl className="collection-stats">
          <div>
            <dt>Components</dt>
            <dd>{collection.components.length}</dd>
          </div>
          <div>
            <dt>Variants</dt>
            <dd>{variants}</dd>
          </div>
          <div>
            <dt>Dependencies</dt>
            <dd>{deps}</dd>
          </div>
        </dl>
      </div>
      {groups.map(({ group, components }) => (
        <Group
          key={group.id}
          collectionId={collection.id}
          group={group}
          components={components}
          onSource={onSource}
        />
      ))}
    </div>
  );
}
