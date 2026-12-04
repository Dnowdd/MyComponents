import assert from "node:assert/strict";
import { once } from "node:events";
import { access, readdir, readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import next from "next";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

test("MCP exposes each collection's design and original component files", async (t) => {
  const app = next({ dev: false, hostname: "127.0.0.1" });
  await app.prepare();
  t.after(() => app.close());
  const server = http.createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  const url = new URL(`http://127.0.0.1:${server.address().port}/api/mcp`);
  const client = new Client({ name: "gallery-test", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(url));
  t.after(() => client.close());

  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(({ name }) => name).sort(), [
    "get_assets",
    "get_collection",
    "get_component",
    "list_collections",
  ]);
  const call = async (name, args = {}) => {
    const response = await client.callTool({ name, arguments: args });
    assert.ok(!response.isError, response.content[0]?.text);
    return JSON.parse(response.content[0].text);
  };

  const collections = await call("list_collections");
  assert.ok(collections.length > 0);
  for (const { id: collectionId, componentCount } of collections) {
    const collection = await call("get_collection", { collectionId });
    assert.equal(collection.id, collectionId);
    assert.ok(collection.theme.concept);
    assert.ok(componentCount > 0);
    assert.equal(collection.components.length, componentCount);
    assert.ok(collection.groups.length > 0);
    const itemFile = new Map(
      collection.items.flatMap((item) =>
        item.files.map((file) => [file, item.name]),
      ),
    );
    for (const item of collection.items) {
      const used = new Set();
      const packages = new Set();
      for (const file of item.files) {
        const code = await readFile(file, "utf8");
        for (const [, spec] of code.matchAll(/(?:from |import\()"([^"]+)"/g)) {
          if (spec.startsWith(".")) {
            const base = path.join(path.dirname(file), spec);
            const target = [".ts", ".tsx"]
              .map((ext) => base + ext)
              .find((candidate) => itemFile.has(candidate));
            assert.ok(target, `${file} imports ${spec}`);
            if (itemFile.get(target) !== item.name)
              used.add(itemFile.get(target));
          } else if (!/^react(-dom)?(\/|$)/.test(spec)) {
            packages.add(
              spec.startsWith("@")
                ? spec.split("/").slice(0, 2).join("/")
                : spec.split("/")[0],
            );
          }
        }
      }
      const reach = new Set();
      const walk = (name) =>
        collection.items
          .find((entry) => entry.name === name)
          .requires.forEach(
            (dep) => reach.has(dep) || (reach.add(dep), walk(dep)),
          );
      walk(item.name);
      for (const dep of used)
        assert.ok(reach.has(dep), `${item.name} must require ${dep}`);
      assert.deepEqual(
        [...packages].sort(),
        [...item.dependencies].sort(),
        `${item.name} npm dependencies`,
      );
      const registry = await fetch(
        new URL(`/r/${collectionId}/${item.name}.json`, url),
      );
      assert.equal(registry.status, 200, item.name);
      const body = await registry.json();
      assert.equal(body.name, item.name);
      assert.deepEqual(
        body.registryDependencies,
        item.requires.map(
          (dep) => new URL(`/r/${collectionId}/${dep}.json`, url).href,
        ),
      );
      for (const file of body.files.filter(
        ({ type }) => type !== "registry:file",
      ))
        assert.doesNotMatch(
          file.content,
          /from "\./,
          `${item.name} keeps relative imports`,
        );
      if (item.type === "style")
        assert.ok(Object.keys(body.cssVars.theme).length > 0);
    }
    for (const component of collection.components) {
      assert.ok(
        collection.groups.some(({ id }) => id === component.group),
        `group of ${component.id}`,
      );
      assert.ok(component.variants.length > 0);
      const source = await call("get_component", {
        collectionId,
        componentId: component.id,
      });
      assert.equal(source.variants.length, component.variants.length);
      for (const variant of component.variants) {
        const loaded = source.variants.find(({ id }) => id === variant.id);
        assert.ok(loaded, `variant ${variant.id}`);
        assert.equal(loaded.files.length, variant.files.length);
        assert.equal(
          loaded.install,
          `npx shadcn@latest add ${new URL(`/r/${collectionId}/${variant.item}.json`, url).href}`,
        );
        for (const entry of variant.files) {
          const name = path.relative(
            `components/collections/${collectionId}`,
            entry.path,
          );
          const file = loaded.files.find(
            (candidate) => candidate.name === name,
          );
          assert.equal(file?.code, await readFile(entry.path, "utf8"), name);
          assert.equal(file.role, entry.role, name);
        }
        if (variant.assets) {
          assert.ok(loaded.assets.files.length > 0);
          for (const asset of loaded.assets.files)
            await access(path.join("public", new URL(asset).pathname));
          const zip = await fetch(loaded.assets.zip);
          assert.equal(zip.status, 200);
          assert.equal(zip.headers.get("content-type"), "application/zip");
          assert.equal(
            Buffer.from(await zip.arrayBuffer())
              .subarray(0, 2)
              .toString(),
            "PK",
          );
        } else {
          assert.equal(loaded.assets, null);
        }
        assert.deepEqual(
          loaded.dependencies.map(({ name }) => name),
          variant.dependencies,
        );
        for (const dependency of loaded.dependencies) {
          assert.equal(
            dependency.version,
            { ...pkg.devDependencies, ...pkg.dependencies }[dependency.name],
            `${dependency.name} version`,
          );
        }
      }
    }
  }

  const single = await call("get_component", {
    collectionId: "field-kit",
    componentId: "masked-field",
    variantId: "cpf",
  });
  assert.deepEqual(
    single.variants.map(({ id }) => id),
    ["cpf"],
  );
  const phone = await call("get_component", {
    collectionId: "field-kit",
    componentId: "phone-field",
  });
  assert.ok(
    phone.variants[0].dependencies.some(
      ({ name }) => name === "country-flag-icons",
    ),
  );
  assert.ok(
    phone.variants[0].files.some(
      ({ name, role }) => name === "ui/field.tsx" && role === "shared",
    ),
  );
  assert.ok(
    phone.variants[0].files.some(
      ({ name, role }) => name === "ui/phone-field.tsx" && role === "component",
    ),
  );
  assert.equal(
    (await fetch(new URL("/r/field-kit/missing.json", url))).status,
    404,
  );
  const names = (
    await Promise.all(
      collections.map(({ id }) => call("get_collection", { collectionId: id })),
    )
  ).flatMap(({ items }) => items.map(({ name }) => name));
  assert.equal(
    new Set(names).size,
    names.length,
    "registry item names are unique across collections",
  );
  assert.equal(
    (await (await fetch(new URL("/r/text-field.json", url))).json()).name,
    "text-field",
  );
  assert.equal((await fetch(new URL("/r/missing.json", url))).status, 404);
  const stateItem = await (
    await fetch(new URL("/r/field-kit/state-field.json", url))
  ).json();
  assert.equal(
    stateItem.files.filter(({ type }) => type === "registry:file").length,
    (await readdir("public/flags/states")).length,
  );
  const states = await call("get_assets", {
    collectionId: "field-kit",
    componentId: "select-field",
    variantId: "states",
  });
  assert.equal(
    states.files.length,
    (await readdir("public/flags/states")).length,
  );
  assert.ok(
    states.files.every(
      ({ path: file, content }) =>
        file.startsWith("public/flags/states/") && content.includes("<svg"),
    ),
  );
  const noAssets = await call("get_assets", {
    collectionId: "field-kit",
    componentId: "select-field",
    variantId: "basic",
  });
  assert.deepEqual(noAssets.files, []);
  assert.equal(
    (await fetch(new URL("/api/assets?folder=..%2F..", url))).status,
    404,
  );
  const missingVariant = await client.callTool({
    name: "get_component",
    arguments: {
      collectionId: "field-kit",
      componentId: "masked-field",
      variantId: "missing",
    },
  });
  assert.equal(missingVariant.isError, true);

  const missing = await client.callTool({
    name: "get_component",
    arguments: { collectionId: "missing", componentId: "missing" },
  });
  assert.equal(missing.isError, true);
  assert.equal(
    (
      await fetch(url, {
        method: "POST",
        headers: { origin: "https://unrelated.example" },
      })
    ).status,
    403,
  );
});
