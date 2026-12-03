"use client";

import { useState } from "react";
import "./IndexTabs.css";

const tabs = [
  ["Places", "A walk through Kyoto"],
  ["People", "In the print studio"],
  ["Notes", "A week of small things"],
];

export default function IndexTabs() {
  const [tab, setTab] = useState(0);
  return (
    <div className="paper-index">
      <div role="group" aria-label="Index sections">
        {tabs.map(([name], index) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === index}
            onClick={() => setTab(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <output aria-live="polite">{tabs[tab][1]}</output>
    </div>
  );
}
