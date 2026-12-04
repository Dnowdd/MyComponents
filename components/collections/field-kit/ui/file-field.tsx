"use client";

import { type DragEvent, useId, useRef, useState } from "react";
import { FileTextIcon, PlusIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn, slideUp } from "../lib/kit";
import {
  FieldMessage,
  ICON_BUTTON,
  type FieldBaseProps,
  useShake,
} from "./field";

interface FileFieldProps extends Omit<
  FieldBaseProps,
  "valid" | "readOnly" | "tooltip"
> {
  files: File[];
  onFilesChange: (files: File[]) => void;
  variant?: "inline" | "dropzone";
  accept?: string;
  multiple?: boolean;
  maxSizeMb?: number;
}

const formatSize = (bytes: number): string =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const fileKey = (file: File): string =>
  `${file.name}-${file.size}-${file.lastModified}`;

const isAccepted = (file: File, accept: string | undefined): boolean => {
  const tokens = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) =>
    token.startsWith(".")
      ? name.endsWith(token)
      : token.endsWith("/*")
        ? type.startsWith(token.slice(0, -1))
        : type === token,
  );
};

const hasFilePayload = (event: DragEvent<HTMLElement>): boolean =>
  Array.from(event.dataTransfer.types).includes("Files");

const FileField = ({
  files,
  onFilesChange,
  variant = "inline",
  accept,
  multiple = false,
  maxSizeMb = 10,
  label,
  hint,
  error,
  required,
  disabled = false,
  shakeKey = 0,
  className,
}: FileFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<string | null>(null);
  const shownError = error ?? rejected;
  const shakeRef = useShake<HTMLDivElement>(
    shownError ? `${shownError}|${shakeKey}` : null,
  );
  const hasFiles = files.length > 0;
  const action = hasFiles
    ? multiple
      ? "Add another file"
      : "Replace file"
    : label;

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || disabled) return;
    const limit = maxSizeMb * 1024 * 1024;
    const known = new Set(multiple ? files.map(fileKey) : []);
    const accepted: File[] = [];
    let problem: string | null = null;
    let skipped = 0;

    for (const file of incoming) {
      const reason = !isAccepted(file, accept)
        ? `"${file.name}" is not an accepted file type.`
        : file.size > limit
          ? `"${file.name}" is over ${maxSizeMb} MB.`
          : null;
      if (reason) {
        problem ??= reason;
        skipped += 1;
      } else if (!known.has(fileKey(file))) {
        known.add(fileKey(file));
        accepted.push(file);
      }
    }

    setRejected(
      problem && skipped > 1
        ? `${problem} (${skipped - 1} more skipped)`
        : problem,
    );
    if (accepted.length)
      onFilesChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    if (!hasFilePayload(event)) return;
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const dragProps = {
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (!hasFilePayload(event)) return;
      event.preventDefault();
      if (!disabled) setDragging(true);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (
        event.relatedTarget instanceof Node &&
        event.currentTarget.contains(event.relatedTarget)
      )
        return;
      setDragging(false);
    },
    onDrop: handleDrop,
  };

  const tone = disabled
    ? "cursor-not-allowed border-line bg-surface-hover text-subtle"
    : shownError
      ? "border-danger bg-surface text-danger-strong"
      : dragging
        ? "border-brand bg-brand-soft text-brand"
        : "border-line-strong bg-surface text-strong hover:border-line-hover hover:bg-surface-muted";

  return (
    <div className={cn("grid content-start", className)}>
      <motion.div ref={shakeRef}>
        <label
          htmlFor={id}
          {...dragProps}
          className={cn(
            "group/drop relative flex cursor-pointer rounded-md border shadow-xs transition-[background-color,border-color,color] duration-fast has-[:focus-visible]:shadow-focus",
            variant === "dropzone"
              ? "min-h-36 flex-col items-center justify-center gap-2 border-dashed p-6 text-center"
              : "min-h-11 items-center justify-between gap-3 px-3.5 text-sm",
            tone,
          )}
        >
          <input
            ref={inputRef}
            id={id}
            type="file"
            className="sr-only"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            aria-label={hasFiles ? `${label}: ${action}` : undefined}
            aria-invalid={shownError ? true : undefined}
            aria-required={required || undefined}
            aria-describedby={shownError ? errorId : hint ? hintId : undefined}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              inputRef.current?.click();
            }}
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          {variant === "dropzone" ? (
            <>
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-full transition-transform duration-base ease-out-expo group-hover/drop:scale-105 motion-reduce:transition-none",
                  disabled
                    ? "bg-line text-subtle"
                    : "bg-brand text-on-brand shadow-md shadow-brand/30",
                  dragging && "scale-110",
                )}
                aria-hidden="true"
              >
                {dragging ? (
                  <UploadCloudIcon size={20} />
                ) : (
                  <PlusIcon size={20} />
                )}
              </span>
              <span className="text-sm font-medium">
                {dragging ? "Drop to upload" : action}
                {required && !dragging && (
                  <span className="text-danger" aria-hidden="true">
                    {" "}
                    *
                  </span>
                )}
              </span>
              <span className="text-caption text-muted">
                Drag here or click to choose · up to {maxSizeMb} MB
              </span>
            </>
          ) : (
            <>
              <span className="truncate">
                {dragging ? "Drop to upload" : action}
                {required && !dragging && (
                  <span className="text-danger" aria-hidden="true">
                    {" "}
                    *
                  </span>
                )}
              </span>
              <PlusIcon
                size={18}
                className="shrink-0 text-muted transition-transform duration-fast group-hover/drop:rotate-90 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </>
          )}
        </label>
      </motion.div>

      <ul className="grid gap-1.5 empty:hidden [&:not(:empty)]:mt-2">
        <AnimatePresence initial={false}>
          {files.map((file, index) => (
            <motion.li
              key={fileKey(file)}
              layout
              variants={slideUp}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="flex items-center gap-2.5 rounded-md border border-line bg-surface-muted py-1 pr-1 pl-3 text-sm"
            >
              <FileTextIcon
                size={16}
                className="shrink-0 text-brand"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-strong">
                {file.name}
              </span>
              <span className="shrink-0 text-caption text-muted">
                {formatSize(file.size)}
              </span>
              <button
                type="button"
                className={ICON_BUTTON}
                onClick={() =>
                  onFilesChange(files.filter((_, at) => at !== index))
                }
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
              >
                <XIcon size={14} aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <FieldMessage
        hint={hint}
        hintId={hintId}
        error={shownError}
        errorId={errorId}
      />
    </div>
  );
};

export { FileField };
