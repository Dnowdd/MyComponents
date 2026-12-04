import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { crc32 } from "node:zlib";
import { collectionManifest } from "@/components/manifest";

const root = process.cwd();
const TEXT = new Set([".svg", ".json", ".txt", ".css"]);

const declared = new Set(
  collectionManifest.flatMap((c) =>
    c.components.flatMap((component) =>
      component.variants.flatMap((v) => (v.assets ? [v.assets] : [])),
    ),
  ),
);

export const isAssetFolder = (folder: string) => declared.has(folder);

export const assetZipUrl = (folder: string) =>
  `/api/assets?folder=${encodeURIComponent(folder)}`;

export async function listAssets(folder: string) {
  if (!isAssetFolder(folder)) return null;
  const names = (await readdir(path.join(root, "public", folder))).sort();
  return names.map((name) => ({
    name,
    path: `public/${folder}/${name}`,
    url: `/${folder}/${name}`,
  }));
}

export async function readAssets(folder: string) {
  const files = await listAssets(folder);
  if (!files) return null;
  return Promise.all(
    files.map(async (file) => {
      const data = await readFile(path.join(root, "public", folder, file.name));
      const text = TEXT.has(path.extname(file.name));
      return {
        path: file.path,
        encoding: text ? "utf8" : "base64",
        content: data.toString(text ? "utf8" : "base64"),
        data,
      };
    }),
  );
}

export function zip(files: { path: string; data: Buffer }[]) {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.path, "utf8");
    const crc = crc32(file.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(file.data.length, 18);
    local.writeUInt32LE(file.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(file.data.length, 20);
    central.writeUInt32LE(file.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, name, file.data);
    centrals.push(central, name);
    offset += local.length + name.length + file.data.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}
