import test from "node:test";
import assert from "node:assert/strict";
import { ApifyClient, ApifyClientError } from "../dist/client/index.js";
import { baseConfig, jsonResponse, recordingFetch } from "./helpers.mjs";

const run = { apiActorId: "haoatcloud~ats-public-jobs-scraper", input: { boards: ["anthropic"] }, timeoutSecs: 120, maxItems: 25 };

test("posts to run-sync-get-dataset-items with bearer token and query controls", async () => {
  const { calls, fetchImpl } = recordingFetch(() =>
    jsonResponse([{ title: "Engineer" }], { headers: { "x-apify-pagination-total": "7" } }),
  );
  const client = new ApifyClient(baseConfig(), { fetch: fetchImpl });
  const result = await client.runActorSyncGetDatasetItems(run);

  assert.equal(calls.length, 1);
  const url = new URL(calls[0].url);
  assert.equal(url.origin + url.pathname, "https://api.apify.com/v2/acts/haoatcloud~ats-public-jobs-scraper/run-sync-get-dataset-items");
  assert.equal(url.searchParams.get("timeout"), "120");
  assert.equal(url.searchParams.get("limit"), "25");
  assert.equal(url.searchParams.get("format"), "json");
  assert.equal(url.searchParams.has("token"), false, "token must not be placed in the URL");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers.Authorization, "Bearer test-token-value");
  assert.deepEqual(JSON.parse(calls[0].init.body), { boards: ["anthropic"] });
  assert.deepEqual(result.items, [{ title: "Engineer" }]);
  assert.equal(result.totalItems, 7);
});

test("missing token fails before any network call", async () => {
  const { calls, fetchImpl } = recordingFetch(() => jsonResponse([]));
  const client = new ApifyClient(baseConfig({ apifyToken: undefined }), { fetch: fetchImpl });
  await assert.rejects(client.runActorSyncGetDatasetItems(run), (error) => {
    assert.ok(error instanceof ApifyClientError);
    assert.equal(error.code, "missing_token");
    assert.match(error.toUserMessage(), /APIFY_TOKEN/);
    return true;
  });
  assert.equal(calls.length, 0);
});

const errorCases = [
  [400, "invalid_input"],
  [401, "unauthorized"],
  [402, "payment_required"],
  [403, "unauthorized"],
  [404, "not_found"],
  [408, "run_timeout"],
  [429, "rate_limited"],
  [500, "run_failed"],
  [418, "api_error"],
];

for (const [status, code] of errorCases) {
  test(`maps HTTP ${status} to ${code}`, async () => {
    const { fetchImpl } = recordingFetch(() =>
      jsonResponse({ error: { type: "x", message: "details from Apify" } }, { status }),
    );
    const client = new ApifyClient(baseConfig(), { fetch: fetchImpl });
    await assert.rejects(client.runActorSyncGetDatasetItems(run), (error) => {
      assert.equal(error.code, code);
      assert.equal(error.status, status);
      assert.match(error.message, /details from Apify/);
      assert.doesNotMatch(error.toUserMessage(), /test-token-value/);
      return true;
    });
  });
}

test("network failure maps to network_error", async () => {
  const client = new ApifyClient(baseConfig(), {
    fetch: async () => {
      throw new TypeError("fetch failed");
    },
  });
  await assert.rejects(client.runActorSyncGetDatasetItems(run), (error) => error.code === "network_error");
});

test("non-array success body maps to invalid_response", async () => {
  const { fetchImpl } = recordingFetch(() => jsonResponse({ data: {} }));
  const client = new ApifyClient(baseConfig(), { fetch: fetchImpl });
  await assert.rejects(client.runActorSyncGetDatasetItems(run), (error) => error.code === "invalid_response");

  const broken = recordingFetch(() => jsonResponse("<html>"));
  const client2 = new ApifyClient(baseConfig(), { fetch: broken.fetchImpl });
  await assert.rejects(client2.runActorSyncGetDatasetItems(run), (error) => error.code === "invalid_response");
});
