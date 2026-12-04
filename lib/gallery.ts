import { readFile } from "node:fs/promises";
import path from "node:path";
import { collectionManifest, type FileRole } from "@/components/manifest";
import { assetZipUrl, listAssets } from "@/lib/assets";

export type SourceFile = {
  name: string;
  code: string;
  role: FileRole;
  item: string;
};
export type Dependency = { name: string; version: string };
export type GalleryVariant = {
  id: string;
  name: string;
  item: string;
  items: string[];
  files: SourceFile[];
  dependencies: Dependency[];
  assets: { folder: string; files: string[]; zip: string } | null;
};
export type GalleryComponent = {
  id: string;
  name: string;
  category: string;
  description: string;
  group: string;
  wide: boolean;
  variants: GalleryVariant[];
};
export type GalleryGroup = { id: string; name: string; description: string };
export type GalleryCollection = {
  id: string;
  name: string;
  description: string;
  items: { name: string; title: string }[];
  groups: GalleryGroup[];
  components: GalleryComponent[];
};

type ManifestComponent =
  (typeof collectionManifest)[number]["components"][number];

const root = process.cwd();

async function installedVersions(): Promise<Record<string, string>> {
  const pkg = JSON.parse(
    await readFile(path.join(root, "package.json"), "utf8"),
  );
  return { ...pkg.devDependencies, ...pkg.dependencies };
}

async function loadAssets(folder: string | null) {
  if (!folder) return null;
  const files = await listAssets(folder);
  if (!files) return null;
  return { folder, files: files.map((f) => f.url), zip: assetZipUrl(folder) };
}

export async function loadComponent(
  component: ManifestComponent,
): Promise<GalleryComponent> {
  const versions = await installedVersions();
  const variants = await Promise.all(
    component.variants.map(async (variant) => ({
      id: variant.id,
      name: variant.name,
      item: variant.item,
      items: variant.items,
      dependencies: variant.dependencies.map((name) => ({
        name,
        version: versions[name] ?? "latest",
      })),
      assets: await loadAssets(variant.assets),
      files: await Promise.all(
        variant.files.map(async (file) => {
          const relative = path.relative("components/collections", file.path);
          const code = await readFile(
            path.join(root, "components/collections", relative),
            "utf8",
          );
          const [collection] = relative.split("/");
          return {
            name: path.relative(collection, relative),
            code,
            role: file.role,
            item: file.item,
          };
        }),
      ),
    })),
  );
  return {
    id: component.id,
    name: component.name,
    category: component.category,
    description: component.description,
    group: component.group,
    wide: component.wide,
    variants,
  };
}

export async function loadGallery(): Promise<GalleryCollection[]> {
  "use cache";
  return Promise.all(
    collectionManifest.map(async (collection) => ({
      id: collection.id,
      name: collection.name,
      description: collection.description,
      groups: collection.groups,
      items: collection.items.map(({ name, title }) => ({ name, title })),
      components: await Promise.all(collection.components.map(loadComponent)),
    })),
  );
}
