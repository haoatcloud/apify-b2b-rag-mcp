import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../dist/server.js";
import { baseConfig, jsonResponse, recordingFetch } from "./helpers.mjs";

async function connect(options) {
  const server = createServer(options);
  const client = new Client({ name: "test-client", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { server, client };
}

test("server registers all five tools with JSON Schema inputs", async () => {
  const { client, server } = await connect({ config: baseConfig({ apifyToken: undefined }) });
  const { tools } = await client.listTools();
  assert.deepEqual(
    tools.map((t) => t.name).sort(),
    ["convert_pdf_to_markdown", "enrich_b2b_websites", "ocr_image_to_markdown", "scrape_ats_jobs", "transcribe_podcast_audio"],
  );
  const ats = tools.find((t) => t.name === "scrape_ats_jobs");
  assert.equal(ats.inputSchema.type, "object");
  assert.deepEqual(ats.inputSchema.required, ["boards"]);
  assert.ok(ats.inputSchema.properties.maxResults);
  assert.ok(ats.inputSchema.properties.runTimeoutSecs);
  assert.match(ats.description, /\$1\.50 per 1,000 job results/);
  assert.match(ats.description, /https:\/\/apify\.com\/haoatcloud\/ats-public-jobs-scraper/);
  await client.close();
  await server.close();
});

test("calling a tool through MCP validates input and forwards it to Apify", async () => {
  const { calls, fetchImpl } = recordingFetch(() => jsonResponse([{ text: "hello" }]));
  const { client, server } = await connect({ config: baseConfig(), clientDeps: { fetch: fetchImpl } });

  const invalid = await client.callTool({ name: "ocr_image_to_markdown", arguments: {} });
  assert.equal(invalid.isError, true);
  assert.equal(calls.length, 0);

  const ok = await client.callTool({
    name: "ocr_image_to_markdown",
    arguments: { imageUrls: ["https://example.com/a.png"], languages: "eng+chi_sim" },
  });
  assert.notEqual(ok.isError, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /haoatcloud~image-ocr-markdown/);
  assert.deepEqual(JSON.parse(calls[0].init.body), { imageUrls: ["https://example.com/a.png"], languages: "eng+chi_sim" });
  assert.equal(JSON.parse(ok.content[0].text).items[0].text, "hello");

  await client.close();
  await server.close();
});
