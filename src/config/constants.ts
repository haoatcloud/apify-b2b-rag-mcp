export const SERVER_NAME = "apify-b2b-rag-mcp";
export const SERVER_VERSION = "0.1.0";

export const APIFY_API_BASE_URL = "https://api.apify.com/v2";
export const APIFY_STORE_BASE_URL = "https://apify.com/haoatcloud";
export const APIFY_TOKEN_ENV = "APIFY_TOKEN";

/** Longest synchronous wait accepted by the Apify run-sync endpoints (seconds). */
export const APIFY_SYNC_MAX_TIMEOUT_SECS = 300;
export const DEFAULT_RUN_TIMEOUT_SECS = 300;

/** Upper bound on dataset items requested per tool call. */
export const MAX_RESULTS_LIMIT = 5000;
export const DEFAULT_MAX_RESULTS = 200;

/** Maximum characters of JSON returned in a single tool response. */
export const MAX_RESPONSE_CHARS = 400_000;

export const USER_AGENT = `${SERVER_NAME}/${SERVER_VERSION}`;
