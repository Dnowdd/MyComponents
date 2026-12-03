"use client";

import { useState } from "react";
import "./PageTurner.css";

const entries = ["On noticing", "A quiet room", "Margin notes", "The long way"];

export default function PageTurner() {
  const [page, setPage] = useState(0);
  return (
    <div className="paper-turner">
      <div>
        <span>Field journal</span>
        <output>
          {page + 1} / {entries.length}
        </output>
      </div>
      <strong>{entries[page]}</strong>
      <nav aria-label="Journal pages">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page === entries.length - 1}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
