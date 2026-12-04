"use client";

import { useState } from "react";

import { EMPTY_PHONE, PhoneField, toE164 } from "../ui/phone-field";

export default function PhoneFieldExample() {
  const [phone, setPhone] = useState(EMPTY_PHONE);
  return (
    <PhoneField
      label="Mobile phone"
      value={phone}
      onValueChange={setPhone}
      hint={
        phone.number
          ? `Saved as ${toE164(phone)}`
          : "Pick a country, then type the number."
      }
    />
  );
}
