"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import type { GalleryCollection, GalleryComponent } from "@/lib/gallery";
import { themes } from "@/lib/themes";
import { McpDialog, SourceDialog } from "./dialogs";
import { Icon, Logo } from "./icons";
import { Slide } from "./slides";
import { parseHash, reveal } from "./reveal";
import Search from "./search";
import StyleControl from "./style-control";
import ThemeToggle from "./theme-toggle";

const MOVE_MS = 700;

function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

const readHash = () => parseHash(window.location.hash).collection;
const serverHash = () => "";

function ignoresKeys(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest(
      "input, textarea, select, [role=slider], [role=tablist], [role=listbox], [data-item]",
    ) !== null
  );
}

export default function Gallery({ gallery }: { gallery: GalleryCollection[] }) {
  const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const index = Math.max(
    0,
    gallery.findIndex((c) => c.id === hash),
  );
  const [moving, setMoving] = useState(false);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [source, setSource] = useState<{
    collectionId: string;
    component: GalleryComponent;
    variantId: string;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const animate = useCallback(() => {
    setMoving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(false), MOVE_MS);
  }, []);

  const go = useCallback(
    (i: number) => {
      const next = (i + gallery.length) % gallery.length;
      if (next === index) return;
      animate();
      window.location.hash = gallery[next].id;
    },
    [animate, gallery, index],
  );

  useEffect(() => {
    document.title = `${gallery[index].name} · MyComponents`;
  }, [gallery, index]);

  useEffect(() => {
    let last = parseHash(window.location.hash).collection;
    let pending: ReturnType<typeof setTimeout> | undefined;
    const onHash = () => {
      const target = parseHash(window.location.hash);
      const changed = target.collection !== last;
      last = target.collection;
      if (changed) animate();
      clearTimeout(pending);
      if (target.component)
        pending = setTimeout(() => reveal(target), changed ? MOVE_MS : 0);
    };
    const initial = parseHash(window.location.hash);
    const frame = initial.component
      ? requestAnimationFrame(() => reveal(initial))
      : 0;
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      cancelAnimationFrame(frame);
      clearTimeout(pending);
      clearTimeout(timer.current);
    };
  }, [animate]);

  useEffect(() => {
    const guard = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    window.addEventListener("dragover", guard);
    window.addEventListener("drop", guard);
    return () => {
      window.removeEventListener("dragover", guard);
      window.removeEventListener("drop", guard);
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (mcpOpen || source || e.altKey || e.metaKey || e.ctrlKey) return;
      if (ignoresKeys(e.target)) return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, mcpOpen, source]);

  return (
    <div className={"app" + (moving ? " moving" : "")}>
      <header className="glass glass-header">
        <a
          className="brand"
          href={"#" + gallery[0].id}
          aria-label="MyComponents, first collection"
        >
          <Logo />
          <span>
            <span className="brand-my">My</span>Components
          </span>
        </a>
        <Search gallery={gallery} current={gallery[index].id} />
        <div className="header-actions">
          <StyleControl />
          <ThemeToggle />
          <button
            className="mcp-btn"
            aria-label="Connect MCP"
            onClick={() => setMcpOpen(true)}
          >
            <Icon name="plug" size={15} />
            <span className="mcp-label">Connect MCP</span>
          </button>
        </div>
      </header>

      <main
        className="viewport"
        onTouchStart={(e) => {
          const target = e.target as HTMLElement;
          touch.current = target.closest(".shelf, input, .seg")
            ? null
            : { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (touch.current) {
            const dx = e.changedTouches[0].clientX - touch.current.x;
            const dy = e.changedTouches[0].clientY - touch.current.y;
            if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5)
              go(index + (dx < 0 ? 1 : -1));
          }
          touch.current = null;
        }}
      >
        <div
          className="track"
          style={{ transform: `translate3d(${-index * 100}%, 0, 0)` }}
        >
          {gallery.map((c, i) => {
            return (
              <section
                key={c.id}
                id={"slide-" + c.id}
                className="slide"
                aria-label={c.name}
                aria-hidden={i !== index}
                inert={i !== index}
              >
                <Slide
                  collection={c}
                  theme={themes[c.id]}
                  onSource={(component, variantId) =>
                    setSource({ collectionId: c.id, component, variantId })
                  }
                />
              </section>
            );
          })}
        </div>
      </main>

      {gallery.length > 1 && (
        <nav className="glass dock" aria-label="Collections">
          <button
            className="dock-arrow"
            aria-label="Previous collection"
            onClick={() => go(index - 1)}
          >
            <Icon name="left" size={16} />
          </button>
          <ol>
            {gallery.map((c, i) => (
              <li key={c.id}>
                <button
                  aria-current={i === index ? "page" : undefined}
                  onClick={() => go(i)}
                  style={{ "--dot": themes[c.id].accent } as CSSProperties}
                >
                  <i aria-hidden="true" />
                  <span className="dock-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="dock-name">{c.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <button
            className="dock-arrow"
            aria-label="Next collection"
            onClick={() => go(index + 1)}
          >
            <Icon name="right" size={16} />
          </button>
        </nav>
      )}

      {mcpOpen && <McpDialog onClose={() => setMcpOpen(false)} />}
      {source && (
        <SourceDialog
          collectionId={source.collectionId}
          component={source.component}
          initialVariant={source.variantId}
          onClose={() => setSource(null)}
        />
      )}
    </div>
  );
}
