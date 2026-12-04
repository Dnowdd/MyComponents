"use client";

import { useState } from "react";

import { FileField } from "../ui/file-field";

export default function FileFieldInline() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileField
      label="Attach a file"
      variant="inline"
      files={files}
      onFilesChange={setFiles}
      accept=".pdf,image/*"
      multiple
      maxSizeMb={5}
    />
  );
}
