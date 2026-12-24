import test from "node:test";
import assert from "node:assert/strict";
import { ACTORS, ACTOR_LIST, loadConfig, formatPricing } from "../dist/config/index.js";

test("actor catalog uses haoatcloud IDs and public Store URLs", () => {
  assert.equal(ACTOR_LIST.length, 5);
  const expected = {
    atsJobs: "ats-public-jobs-scraper",
    b2bEnricher: "b2b-website-enricher",
    pdfToMarkdown: "pdf-to-markdown-rag",
    imageOcr: "image-ocr-markdown",
    podcastTranscriber: "podcast-audio-transcriber",
  };
  for (const [key, slug] of Object.entries(expected)) {
    assert.equal(ACTORS[key].actorId, `haoatcloud/${slug}`);
    assert.equal(ACTORS[key].apiActorId, `haoatcloud~${slug}`);
    assert.equal(ACTORS[key].storeUrl, `https://apify.com/haoatcloud/${slug}`);
  }
});

test("pricing strings match public pay-per-event prices", () => {
  assert.equal(formatPricing(ACTORS.atsJobs.pricing), "$1.50 per 1,000 job results, no start fee");
  assert.equal(formatPricing(ACTORS.podcastTranscriber.pricing), "$4.00 per 1,000 minutes, no start fee");
});

test("loadConfig reads and trims APIFY_TOKEN", () => {
  assert.equal(loadConfig({ APIFY_TOKEN: "  abc  " }).apifyToken, "abc");
  assert.equal(loadConfig({ APIFY_TOKEN: "   " }).apifyToken, undefined);
  assert.equal(loadConfig({}).apifyToken, undefined);
});

test("loadConfig applies defaults and clamps overrides", () => {
  const defaults = loadConfig({});
  assert.equal(defaults.apiBaseUrl, "https://api.apify.com/v2");
  assert.equal(defaults.defaultRunTimeoutSecs, 300);
  assert.equal(defaults.defaultMaxResults, 200);

  const custom = loadConfig({
    APIFY_API_BASE_URL: "https://example.test/v2/",
    APIFY_RUN_TIMEOUT_SECS: "900",
    APIFY_MAX_RESULTS: "50",
  });
  assert.equal(custom.apiBaseUrl, "https://example.test/v2");
  assert.equal(custom.defaultRunTimeoutSecs, 300);
  assert.equal(custom.defaultMaxResults, 50);

  const invalid = loadConfig({ APIFY_API_BASE_URL: "not a url", APIFY_RUN_TIMEOUT_SECS: "-5", APIFY_MAX_RESULTS: "x" });
  assert.equal(invalid.apiBaseUrl, "https://api.apify.com/v2");
  assert.equal(invalid.defaultRunTimeoutSecs, 300);
  assert.equal(invalid.defaultMaxResults, 200);
});
