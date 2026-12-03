"use client";

import { useState } from "react";
import "./MoodSelector.css";

const moods = ["Low", "Steady", "Bright"];
const mouths = ["M7 16q5-6 10 0", "M7 15h10", "M7 14q5 7 10 0"];

export default function MoodSelector() {
  const [mood, setMood] = useState(2);
  return (
    <div className="mood-selector" role="group" aria-label="Mood">
      {moods.map((name, index) => (
        <button
          type="button"
          key={name}
          aria-pressed={index === mood}
          onClick={() => setMood(index)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="8" cy="9" r="1" />
            <circle cx="16" cy="9" r="1" />
            <path d={mouths[index]} />
          </svg>
          {name}
        </button>
      ))}
    </div>
  );
}
