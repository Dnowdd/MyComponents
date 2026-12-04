"use client";

import { useState } from "react";

import { AddressFields, EMPTY_ADDRESS } from "../ui/address-fields";

export default function AddressFieldsExample() {
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <AddressFields
        value={address}
        onChange={(patch) =>
          setAddress((current) => ({ ...current, ...patch }))
        }
      />
    </div>
  );
}
