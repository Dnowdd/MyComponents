"use client";

import { useState, type CSSProperties } from "react";
import "./FrequencyAnalyzer.css";

const levels = [
  3, 4, 6, 5, 8, 11, 9, 12, 10, 14, 15, 12, 11, 10, 14, 17, 19, 15, 13, 16, 14,
  11, 12, 15, 13, 11, 10, 8, 10, 12, 9, 8, 6, 7, 9, 7, 4, 5, 3, 2,
];

export default function FrequencyAnalyzer() {
  const [live, setLive] = useState(true);
  return (
    <div className="frequency-analyzer">
      <div className="frequency-header">
        <span>SPECTRUM</span>
        <button
          type="button"
          aria-label={live ? "Pause analyzer" : "Resume analyzer"}
          aria-pressed={live}
          onClick={() => setLive(!live)}
        >
          <i data-live={live} />
          {live ? "LIVE" : "PAUSED"}
        </button>
      </div>
      <div className="frequency-bars" aria-hidden="true">
        {levels.map((level, index) => (
          <i
            key={index}
            style={
              {
                "--height": level * 3 + "px",
                animationDelay: -(index % 11) * 0.19 + "s",
                animationDuration: 1.1 + (index % 7) * 0.12 + "s",
                animationPlayState: live ? "running" : "paused",
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="frequency-axis">
        <span>20 Hz</span>
        <span>1 kHz</span>
        <span>20 kHz</span>
      </div>
    </div>
  );
}
