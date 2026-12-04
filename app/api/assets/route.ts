import { readAssets, zip } from "@/lib/assets";

export async function GET(request: Request) {
  const folder = new URL(request.url).searchParams.get("folder") ?? "";
  const files = await readAssets(folder);
  if (!files) return new Response("Unknown asset folder.", { status: 404 });
  const archive = zip(files);
  return new Response(new Uint8Array(archive), {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${folder.replaceAll("/", "-")}.zip"`,
      "cache-control": "public, max-age=3600",
    },
  });
}
