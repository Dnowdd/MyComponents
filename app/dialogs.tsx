"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import css from "highlight.js/lib/languages/css";
import type { GalleryComponent } from "@/lib/gallery";
import { Icon } from "./icons";

hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("css", css);

function Dialog({
  label,
  onClose,
  className,
  children,
}: {
  label: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={"modal " + className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button className="modal-close" onClick={onClose} aria-label="Close">
      <Icon name="close" size={16} />
    </button>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  compact = false,
}: {
  value: string;
  label?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1800);
  }
  return (
    <button
      className={compact ? "copy-btn compact" : "copy-btn"}
      onClick={copy}
      aria-label={compact ? label : undefined}
    >
      <Icon name={status === "Copied" ? "check" : "copy"} size={14} />
      {compact ? (
        <span className="sr-only" aria-live="polite">
          {status}
        </span>
      ) : (
        <span aria-live="polite">{status || label}</span>
      )}
    </button>
  );
}

export function SourceDialog({
  component,
  initialVariant,
  onClose,
}: {
  component: GalleryComponent;
  initialVariant: string;
  onClose: () => void;
}) {
  const [variantId, setVariantId] = useState(initialVariant);
  const [fileIndex, setFileIndex] = useState(0);
  const variant =
    component.variants.find((v) => v.id === variantId) ??
    component.variants[0];
  const file = variant.files[Math.min(fileIndex, variant.files.length - 1)];
  const language = file.name.endsWith(".css") ? "css" : "typescript";
  const html = hljs.highlight(file.code, { language }).value;
  const install =
    variant.dependencies.length > 0
      ? "npm install " +
        variant.dependencies.map((d) => `${d.name}@${d.version}`).join(" ")
      : "";
  const lines = file.code.split("\n").length;

  return (
    <Dialog label={component.name + " source"} onClose={onClose} className="source-modal">
      <header className="source-head">
        <div>
          <span className="source-kicker">{component.category}</span>
          <h2>{component.name}</h2>
        </div>
        {component.variants.length > 1 && (
          <div className="seg" role="tablist" aria-label="Variant">
            {component.variants.map((v) => (
              <button
                key={v.id}
                role="tab"
                aria-selected={v.id === variant.id}
                onClick={() => {
                  setVariantId(v.id);
                  setFileIndex(0);
                }}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}
        <CloseButton onClose={onClose} />
      </header>
      <div className="source-body">
        <aside className="source-side">
          <section>
            <h3>Files</h3>
            <ul className="file-list">
              {variant.files.map((f, i) => (
                <li key={f.name}>
                  <button
                    aria-current={f === file ? "true" : undefined}
                    onClick={() => setFileIndex(i)}
                  >
                    <Icon name="file" size={14} />
                    {f.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Dependencies</h3>
            {variant.dependencies.length > 0 ? (
              <>
                <ul className="dep-list">
                  {variant.dependencies.map((d) => (
                    <li key={d.name}>
                      <Icon name="package" size={14} />
                      <a
                        href={`https://www.npmjs.com/package/${d.name}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {d.name}
                      </a>
                      <span>{d.version}</span>
                    </li>
                  ))}
                </ul>
                <div className="install">
                  <code>{install}</code>
                  <CopyButton value={install} label="Copy install command" compact />
                </div>
                <p className="side-note">Install these before pasting the files.</p>
              </>
            ) : (
              <p className="side-note">
                None. Only React is needed. Paste the files and import the
                component.
              </p>
            )}
          </section>
          {component.variants.length > 1 && (
            <p className="side-note">
              Each variant is standalone. Copy only the one you use.
            </p>
          )}
        </aside>
        <div className="source-code-wrap">
          <div className="source-bar">
            <span>
              {file.name}
              <small>{lines} lines</small>
            </span>
            <CopyButton key={variant.id + file.name} value={file.code} />
          </div>
          <pre className="source-code" tabIndex={0}>
            <code dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
        </div>
      </div>
    </Dialog>
  );
}

export function McpDialog({ onClose }: { onClose: () => void }) {
  const url = new URL("/api/mcp", window.location.origin).href;
  const command = `claude mcp add --transport http my-components ${url}`;
  return (
    <Dialog label="Connect MCP" onClose={onClose} className="mcp-modal">
      <header className="source-head">
        <div>
          <span className="source-kicker">Model Context Protocol</span>
          <h2>Connect your assistant</h2>
        </div>
        <CloseButton onClose={onClose} />
      </header>
      <div className="mcp-body">
        <p>
          Your AI assistant can browse every collection, read each variant&apos;s
          source and dependencies, and adapt them to your project.
        </p>
        <div className="field">
          <label htmlFor="mcp-url">Server URL · Streamable HTTP</label>
          <div className="install">
            <input
              id="mcp-url"
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <CopyButton value={url} label="Copy server URL" compact />
          </div>
        </div>
        <div className="field">
          <span className="field-label">
            <Icon name="terminal" size={14} /> Claude Code
          </span>
          <div className="install">
            <code>{command}</code>
            <CopyButton value={command} label="Copy command" compact />
          </div>
        </div>
        <ul className="tool-list">
          <li>
            <code>list_collections</code> Browse collections
          </li>
          <li>
            <code>get_collection</code> Theme and components
          </li>
          <li>
            <code>get_component</code> Variants, files, and dependencies
          </li>
        </ul>
      </div>
    </Dialog>
  );
}
