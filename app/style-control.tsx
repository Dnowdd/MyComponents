"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CopyButton } from "./dialogs";
import { Icon } from "./icons";
import {
  ACCENTS,
  CORNERS,
  DEFAULT_STYLE,
  isDefaultStyle,
  setShowcaseStyle,
  styleCss,
  swatchOf,
  useShowcaseStyle,
} from "./showcase-style";

export default function StyleControl() {
  const style = useShowcaseStyle();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const changed = !isDefaultStyle(style);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="style-control" ref={ref}>
      <button
        className="theme-btn"
        aria-expanded={open}
        aria-label="Component style"
        title="Component style"
        onClick={() => setOpen(!open)}
      >
        <span
          className="style-orb"
          style={{ "--swatch": swatchOf(style.accent) } as CSSProperties}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="style-menu" role="group" aria-label="Component style">
          <span className="style-label">Accent</span>
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                className="swatch"
                aria-pressed={style.accent === a.id}
                aria-label={a.name}
                title={a.name}
                style={{ "--swatch": swatchOf(a.id) } as CSSProperties}
                onClick={() => setShowcaseStyle({ ...style, accent: a.id })}
              />
            ))}
          </div>
          <span className="style-label">Corners</span>
          <div className="seg corners">
            {CORNERS.map((c) => (
              <button
                key={c.id}
                aria-pressed={style.corners === c.id}
                onClick={() => setShowcaseStyle({ ...style, corners: c.id })}
              >
                {c.name}
              </button>
            ))}
          </div>
          <p className="style-note">
            Applies to every component, in light and dark. Paste the CSS after
            the theme tokens in your global CSS.
          </p>
          <div className="style-actions">
            {changed && (
              <button
                className="text-btn"
                onClick={() => setShowcaseStyle(DEFAULT_STYLE)}
              >
                <Icon name="close" size={12} />
                Reset
              </button>
            )}
            <CopyButton value={styleCss(style)} label="Copy theme CSS" />
          </div>
        </div>
      )}
    </div>
  );
}
