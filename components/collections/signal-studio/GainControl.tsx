"use client";

import { useState, type CSSProperties } from "react";
import "./GainControl.css";

export default function GainControl() {
  const [gain, setGain] = useState(6);
  const position = (gain + 24) / 36;
  const value = (gain > 0 ? "+" : "") + gain.toFixed(1);

  return (
    <div
      className="gain-control"
      style={{ "--position": position * 270 + "deg" } as CSSProperties}
    >
      <div className="gain-dial">
        <div className="gain-arc" />
        <div className="gain-knob">
          <i />
        </div>
        <input
          type="range"
          aria-label="Gain"
          aria-valuetext={value + " decibels"}
          min="-24"
          max="12"
          step="0.5"
          value={gain}
          onChange={(event) => setGain(Number(event.target.value))}
        />
      </div>
      <output>
        {value} <small>dB</small>
      </output>
    </div>
  );
}
