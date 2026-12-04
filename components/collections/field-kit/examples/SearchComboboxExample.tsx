"use client";

import { useState } from "react";
import { FileTextIcon, PlusIcon, UserIcon } from "lucide-react";

import { SearchCombobox, type SearchSection } from "../ui/search-combobox";

const CLIENTS = ["Acme Ltda.", "Bravo Foods", "Casa Verde", "Delta Tech"];

export default function SearchComboboxExample() {
  const [query, setQuery] = useState("");
  const [last, setLast] = useState("");
  const needle = query.trim().toLowerCase();

  const sections: SearchSection[] = [
    {
      id: "clients",
      title: "Clients",
      items: CLIENTS.filter((name) => name.toLowerCase().includes(needle)).map(
        (name) => ({
          id: name,
          label: name,
          description: "Client",
          icon: <UserIcon size={16} />,
          onSelect: () => setLast(name),
        }),
      ),
    },
    {
      id: "actions",
      title: "Actions",
      items: [
        {
          id: "new-invoice",
          label: "New invoice",
          icon: <FileTextIcon size={16} />,
          shortcut: ["mod", "i"],
          onSelect: () => setLast("New invoice"),
        },
        {
          id: "new-client",
          label: "New client",
          icon: <PlusIcon size={16} />,
          onSelect: () => setLast("New client"),
        },
      ].filter((item) => item.label.toLowerCase().includes(needle)),
    },
  ];

  return (
    <div className="grid gap-2">
      <SearchCombobox
        label="Search"
        query={query}
        onQueryChange={setQuery}
        sections={sections}
        shortcut={false}
      />
      <p className="text-caption text-muted" aria-live="polite">
        {last ? `Selected: ${last}` : "Focus the field to see suggestions."}
      </p>
    </div>
  );
}
