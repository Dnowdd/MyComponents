"use client";

import { useEffect, useState } from "react";
import "./Transport.css";

export default function Transport() {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setSeconds((value) => value + 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <div className="studio-transport">
      <output aria-label="Playback time">
        {String(Math.floor(seconds / 60)).padStart(2, "0")}:
        {String(seconds % 60).padStart(2, "0")}
      </output>
      <div>
        <button
          type="button"
          aria-label="Rewind to start"
          onClick={() => setSeconds(0)}
        >
          <svg viewBox="0 0 24 24">
            <path d="M5 5h2v14H5zm13 0v14L8 12z" />
          </svg>
        </button>
        <button
          type="button"
          className="transport-play"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying(!playing)}
        >
          <svg viewBox="0 0 24 24">
            <path d={playing ? "M6 5h4v14H6zm8 0h4v14h-4z" : "M7 4v16l13-8z"} />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Stop"
          onClick={() => {
            setPlaying(false);
            setSeconds(0);
          }}
        >
          <svg viewBox="0 0 24 24">
            <rect x="5" y="5" width="14" height="14" rx="1" />
          </svg>
        </button>
      </div>
    </div>
  );
}
