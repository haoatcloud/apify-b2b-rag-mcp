import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  atsJobsInputSchema,
  b2bEnricherInputSchema,
  pdfMarkdownInputSchema,
  imageOcrInputSchema,
  podcastTranscriberInputSchema,
} from "../dist/schemas/index.js";
import { TOOLS } from "../dist/tools/index.js";

const cases = [
  ["scrape_ats_jobs", atsJobsInputSchema, "boards", { boards: ["anthropic"] }],
  ["enrich_b2b_websites", b2bEnricherInputSchema, "domains", { domains: ["linear.app"] }],
  ["convert_pdf_to_markdown", pdfMarkdownInputSchema, "pdfUrls", { pdfUrls: ["https://arxiv.org/pdf/1706.03762"] }],
  ["ocr_image_to_markdown", ocrImageToMarkdownSchema(), "imageUrls", { imageUrls: ["https://example.com/a.png"] }],
  ["transcribe_podcast_audio", podcastTranscriberInputSchema, "urls", { urls: ["https://librivox.org/rss/52"] }],
];

function ocrImageToMarkdownSchema() {
  return imageOcrInputSchema;
}

test("each tool schema requires the Actor's required field", () => {
  for (const [name, schema, required, valid] of cases) {
    assert.equal(schema.safeParse(valid).success, true, `${name} accepts valid input`);
    assert.equal(schema.safeParse({}).success, false, `${name} rejects missing ${required}`);
    assert.equal(schema.safeParse({ [required]: [] }).success, false, `${name} rejects empty ${required}`);
  }
});

test("schemas enforce public Actor bounds and enums", () => {
  assert.equal(atsJobsInputSchema.safeParse({ boards: ["a"], platforms: ["indeed"] }).success, false);
  assert.equal(atsJobsInputSchema.safeParse({ boards: ["a"], postedWithinDays: 0 }).success, false);
  assert.equal(b2bEnricherInputSchema.safeParse({ domains: ["a.com"], maxPagesPerDomain: 9 }).success, false);
  assert.equal(b2bEnricherInputSchema.safeParse({ domains: ["a.com"], concurrency: 11 }).success, false);
  assert.equal(pdfMarkdownInputSchema.safeParse({ pdfUrls: ["u"], outputFormat: "html" }).success, false);
  assert.equal(pdfMarkdownInputSchema.safeParse({ pdfUrls: ["u"], chunkSize: 100 }).success, false);
  assert.equal(imageOcrInputSchema.safeParse({ imageUrls: ["u"], minConfidence: 101 }).success, false);
  assert.equal(imageOcrInputSchema.safeParse({ imageUrls: ["u"], timeoutSecs: 4 }).success, false);
  assert.equal(podcastTranscriberInputSchema.safeParse({ urls: ["u"], modelSize: "large" }).success, false);
  assert.equal(podcastTranscriberInputSchema.safeParse({ urls: ["u"], maxEpisodesPerFeed: 51 }).success, false);
  assert.equal(podcastTranscriberInputSchema.safeParse({ urls: ["u"], runTimeoutSecs: 301 }).success, false);
});

test("tool actor input fields match the public Actor input schemas when reference copies exist", () => {
  const refDir = new URL("../../apify-mcp-schema-ref/", import.meta.url);
  let checked = 0;
  for (const tool of TOOLS) {
    const ref = new URL(`${tool.actor.slug}.input_schema.json`, refDir);
    if (!existsSync(ref)) continue;
    const publicFields = Object.keys(JSON.parse(readFileSync(ref, "utf8")).properties).sort();
    assert.deepEqual([...tool.actorInputFields].sort(), publicFields, tool.name);
    checked++;
  }
  assert.ok(checked === 0 || checked === 5, "reference schemas are all present or all absent");
});
