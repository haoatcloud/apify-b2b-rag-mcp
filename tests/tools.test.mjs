import test from "node:test";
import assert from "node:assert/strict";
import { TOOLS, runTool, buildActorInput } from "../dist/tools/index.js";
import { ApifyClient } from "../dist/client/index.js";
import { baseConfig, jsonResponse, recordingFetch } from "./helpers.mjs";

const byName = Object.fromEntries(TOOLS.map((tool) => [tool.name, tool]));

test("five tools are defined with unique names", () => {
  assert.deepEqual(
    TOOLS.map((t) => t.name),
    ["scrape_ats_jobs", "enrich_b2b_websites", "convert_pdf_to_markdown", "ocr_image_to_markdown", "transcribe_podcast_audio"],
  );
});

test("run controls are not forwarded as Actor input", () => {
  const input = buildActorInput(byName.scrape_ats_jobs, {
    boards: ["anthropic"],
    remoteOnly: false,
    maxResults: 5,
    runTimeoutSecs: 60,
    unknown: 1,
  });
  assert.deepEqual(input, { boards: ["anthropic"], remoteOnly: false });
});

test("tool run returns formatted dataset items", async () => {
  const { calls, fetchImpl } = recordingFetch(() =>
    jsonResponse([{ domain: "linear.app" }], { headers: { "x-apify-pagination-total": "3" } }),
  );
  const config = baseConfig();
  const result = await runTool(
    byName.enrich_b2b_websites,
    { domains: ["linear.app"], includePricing: false, maxResults: 2, runTimeoutSecs: 90 },
    { client: new ApifyClient(config, { fetch: fetchImpl }), config },
  );
  assert.equal(result.isError, undefined);
  const payload = JSON.parse(result.content[0].text);
  assert.equal(payload.summary.actor, "haoatcloud/b2b-website-enricher");
  assert.equal(payload.summary.returnedItems, 1);
  assert.equal(payload.summary.totalItemsInDataset, 3);
  assert.match(payload.summary.note, /more row/);
  assert.deepEqual(payload.items, [{ domain: "linear.app" }]);
  const url = new URL(calls[0].url);
  assert.equal(url.pathname, "/v2/acts/haoatcloud~b2b-website-enricher/run-sync-get-dataset-items");
  assert.equal(url.searchParams.get("limit"), "2");
  assert.equal(url.searchParams.get("timeout"), "90");
  assert.deepEqual(JSON.parse(calls[0].init.body), { domains: ["linear.app"], includePricing: false });
});

test("tool run without token returns an actionable error result", async () => {
  const config = baseConfig({ apifyToken: undefined });
  const result = await runTool(byName.ocr_image_to_markdown, { imageUrls: ["https://example.com/a.png"] }, {
    client: new ApifyClient(config),
    config,
  });
  assert.equal(result.isError, true);
  const payload = JSON.parse(result.content[0].text);
  assert.equal(payload.code, "missing_token");
  assert.match(payload.message, /APIFY_TOKEN/);
});

test("tool run surfaces Apify errors without leaking the token", async () => {
  const { fetchImpl } = recordingFetch(() => jsonResponse({ error: { message: "Monthly usage hard limit exceeded" } }, { status: 402 }));
  const config = baseConfig();
  const result = await runTool(byName.transcribe_podcast_audio, { urls: ["https://librivox.org/rss/52"] }, {
    client: new ApifyClient(config, { fetch: fetchImpl }),
    config,
  });
  assert.equal(result.isError, true);
  const payload = JSON.parse(result.content[0].text);
  assert.equal(payload.code, "payment_required");
  assert.match(payload.message, /Monthly usage hard limit exceeded/);
  assert.doesNotMatch(result.content[0].text, /test-token-value/);
});

test("oversized responses are truncated with a note", async () => {
  const big = Array.from({ length: 60 }, (_, i) => ({ i, markdown: "x".repeat(10_000) }));
  const { fetchImpl } = recordingFetch(() => jsonResponse(big));
  const config = baseConfig();
  const result = await runTool(byName.convert_pdf_to_markdown, { pdfUrls: ["https://example.com/a.pdf"] }, {
    client: new ApifyClient(config, { fetch: fetchImpl }),
    config,
  });
  const payload = JSON.parse(result.content[0].text);
  assert.equal(payload.summary.truncated, true);
  assert.ok(payload.items.length < 60);
  assert.ok(result.content[0].text.length <= 410_000);
});
