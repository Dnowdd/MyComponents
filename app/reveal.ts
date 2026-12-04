export type Target = {
  collection: string;
  component?: string;
  variant?: string;
};

export function parseHash(hash: string): Target {
  const [collection = "", component, variant] = hash
    .replace(/^#/, "")
    .split("/")
    .map((part) => decodeURIComponent(part));
  return {
    collection,
    component: component || undefined,
    variant: variant || undefined,
  };
}

export const targetHash = (target: Target) =>
  [target.collection, target.component, target.variant]
    .filter((part): part is string => !!part)
    .map(encodeURIComponent)
    .join("/");

export const targetUrl = (target: Target) =>
  `${window.location.origin}${window.location.pathname}#${targetHash(target)}`;

const listeners = new Set<(target: Target) => void>();

export function onReveal(listener: (target: Target) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function reveal(target: Target) {
  listeners.forEach((listener) => listener(target));
}

export function goTo(target: Target) {
  const hash = targetHash(target);
  if (window.location.hash.slice(1) === hash) reveal(target);
  else window.location.hash = hash;
}
