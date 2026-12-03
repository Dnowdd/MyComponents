"use client";

import { useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import "./PillTabs.css";

const tabs = ["Today", "Week", "Month"];

export default function PillTabs() {
  const id = useId();
  const [active, setActive] = useState(tabs[0]);
  return (
    <LayoutGroup id={id}>
      <div className="pill-tabs" role="tablist" aria-label="Range">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
          >
            {active === tab && (
              <motion.span
                layoutId="indicator"
                className="pill-tabs-indicator"
                transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
              />
            )}
            <span className="pill-tabs-label">{tab}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
