"use client";

import { useState } from "react";
import "./InkButton.css";

const chapters = ["Continue reading", "Chapter two", "Chapter three"];

export default function UnderlineButton() {
  const [chapter, setChapter] = useState(0);
  return (
    <button
      type="button"
      className="ink-underline"
      onClick={() => setChapter((chapter + 1) % chapters.length)}
    >
      {chapters[chapter]}
      <span aria-hidden="true">→</span>
    </button>
  );
}
