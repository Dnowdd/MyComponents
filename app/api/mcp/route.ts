import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { collectionManifest } from "@/components/manifest";
import { readAssets } from "@/lib/assets";
import { loadComponent, type GalleryComponent } from "@/lib/gallery";
import { installCommand, registryPath, requestOrigin } from "@/lib/registry";
import { themes } from "@/lib/themes";

const annotations = { readOnlyHint: true, openWorldHint: false };
const collectionId = z.string().describe("Collection ID from list_collections");

function result(value: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
  };
}

function missing(message: string) {
  return { isError: true, content: [{ type: "text" as const, text: message }] };
}

function absolute(
  component: GalleryComponent,
  collectionId: string,
  origin: string,
) {
  return {
    ...component,
    variants: component.variants.map((variant) => ({
      ...variant,
      install: installCommand(
        new URL(registryPath(collectionId, variant.item), origin).href,
      ),
      assets: variant.assets && {
        folder: variant.assets.folder,
        target: `public/${variant.assets.folder}`,
        files: variant.assets.files.map((file) => new URL(file, origin).href),
        zip: new URL(variant.assets.zip, origin).href,
      },
    })),
  };
}

function createServer(origin: string) {
  const server = new McpServer({ name: "my-components", version: "1.0.0" });
  server.registerTool(
    "list_collections",
    {
      title: "List collections",
      description: "Browse every design collection in the component library.",
      annotations,
    },
    async () =>
      result(
        collectionManifest.map(({ id, name, description, components }) => ({
          id,
          name,
          description,
          componentCount: components.length,
        })),
      ),
  );

  server.registerTool(
    "get_collection",
    {
      title: "Get collection",
      description: "Read a collection's design and find its components by ID.",
      inputSchema: { collectionId },
      annotations,
    },
    async ({ collectionId }) => {
      const collection = collectionManifest.find(
        (entry) => entry.id === collectionId,
      );
      return collection
        ? result({ ...collection, theme: themes[collection.id] })
        : missing(
            "Collection not found. Use list_collections to see available IDs.",
          );
    },
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component source",
      description:
        "Get a component's variants. Prefer each variant's install command: it is a shadcn CLI command that adds the component, the shared files it needs, the theme tokens, the npm packages, and any assets. The files are also listed with their code and role: example (how to use it), component (its own file), and shared (files it needs, installed once). Paths are relative to the collection folder; when copying by hand, keep them, install the npm dependencies, and get assets with get_assets. Pass variantId to get a single variant.",
      inputSchema: {
        collectionId,
        componentId: z.string().describe("Component ID from get_collection"),
        variantId: z
          .string()
          .optional()
          .describe(
            "Variant ID from get_collection. Omit to get every variant.",
          ),
      },
      annotations,
    },
    async ({ collectionId, componentId, variantId }) => {
      const collection = collectionManifest.find(
        (entry) => entry.id === collectionId,
      );
      const component = collection?.components.find(
        (entry) => entry.id === componentId,
      );
      if (!component)
        return missing(
          "Component not found. Use get_collection to see available IDs.",
        );
      const loaded = absolute(
        await loadComponent(component),
        collectionId,
        origin,
      );
      if (variantId === undefined) return result(loaded);
      const variants = loaded.variants.filter(
        (variant) => variant.id === variantId,
      );
      return variants.length > 0
        ? result({ ...loaded, variants })
        : missing(
            "Variant not found. Use get_collection to see available variant IDs.",
          );
    },
  );
  server.registerTool(
    "get_assets",
    {
      title: "Get component assets",
      description:
        "Get the static files a component needs, such as the state flag SVGs, with their contents. Write each file at its path (relative to the project root, inside public). Pass variantId to limit to one variant.",
      inputSchema: {
        collectionId,
        componentId: z.string().describe("Component ID from get_collection"),
        variantId: z
          .string()
          .optional()
          .describe("Variant ID from get_collection."),
      },
      annotations,
    },
    async ({ collectionId, componentId, variantId }) => {
      const collection = collectionManifest.find(
        (entry) => entry.id === collectionId,
      );
      const component = collection?.components.find(
        (entry) => entry.id === componentId,
      );
      if (!component)
        return missing(
          "Component not found. Use get_collection to see available IDs.",
        );
      const variants = component.variants.filter(
        (v) => variantId === undefined || v.id === variantId,
      );
      if (variants.length === 0)
        return missing(
          "Variant not found. Use get_collection to see available variant IDs.",
        );
      const folders = [
        ...new Set(variants.flatMap((v) => (v.assets ? [v.assets] : []))),
      ];
      const files = (await Promise.all(folders.map(readAssets))).flatMap(
        (list) =>
          (list ?? []).map(({ path, encoding, content }) => ({
            path,
            encoding,
            content,
          })),
      );
      return result({ files });
    },
  );
  return server;
}

export async function POST(request: Request) {
  const self = requestOrigin(request);
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== self) {
    return new Response(null, { status: 403 });
  }

  const server = createServer(self);
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
