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
  link: "m8 16-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0",
  package: "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9m0-9L4 7.5m4-2.3 8 4.6",
  terminal: "m5 8 4 4-4 4m6 1h8",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z",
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
    <svg
      className="logo"
      width="30"
      height="30"
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <rect className="logo-bg" width="40" height="40" rx="11" />
      <path
        className="logo-bars"
        d="M9 18v7m5-13v18m6-22v18m6-13v19m5-16v7"
        fill="none"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
