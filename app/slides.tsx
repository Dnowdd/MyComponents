"use client";

import { useState, type CSSProperties } from "react";
import { previews } from "@/components/catalog";
import type { GalleryCollection, GalleryComponent } from "@/lib/gallery";
import type { Theme } from "@/lib/themes";
import { Icon } from "./icons";

export type OpenSource = (component: GalleryComponent, variantId: string) => void;

const pad = (n: number) => String(n).padStart(2, "0");

function Card({
  component,
  index,
  onSource,
}: {
  component: GalleryComponent;
  index: number;
  onSource: OpenSource;
}) {
  const [variantId, setVariantId] = useState(component.variants[0].id);
  const variant =
    component.variants.find((v) => v.id === variantId) ??
    component.variants[0];
  const Preview = previews[`${component.id}/${variant.id}`];
  const multi = component.variants.length > 1;

  return (
    <article className="card">
      <div className="card-label">
        <span className="card-index">{pad(index + 1)}</span>
        <span>{component.category}</span>
        {multi && (
          <span className="card-count">{component.variants.length} variants</span>
        )}
      </div>
      <div className="card-stage">{Preview && <Preview key={variant.id} />}</div>
      <div className="card-info">
        <h3>{component.name}</h3>
        <p>{component.description}</p>
      </div>
      <div className="card-actions">
        {multi && (
          <div className="seg" role="tablist" aria-label={component.name + " variant"}>
            {component.variants.map((v) => (
              <button
                key={v.id}
                role="tab"
                aria-selected={v.id === variant.id}
                onClick={() => setVariantId(v.id)}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}
        {variant.dependencies.map((d) => (
          <span className="dep-chip" key={d.name} title={`Requires ${d.name} ${d.version}`}>
            <Icon name="package" size={12} />
            {d.name}
          </span>
        ))}
        <button
          className="code-btn"
          aria-label={`View code for ${component.name}${multi ? ` (${variant.name})` : ""}`}
          onClick={() => onSource(component, variant.id)}
        >
          <Icon name="code" size={14} />
          <span>Code</span>
        </button>
      </div>
    </article>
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
  const variants = collection.components.reduce((n, c) => n + c.variants.length, 0);
  const deps = new Set(
    collection.components.flatMap((c) =>
      c.variants.flatMap((v) => v.dependencies.map((d) => d.name)),
    ),
  ).size;

  return (
    <div
      className="collection"
      style={{ "--accent": theme.accent, "--surface": theme.surface } as CSSProperties}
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
      <div className="cards">
        {collection.components.map((c, i) => (
          <Card key={c.id} component={c} index={i} onSource={onSource} />
        ))}
      </div>
    </div>
  );
}
