import { type RefObject, useEffect, useEffectEvent } from "react";
import type { Transition, Variants } from "motion/react";

export type ClassValue = string | false | null | undefined;

export const cn = (...classes: ClassValue[]): string =>
  classes.filter(Boolean).join(" ");

export const DURATION = {
  fast: 0.15,
  base: 0.2,
  slow: 0.3,
} as const;

export const EASE = {
  outExpo: [0.16, 1, 0.3, 1],
  inOut: [0.4, 0, 0.2, 1],
} as const;

export const TRANSITION = {
  fast: { duration: DURATION.fast, ease: EASE.outExpo },
  base: { duration: DURATION.base, ease: EASE.outExpo },
  slow: { duration: DURATION.slow, ease: EASE.outExpo },
} as const satisfies Record<string, Transition>;

export const SPRING = {
  snappy: { type: "spring", stiffness: 520, damping: 40, mass: 0.8 },
  smooth: { type: "spring", visualDuration: DURATION.slow, bounce: 0 },
  bouncy: { type: "spring", visualDuration: DURATION.slow, bounce: 0.25 },
} as const satisfies Record<string, Transition>;

export const slideUp = {
  hidden: { opacity: 0, y: 8, transition: TRANSITION.fast },
  visible: { opacity: 1, y: 0, transition: TRANSITION.base },
} as const satisfies Variants;

export const slideDown = {
  hidden: { opacity: 0, y: -6, transition: TRANSITION.fast },
  visible: { opacity: 1, y: 0, transition: TRANSITION.base },
} as const satisfies Variants;

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96, transition: TRANSITION.fast },
  visible: { opacity: 1, scale: 1, transition: TRANSITION.base },
} as const satisfies Variants;

export const useDismiss = (
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: () => void,
) => {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) dismiss();
    };
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [open, ref]);
};
