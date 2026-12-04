import { readFile } from "node:fs/promises";
import path from "node:path";
import { collectionManifest } from "@/components/manifest";
import { readAssets } from "@/lib/assets";

const root = process.cwd();

type ManifestItem = (typeof collectionManifest)[number]["items"][number];

export const registryPath = (collectionId: string, item: string) =>
  `/r/${collectionId}/${item}.json`;

export function requestOrigin(request: Request) {
  const url = new URL(request.url);
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol =
    request.headers.get("x-forwarded-proto") ?? url.protocol.slice(0, -1);
  return host ? `${protocol}://${host}` : url.origin;
}

export const installCommand = (url: string) => `npx shadcn@latest add ${url}`;

export const collectionOfItem = (name: string) =>
  collectionManifest.find((c) => c.items.some((i) => i.name === name))?.id ??
  null;

function findItem(collectionId: string, name: string) {
  const collection = collectionManifest.find((c) => c.id === collectionId);
  const item = collection?.items.find((i) => i.name === name);
  return collection && item ? { collection, item } : null;
}

async function source(file: string) {
  const relative = path.relative("components/collections", file);
  return readFile(path.join(root, "components/collections", relative), "utf8");
}

function aliasImports(code: string) {
  return code
    .replace(/from "\.\.\/lib\/([\w-]+)"/g, 'from "@/lib/$1"')
    .replace(/from "\.\/([\w-]+)"/g, 'from "@/components/ui/$1"');
}

function declarations(block: string) {
  const vars: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g))
    vars[name] = value
      .replace(/\s+/g, " ")
      .replace(/\(\s/g, "(")
      .replace(/\s\)/g, ")")
      .trim();
  return vars;
}

function blocks(css: string, selector: RegExp) {
  return [
    ...css.matchAll(
      new RegExp(`${selector.source}\\s*\\{([\\s\\S]*?)\\n\\}`, "g"),
    ),
  ]
    .map((match) => match[1])
    .join("\n");
}

function themeVars(css: string) {
  return {
    theme: {
      ...declarations(blocks(css, /@theme/)),
      ...declarations(blocks(css, /@theme inline/)),
    },
    light: declarations(blocks(css, /:root/)),
    dark: declarations(blocks(css, /\.dark,\s*\[data-theme="dark"\]/)),
  };
}

async function files(item: ManifestItem) {
  if (item.type === "style") return [];
  return Promise.all(
    item.files.map(async (file) => ({
      path: `${item.type}/${path.basename(file)}`,
      type: `registry:${item.type}`,
      content: aliasImports(await source(file)),
    })),
  );
}

async function assetFiles(item: ManifestItem) {
  if (!item.assets) return [];
  const assets = (await readAssets(item.assets)) ?? [];
  return assets
    .filter((asset) => asset.encoding === "utf8")
    .map((asset) => ({
      path: asset.path,
      type: "registry:file",
      target: asset.path,
      content: asset.content,
    }));
}

export async function registryItem(
  collectionId: string,
  name: string,
  origin: string,
) {
  const found = findItem(collectionId, name);
  if (!found) return null;
  const { item } = found;
  const pkg = JSON.parse(
    await readFile(path.join(root, "package.json"), "utf8"),
  );
  const versions: Record<string, string> = {
    ...pkg.devDependencies,
    ...pkg.dependencies,
  };
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: item.type === "style" ? "registry:theme" : `registry:${item.type}`,
    title: item.title,
    dependencies: item.dependencies.map((dep) =>
      versions[dep] ? `${dep}@${versions[dep]}` : dep,
    ),
    registryDependencies: item.requires.map(
      (dep) => new URL(registryPath(collectionId, dep), origin).href,
    ),
    files: [...(await files(item)), ...(await assetFiles(item))],
    ...(item.type === "style"
      ? { cssVars: themeVars(await source(item.files[0])) }
      : {}),
  };
}
