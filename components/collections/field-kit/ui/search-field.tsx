"use client";

import { SearchIcon } from "lucide-react";

import { TextField, type TextFieldProps } from "./text-field";

type SearchFieldProps = Omit<
  TextFieldProps,
  "label" | "type" | "preset" | "leadingIcon" | "clearable" | "onValueChange"
> & {
  label?: string;
  onValueChange: (value: string) => void;
};

const SearchField = ({
  label = "Search",
  onValueChange,
  ...props
}: SearchFieldProps) => (
  <TextField
    {...props}
    label={label}
    type="search"
    role="searchbox"
    enterKeyHint="search"
    autoComplete="off"
    leadingIcon={<SearchIcon size={16} />}
    clearable
    onValueChange={onValueChange}
    inputClassName="[&::-webkit-search-cancel-button]:hidden"
  />
);

export { SearchField };
