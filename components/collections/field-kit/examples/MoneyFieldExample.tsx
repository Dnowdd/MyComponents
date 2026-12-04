"use client";

import { useState } from "react";

import { MoneyField } from "../ui/number-field";

export default function MoneyFieldExample() {
  const [amount, setAmount] = useState("");
  return (
    <MoneyField
      label="Amount"
      value={amount}
      onValueChange={setAmount}
      hint={
        amount ? `Stored as "${amount}"` : "Type digits or paste any amount."
      }
      required
    />
  );
}
