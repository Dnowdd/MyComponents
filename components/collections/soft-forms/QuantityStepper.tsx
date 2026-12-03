"use client";

import { useState, type CSSProperties } from "react";

const frame: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 18,
  border: "1px solid #dfcdec",
  background: "#fdf8ff",
  borderRadius: 32,
  padding: 7,
  color: "#543965",
  boxShadow: "0 4px 0 #baa2c744",
};

const button: CSSProperties = {
  font: "24px/1 system-ui, sans-serif",
  color: "inherit",
  background: "#ead6f5",
  border: 0,
  borderRadius: "50%",
  height: 36,
  width: 36,
  cursor: "pointer",
};

export default function QuantityStepper() {
  const [count, setCount] = useState(2);
  return (
    <div style={frame}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={count === 1}
        style={{ ...button, opacity: count === 1 ? 0.45 : 1 }}
        onClick={() => setCount(count - 1)}
      >
        −
      </button>
      <output
        aria-live="polite"
        style={{
          minWidth: "1em",
          textAlign: "center",
          font: "600 21px/1 system-ui, sans-serif",
        }}
      >
        {count}
      </output>
      <button
        type="button"
        aria-label="Increase quantity"
        style={button}
        onClick={() => setCount(count + 1)}
      >
        +
      </button>
    </div>
  );
}
