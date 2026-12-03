"use client";

import { useState } from "react";
import "./InkButton.css";

export default function StampButton() {
  const [approved, setApproved] = useState(false);
  return (
    <button
      type="button"
      className="ink-stamp"
      aria-pressed={approved}
      onClick={() => setApproved(!approved)}
    >
      {approved ? "Approved" : "Approve"}
    </button>
  );
}
