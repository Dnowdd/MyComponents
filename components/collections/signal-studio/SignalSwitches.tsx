"use client";

import { useState } from "react";
import "./SignalSwitches.css";

export default function SignalSwitches() {
  const [active, setActive] = useState([true, false, true]);
  return (
    <div className="signal-switches">
      {["Overdrive", "Reverb", "Delay"].map((name, index) => (
        <button
          type="button"
          key={name}
          role="switch"
          aria-checked={active[index]}
          onClick={() =>
            setActive(
              active.map((state, channel) =>
                channel === index ? !state : state,
              ),
            )
          }
        >
          {name}
          <i aria-hidden="true">
            <b />
          </i>
        </button>
      ))}
    </div>
  );
}
