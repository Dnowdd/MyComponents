"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

const NEAR_PX = 48;
const DRAG_PX = 6;
const NO_DRAG =
  "input, textarea, select, button, a, label, [role=listbox], [role=option], [role=dialog], [contenteditable=true]";
const OWN_WHEEL = "[role=listbox], textarea, .style-menu";

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

export function useShelf() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [x, setXState] = useState(0);
  const [size, setSize] = useState({ max: 0, ratio: 1 });
  const [dragging, setDragging] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const xRef = useRef(0);
  const maxRef = useRef(0);
  const drag = useRef<{
    start: number;
    x: number;
    id: number;
    moved: boolean;
  } | null>(null);
  const swallowClick = useRef(false);

  const setX = useCallback((next: number) => {
    const value = clamp(next, maxRef.current);
    xRef.current = value;
    setXState(value);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const measure = () => {
      const edge = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
      const content = track.offsetWidth + edge * 2;
      const max = Math.max(0, content - viewport.clientWidth);
      maxRef.current = max;
      setSize({ max, ratio: Math.min(1, viewport.clientWidth / content) });
      if (xRef.current > max) setX(max);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, [setX]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || (e.target as Element).closest(OWN_WHEEL)) return;
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const next = clamp(xRef.current + delta, maxRef.current);
      if (next === xRef.current) return;
      e.preventDefault();
      setNear(null);
      setX(next);
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [setX]);

  const findNear = useCallback((e: PointerEvent<HTMLElement>) => {
    const own = (e.target as Element).closest<HTMLElement>("[data-item]");
    if (own) return own.dataset.item ?? null;
    let best: string | null = null;
    let bestDistance = NEAR_PX;
    for (const el of trackRef.current?.querySelectorAll<HTMLElement>(
      "[data-item]",
    ) ?? []) {
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = el.dataset.item ?? null;
      }
    }
    return best;
  }, []);

  const step = useCallback(
    (direction: 1 | -1) => {
      const width = viewportRef.current?.clientWidth ?? 0;
      setNear(null);
      setX(xRef.current + direction * width * 0.7);
    },
    [setX],
  );

  const handlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.button !== 0 || (e.target as Element).closest(NO_DRAG)) return;
      drag.current = {
        start: e.clientX,
        x: xRef.current,
        id: e.pointerId,
        moved: false,
      };
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType !== "touch" && !drag.current?.moved) {
        const id = findNear(e);
        setNear((current) => (current === id ? current : id));
      }
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.start;
      if (!d.moved) {
        if (Math.abs(dx) < DRAG_PX) return;
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        setNear(null);
      }
      setX(d.x - dx);
    },
    onPointerUp() {
      if (drag.current?.moved) swallowClick.current = true;
      drag.current = null;
      setDragging(false);
    },
    onPointerCancel() {
      drag.current = null;
      setDragging(false);
    },
    onPointerLeave(e: PointerEvent<HTMLDivElement>) {
      if (!drag.current && e.pointerType !== "touch") setNear(null);
    },
    onClickCapture(e: MouseEvent<HTMLDivElement>) {
      if (!swallowClick.current) return;
      swallowClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
    onFocus(e: FocusEvent<HTMLDivElement>) {
      const viewport = viewportRef.current;
      const item = (e.target as Element).closest<HTMLElement>("[data-item]");
      if (!viewport || !item) return;
      const id = item.dataset.item ?? null;
      setNear((current) => (current === id ? current : id));
      const edge = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
      const v = viewport.getBoundingClientRect();
      const r = item.getBoundingClientRect();
      if (r.left < v.left + edge) setX(xRef.current - (v.left + edge - r.left));
      else if (r.right > v.right - edge)
        setX(xRef.current + r.right - (v.right - edge));
    },
    onBlur(e: FocusEvent<HTMLDivElement>) {
      const next = e.relatedTarget as Node | null;
      if (!next || !e.currentTarget.contains(next)) setNear(null);
    },
  };

  return {
    viewportRef,
    trackRef,
    x,
    max: size.max,
    ratio: size.ratio,
    dragging,
    near,
    step,
    handlers,
  };
}
