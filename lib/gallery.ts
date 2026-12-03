import { readFile } from "node:fs/promises";
import path from "node:path";
import { collectionManifest } from "@/components/manifest";

export type SourceFile = { name: string; code: string };
export type Dependency = { name: string; version: string };
export type GalleryVariant = {
  id: string;
  name: string;
  files: SourceFile[];
  dependencies: Dependency[];
};
export type GalleryComponent = {
  id: string;
  name: string;
  category: string;
  description: string;
  variants: GalleryVariant[];
};
export type GalleryCollection = {
  id: string;
  name: string;
  description: string;
  components: GalleryComponent[];
};

type ManifestComponent =
  (typeof collectionManifest)[number]["components"][number];

const root = process.cwd();

async function installedVersions(): Promise<Record<string, string>> {
  const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  return { ...pkg.devDependencies, ...pkg.dependencies };
}

export async function loadComponent(
  component: ManifestComponent,
): Promise<GalleryComponent> {
  const versions = await installedVersions();
  const variants = await Promise.all(
    component.variants.map(async (variant) => ({
      id: variant.id,
      name: variant.name,
      dependencies: variant.dependencies.map((name) => ({
        name,
        version: versions[name] ?? "latest",
      })),
      files: await Promise.all(
        variant.files.map(async (filename) => {
          const relative = path.relative("components/collections", filename);
          const code = await readFile(
            path.join(root, "components/collections", relative),
            "utf8",
          );
          return { name: path.basename(filename), code };
        }),
      ),
    })),
  );
  return {
    id: component.id,
    name: component.name,
    category: component.category,
    description: component.description,
    variants,
  };
}

export async function loadGallery(): Promise<GalleryCollection[]> {
  "use cache";
  return Promise.all(
    collectionManifest.map(async (collection) => ({
      ...collection,
      components: await Promise.all(collection.components.map(loadComponent)),
    })),
  );
}
