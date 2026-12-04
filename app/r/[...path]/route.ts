import { collectionOfItem, registryItem, requestOrigin } from "@/lib/registry";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const segments = (await params).path;
  const name = segments[segments.length - 1]?.replace(/\.json$/, "") ?? "";
  const collection =
    segments.length === 2
      ? segments[0]
      : segments.length === 1
        ? collectionOfItem(name)
        : null;
  const body =
    collection &&
    (await registryItem(collection, name, requestOrigin(request)));
  if (!body)
    return Response.json(
      { error: "Registry item not found." },
      { status: 404 },
    );
  return Response.json(body, {
    headers: {
      "cache-control": "public, max-age=300",
      "access-control-allow-origin": "*",
    },
  });
}
