"use client";

import { useState } from "react";
import {
  BanknoteIcon,
  CreditCardIcon,
  QrCodeIcon,
  ReceiptIcon,
} from "lucide-react";

import { SelectField, type SelectFieldOption } from "../ui/select-field";

const METHODS: SelectFieldOption[] = [
  {
    value: "pix",
    label: "Pix",
    description: "Instant transfer",
    icon: <QrCodeIcon size={16} />,
  },
  {
    value: "card",
    label: "Credit card",
    description: "Up to 12 installments",
    icon: <CreditCardIcon size={16} />,
  },
  {
    value: "boleto",
    label: "Boleto",
    description: "Clears in 1–3 days",
    icon: <ReceiptIcon size={16} />,
  },
  { value: "cash", label: "Cash", icon: <BanknoteIcon size={16} /> },
];

export default function SelectFieldIcons() {
  const [value, setValue] = useState<string | null>("pix");
  return (
    <SelectField
      label="Payment method"
      options={METHODS}
      value={value}
      onValueChange={setValue}
    />
  );
}
