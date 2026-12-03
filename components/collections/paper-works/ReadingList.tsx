"use client";

import { useState } from "react";
import "./ReadingList.css";

export default function ReadingList() {
  const [read, setRead] = useState([true, false, false]);
  return (
    <fieldset className="paper-reading-list">
      <legend>Reading list</legend>
      {["Ways of Seeing", "The Creative Act", "On Writing"].map(
        (title, index) => (
          <label key={title}>
            <input
              type="checkbox"
              checked={read[index]}
              onChange={() =>
                setRead(
                  read.map((value, item) => (index === item ? !value : value)),
                )
              }
            />
            <span>{title}</span>
          </label>
        ),
      )}
    </fieldset>
  );
}
