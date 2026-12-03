import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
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
  assert.deepEqual(tools.map(({ name }) => name).sort(), ["get_collection", "get_component", "list_collections"]);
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
    for (const component of collection.components) {
      assert.ok(component.variants.length > 0);
      const source = await call("get_component", { collectionId, componentId: component.id });
      assert.equal(source.variants.length, component.variants.length);
      for (const variant of component.variants) {
        const loaded = source.variants.find(({ id }) => id === variant.id);
        assert.ok(loaded, `variant ${variant.id}`);
        assert.equal(loaded.files.length, variant.files.length);
        for (const filename of variant.files) {
          const file = loaded.files.find(({ name }) => name === path.basename(filename));
          assert.equal(file?.code, await readFile(filename, "utf8"));
        }
        assert.deepEqual(loaded.dependencies.map(({ name }) => name), variant.dependencies);
        for (const dependency of loaded.dependencies) {
          assert.equal(dependency.version, pkg.dependencies[dependency.name], `${dependency.name} version`);
        }
      }
    }
  }

  const single = await call("get_component", { collectionId: "soft-forms", componentId: "soft-field", variantId: "cpf" });
  assert.deepEqual(single.variants.map(({ id }) => id), ["cpf"]);
  const withDependency = await call("get_component", { collectionId: "soft-forms", componentId: "pill-tabs" });
  assert.equal(withDependency.variants[0].dependencies[0].name, "motion");
  const missingVariant = await client.callTool({ name: "get_component", arguments: { collectionId: "soft-forms", componentId: "soft-field", variantId: "missing" } });
  assert.equal(missingVariant.isError, true);

  const missing = await client.callTool({ name: "get_component", arguments: { collectionId: "missing", componentId: "missing" } });
  assert.equal(missing.isError, true);
  assert.equal((await fetch(url, { method: "POST", headers: { origin: "https://unrelated.example" } })).status, 403);
});
