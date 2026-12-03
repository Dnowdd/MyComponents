import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { collectionManifest } from "@/components/manifest";
import { loadComponent } from "@/lib/gallery";
import { themes } from "@/lib/themes";

const annotations = { readOnlyHint: true, openWorldHint: false };
const collectionId = z.string().describe("Collection ID from list_collections");

function result(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function missing(message: string) {
  return { isError: true, content: [{ type: "text" as const, text: message }] };
}

function createServer() {
  const server = new McpServer({ name: "my-components", version: "1.0.0" });
  server.registerTool("list_collections", {
    title: "List collections",
    description: "Browse every design collection in the component library.",
    annotations,
  }, async () => result(collectionManifest.map(({ id, name, description, components }) => ({
    id, name, description, componentCount: components.length,
  }))));

  server.registerTool("get_collection", {
    title: "Get collection",
    description: "Read a collection's design and find its components by ID.",
    inputSchema: { collectionId },
    annotations,
  }, async ({ collectionId }) => {
    const collection = collectionManifest.find((entry) => entry.id === collectionId);
    return collection
      ? result({ ...collection, theme: themes[collection.id] })
      : missing("Collection not found. Use list_collections to see available IDs.");
  });

  server.registerTool("get_component", {
    title: "Get component source",
    description:
      "Get a component's variants. Each variant is standalone and lists its own source files and the npm dependencies to install before using it. Pass variantId to get a single variant.",
    inputSchema: {
      collectionId,
      componentId: z.string().describe("Component ID from get_collection"),
      variantId: z.string().optional().describe("Variant ID from get_collection. Omit to get every variant."),
    },
    annotations,
  }, async ({ collectionId, componentId, variantId }) => {
    const collection = collectionManifest.find((entry) => entry.id === collectionId);
    const component = collection?.components.find((entry) => entry.id === componentId);
    if (!component) return missing("Component not found. Use get_collection to see available IDs.");
    const loaded = await loadComponent(component);
    if (variantId === undefined) return result(loaded);
    const variants = loaded.variants.filter((variant) => variant.id === variantId);
    return variants.length > 0
      ? result({ ...loaded, variants })
      : missing("Variant not found. Use get_collection to see available variant IDs.");
  });
  return server;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }

  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
