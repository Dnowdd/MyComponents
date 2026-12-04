"use client";

import { useState } from "react";

import { FileField } from "../ui/file-field";

export default function FileFieldDropzone() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileField
      label="Upload receipts"
      variant="dropzone"
      files={files}
      onFilesChange={setFiles}
      accept=".pdf,image/*"
      multiple
      maxSizeMb={5}
    />
  );
}
