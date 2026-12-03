"use client";

import { useState } from "react";
import "./StepSequencer.css";

export default function StepSequencer() {
  const [steps, setSteps] = useState([
    true,
    false,
    false,
    true,
    false,
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    true,
    false,
    false,
    true,
  ]);
  return (
    <div className="step-sequencer">
      {["Kick", "Hat"].map((name, row) => (
        <div key={name}>
          <span>{name}</span>
          {steps.slice(row * 8, row * 8 + 8).map((on, column) => (
            <button
              key={column}
              type="button"
              aria-label={name + ", step " + (column + 1)}
              aria-pressed={on}
              onClick={() =>
                setSteps(
                  steps.map((value, index) =>
                    index === row * 8 + column ? !value : value,
                  ),
                )
              }
            />
          ))}
        </div>
      ))}
      <div className="step-numbers" aria-hidden="true">
        <span />
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index}>{index + 1}</span>
        ))}
      </div>
    </div>
  );
}
