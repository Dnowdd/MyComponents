import type { CSSProperties } from "react";

const paths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5m-4-13-2 16",
  plug: "m7 14 3 3m-5 2 4-4m0-3 6-6 4 4-6 6a3 3 0 0 1-4-4Zm6-6 3-3m1 7 3-3",
  close: "m6 6 12 12M18 6 6 18",
  copy: "M8 8h12v13H8z M16 5V3H3v14h2",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5",
  check: "m4 12 5 5L20 6",
  wave: "M2 12h3l3-7 4 14 4-12 3 5h3",
  down: "m6 9 6 6 6-6",
  file: "M5 3h9l5 5v13H5z M14 3v6h5",
  package:
    "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9m0-9L4 7.5m4-2.3 8 4.6",
  terminal: "m5 8 4 4-4 4m6 1h8",
  download: "M12 4v11m-5-5 5 5 5-5M5 20h14",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1m2 3.7a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z",
  palette:
    "M12 3a9 9 0 0 0 0 18c1 0 1.6-.7 1.6-1.5 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.5 1.6-1.5h1.8A5 5 0 0 0 21 11c0-4.4-4-8-9-8Z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01",
};
export function Icon({
  name,
  size = 16,
  style,
}: {
  name: keyof typeof paths;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#3355ff" />
      <rect x="10" y="10" width="9" height="9" rx="2.5" fill="#f3f3f8" />
      <rect x="21" y="10" width="9" height="9" rx="2.5" fill="#c4d1ff" />
      <rect x="10" y="21" width="9" height="9" rx="2.5" fill="#f1c9f7" />
      <circle cx="25.5" cy="25.5" r="4.5" fill="#fcc4ad" />
    </svg>
  );
}
