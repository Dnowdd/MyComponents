"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import css from "highlight.js/lib/languages/css";
import type { GalleryComponent, SourceFile } from "@/lib/gallery";
import { REGISTRY_NAMESPACE } from "@/lib/registry-namespace";
import { Icon } from "./icons";

hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("css", css);

const FILE_GROUPS: { role: SourceFile["role"]; title: string }[] = [
  { role: "example", title: "Usage" },
  { role: "component", title: "Component" },
  { role: "shared", title: "Shared" },
];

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
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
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
  collectionId,
  component,
  initialVariant,
  onClose,
}: {
  collectionId: string;
  component: GalleryComponent;
  initialVariant: string;
  onClose: () => void;
}) {
  const [variantId, setVariantId] = useState(initialVariant);
  const [fileIndex, setFileIndex] = useState(0);
  const variant =
    component.variants.find((v) => v.id === variantId) ?? component.variants[0];
  const file = variant.files[Math.min(fileIndex, variant.files.length - 1)];
  const language = file.name.endsWith(".css") ? "css" : "typescript";
  const html = hljs.highlight(file.code.trimEnd(), { language }).value;
  const install =
    variant.dependencies.length > 0
      ? "npm install " +
        variant.dependencies.map((d) => `${d.name}@${d.version}`).join(" ")
      : "";
  const lines = file.code.trimEnd().split("\n").length;
  const registryUrl = new URL(
    `/r/${collectionId}/${variant.item}.json`,
    window.location.origin,
  ).href;
  const shadcn = `npx shadcn@latest add ${registryUrl}`;
  const alias = `npx shadcn@latest add ${REGISTRY_NAMESPACE}/${variant.item}`;
  const registries = JSON.stringify(
    {
      registries: {
        [REGISTRY_NAMESPACE]: `${window.location.origin}/r/{name}.json`,
      },
    },
    null,
    2,
  );
  const needs = variant.items.filter((i) => i !== variant.item);
  const prompt = `Use the my-components MCP server: call get_component with collectionId "${collectionId}", componentId "${component.id}" and variantId "${variant.id}", then add the ${component.name} (${variant.name}) to this project with its install command, and adapt the usage example to where I need it.`;

  return (
    <Dialog
      label={component.name + " source"}
      onClose={onClose}
      className="source-modal"
    >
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
                data-autofocus={v.id === initialVariant || undefined}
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
            <h3>Install</h3>
            <div className="install">
              <code>{alias}</code>
              <CopyButton
                key={variant.id}
                value={alias}
                label="Copy install command"
                compact
              />
            </div>
            <p className="side-note">
              Installs <code>{variant.item}</code>
              {needs.length > 0 && <> and what it needs ({needs.join(", ")})</>}
              , the theme tokens, and the npm packages with the shadcn CLI. You
              only use the CLI, not the shadcn library.
            </p>
            <details className="install-more">
              <summary>First time? Add the registry to components.json</summary>
              <div className="install">
                <code>{registries}</code>
                <CopyButton
                  value={registries}
                  label="Copy registry config"
                  compact
                />
              </div>
              <p className="side-note">
                Merge it into the <code>components.json</code> at your project
                root. Needs Tailwind v4.
              </p>
            </details>
            <details className="install-more">
              <summary>Or use the full URL</summary>
              <div className="install">
                <code>{shadcn}</code>
                <CopyButton
                  key={variant.id}
                  value={shadcn}
                  label="Copy full URL command"
                  compact
                />
              </div>
              <p className="side-note">Works without any setup.</p>
            </details>
          </section>
          {FILE_GROUPS.map(({ role, title }) => {
            const group = variant.files.filter((f) => f.role === role);
            if (group.length === 0) return null;
            return (
              <section key={role}>
                <h3>{title}</h3>
                <ul className="file-list">
                  {group.map((f) => (
                    <li key={f.name}>
                      <button
                        title={f.name}
                        aria-current={f === file ? "true" : undefined}
                        onClick={() => setFileIndex(variant.files.indexOf(f))}
                      >
                        <Icon name="file" size={14} />
                        <span>{f.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <section>
            <h3>Manual install</h3>
            {install && (
              <div className="install">
                <code>{install}</code>
                <CopyButton value={install} label="Copy npm command" compact />
              </div>
            )}
            <p className="side-note">
              Copy the files keeping their folders, then import{" "}
              <code>theme.css</code> in your global CSS after Tailwind.
            </p>
          </section>
          {variant.assets && (
            <section>
              <h3>Assets</h3>
              <a className="asset-download" href={variant.assets.zip} download>
                <Icon name="download" size={15} />
                <span>
                  Download {variant.assets.files.length} files
                  <small>.zip · unzip at your project root</small>
                </span>
              </a>
              <p className="side-note">
                The install command adds them. By hand, they belong in{" "}
                <code>public/{variant.assets.folder}</code>.
              </p>
            </section>
          )}
          <section>
            <h3>With your AI</h3>
            <div className="install prompt">
              <code>{prompt}</code>
              <CopyButton
                key={variant.id}
                value={prompt}
                label="Copy prompt"
                compact
              />
            </div>
            <p className="side-note">
              Paste it into an assistant connected to the MCP.
            </p>
          </section>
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

const CLIENTS = [
  { id: "claude", name: "Claude Code" },
  { id: "json", name: "JSON config" },
] as const;

const TOOLS = [
  { name: "list_collections", text: "Browse every collection." },
  { name: "get_collection", text: "Theme and component list." },
  { name: "get_component", text: "Install command, files, and packages." },
  { name: "get_assets", text: "Static files, such as flag SVGs." },
];

export function McpDialog({ onClose }: { onClose: () => void }) {
  const [client, setClient] =
    useState<(typeof CLIENTS)[number]["id"]>("claude");
  const url = new URL("/api/mcp", window.location.origin).href;
  const snippet =
    client === "claude"
      ? `claude mcp add --transport http my-components ${url}`
      : JSON.stringify(
          { mcpServers: { "my-components": { type: "http", url } } },
          null,
          2,
        );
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
          Your AI assistant can browse every collection, read each
          variant&apos;s source, dependencies, and assets, and adapt them to
          your project.
        </p>
        <section className="mcp-step">
          <h3>
            <b>1</b>
            <label htmlFor="mcp-url">Server URL · Streamable HTTP</label>
          </h3>
          <div className="install">
            <input
              id="mcp-url"
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <CopyButton value={url} label="Copy server URL" compact />
          </div>
        </section>
        <section className="mcp-step">
          <div className="mcp-step-head">
            <h3>
              <b>2</b>Add it to your client
            </h3>
            <div className="seg" role="tablist" aria-label="Client">
              {CLIENTS.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={client === c.id}
                  onClick={() => setClient(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="install" role="tabpanel">
            <pre>{snippet}</pre>
            <CopyButton
              key={client}
              value={snippet}
              label={client === "claude" ? "Copy command" : "Copy config"}
              compact
            />
          </div>
        </section>
        <section className="mcp-step">
          <h3>
            <b>3</b>Ask for a component
          </h3>
          <ul className="tool-grid">
            {TOOLS.map((t) => (
              <li key={t.name}>
                <code>{t.name}</code>
                {t.text}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
