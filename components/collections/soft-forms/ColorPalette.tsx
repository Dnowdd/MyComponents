"use client";

import { useState } from "react";
import "./ColorPalette.css";

const colors = [
  { name: "Lilac", value: "#ccacf6" },
  { name: "Peach", value: "#faaf97" },
  { name: "Butter", value: "#f5da87" },
  { name: "Sage", value: "#b6d99d" },
];

export default function ColorPalette() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="soft-palette">
      <div role="group" aria-label="Color palette">
        {colors.map(({ name, value }, index) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={index === selected}
            style={{ background: value }}
            onClick={() => setSelected(index)}
          >
            {index === selected ? "✓" : ""}
          </button>
        ))}
      </div>
      <output aria-live="polite">{colors[selected].name}</output>
    </div>
  );
}
