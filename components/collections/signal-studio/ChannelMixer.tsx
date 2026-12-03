"use client";

import { useState } from "react";
import "./ChannelMixer.css";

export default function ChannelMixer() {
  const [levels, setLevels] = useState([76, 48, 64]);
  return (
    <div className="channel-mixer">
      {levels.map((level, index) => (
        <label key={index}>
          <span>CH {String(index + 1).padStart(2, "0")}</span>
          <input
            aria-label={"Channel " + (index + 1)}
            aria-valuetext={level + " percent"}
            type="range"
            min="0"
            max="100"
            value={level}
            style={{
              background: `linear-gradient(to right,#bced79 ${level}%,#373b32 ${level}%)`,
            }}
            onChange={(event) =>
              setLevels(
                levels.map((value, channel) =>
                  channel === index ? Number(event.target.value) : value,
                ),
              )
            }
          />
          <output>{level}%</output>
        </label>
      ))}
    </div>
  );
}
