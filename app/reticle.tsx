"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export const FIRE_EVENT = "reticle-fire";

const SIZE = 30;
const PAD = 14;
const EDGE = 8;
const FIRE_MS = 460;
const TEXT_INPUT =
  "input:not([type=checkbox], [type=radio], [type=file], [type=button]), textarea";

const subscribeNever = () => () => {};

export default function Reticle({
  areaRef,
  near,
  tone,
}: {
  areaRef: RefObject<HTMLElement | null>;
  near: string | null;
  tone: string;
}) {
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const frameRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef(near);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    nearRef.current = near;
    syncRef.current();
  }, [near]);

  useEffect(() => {
    const area = areaRef.current;
    const frame = frameRef.current;
    const dot = dotRef.current;
    if (!area || !frame || !dot) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, inside: false };
    const box = { x: 0, y: 0, w: SIZE, h: SIZE };
    let raf = 0;
    let snap = true;
    let fireTimer: ReturnType<typeof setTimeout> | undefined;

    const targetRect = () => {
      const id = nearRef.current;
      const el = id
        ? area.querySelector<HTMLElement>(`[data-item="${id}"]`)
        : null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const a = area.getBoundingClientRect();
      const left = Math.max(r.left - PAD, a.left + EDGE);
      const right = Math.min(r.right + PAD, a.right - EDGE);
      const top = Math.max(r.top - PAD, a.top + EDGE);
      const bottom = Math.min(r.bottom + PAD, a.bottom - EDGE);
      return { x: left, y: top, w: right - left, h: bottom - top };
    };

    const tick = () => {
      const locked = targetRect();
      const target = locked ?? {
        x: pointer.x - SIZE / 2,
        y: pointer.y - SIZE / 2,
        w: SIZE,
        h: SIZE,
      };
      const k = calm || snap ? 1 : locked ? 0.2 : 0.32;
      snap = false;
      box.x += (target.x - box.x) * k;
      box.y += (target.y - box.y) * k;
      box.w += (target.w - box.w) * k;
      box.h += (target.h - box.h) * k;
      frame.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
      frame.style.width = `${box.w}px`;
      frame.style.height = `${box.h}px`;
      frame.toggleAttribute("data-locked", !!locked);
      frame.toggleAttribute(
        "data-veiled",
        area.querySelector('[aria-expanded="true"]') !== null,
      );
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      const running = pointer.inside || nearRef.current !== null;
      area.toggleAttribute("data-cursor", pointer.inside);
      dot.toggleAttribute("data-on", pointer.inside);
      frame.toggleAttribute("data-on", running);
      if (running && !raf) {
        raf = requestAnimationFrame(tick);
      }
      if (!running && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        snap = true;
      }
    };
    syncRef.current = sync;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      const a = area.getBoundingClientRect();
      const inside =
        e.clientX >= a.left &&
        e.clientX <= a.right &&
        e.clientY >= a.top &&
        e.clientY <= a.bottom;
      dot.toggleAttribute(
        "data-hidden",
        (e.target as Element).closest(TEXT_INPUT) !== null,
      );
      if (inside !== pointer.inside) {
        pointer.inside = inside;
        sync();
      }
    };
    const onLeave = () => {
      pointer.inside = false;
      sync();
    };
    const onDown = () => frame.setAttribute("data-pressed", "");
    const onUp = () => frame.removeAttribute("data-pressed");
    const onFire = () => {
      frame.removeAttribute("data-fire");
      void frame.offsetWidth;
      frame.setAttribute("data-fire", "");
      clearTimeout(fireTimer);
      fireTimer = setTimeout(() => frame.removeAttribute("data-fire"), FIRE_MS);
    };

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointerdown", onDown);
    area.addEventListener(FIRE_EVENT, onFire);
    window.addEventListener("pointerup", onUp);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fireTimer);
      syncRef.current = () => {};
      area.removeAttribute("data-cursor");
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener(FIRE_EVENT, onFire);
      window.removeEventListener("pointerup", onUp);
    };
  }, [areaRef, mounted]);

  if (!mounted) return null;
  return createPortal(
    <>
      <div
        ref={frameRef}
        className="reticle"
        style={{ "--tone": tone } as CSSProperties}
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
        <i />
      </div>
      <div
        ref={dotRef}
        className="reticle-dot"
        style={{ "--tone": tone } as CSSProperties}
        aria-hidden="true"
      />
    </>,
    document.body,
  );
}
