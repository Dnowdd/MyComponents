"use client";

import { SearchIcon } from "lucide-react";

import { TextField, type TextFieldProps } from "./text-field";

type SearchFieldProps = Omit<
  TextFieldProps,
  "label" | "type" | "leadingIcon" | "clearable" | "onValueChange"
> & {
  label?: string;
  onChange: (value: string) => void;
};

const SearchField = ({
  label = "Search",
  onChange,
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
    onValueChange={onChange}
    inputClassName="[&::-webkit-search-cancel-button]:hidden"
  />
);

export { SearchField };
