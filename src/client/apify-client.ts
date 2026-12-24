import type { RuntimeConfig } from "../config/env.js";
import { USER_AGENT } from "../config/constants.js";
import { ApifyClientError } from "./errors.js";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface RunActorOptions {
  /** Actor ID in "username~name" form. */
  readonly apiActorId: string;
  readonly input: Record<string, unknown>;
  /** Maximum seconds to wait for the run to finish (1-300). */
  readonly timeoutSecs: number;
  /** Maximum number of dataset items to return. */
  readonly maxItems: number;
  readonly signal?: AbortSignal;
}

export interface RunActorResult {
  readonly items: unknown[];
  /** Total items in the dataset when reported by Apify pagination headers. */
  readonly totalItems: number | undefined;
}

export interface ApifyClientDeps {
  readonly fetch?: FetchLike;
}

interface ApifyErrorBody {
  error?: { type?: string; message?: string };
}

/** Extra time allowed for network transfer beyond the server-side sync wait. */
const NETWORK_GRACE_MS = 30_000;

export class ApifyClient {
  private readonly config: RuntimeConfig;
  private readonly fetchImpl: FetchLike;

  constructor(config: RuntimeConfig, deps: ApifyClientDeps = {}) {
    this.config = config;
    this.fetchImpl = deps.fetch ?? ((input, init) => fetch(input, init));
  }

  /**
   * Runs an Actor synchronously and returns its default dataset items.
   * Uses POST /v2/acts/{actorId}/run-sync-get-dataset-items.
   */
  async runActorSyncGetDatasetItems(options: RunActorOptions): Promise<RunActorResult> {
    const token = this.config.apifyToken;
    if (!token) {
      throw new ApifyClientError({
        code: "missing_token",
        actorId: options.apiActorId,
        message: "APIFY_TOKEN is not set.",
        hint: "Create an API token at https://console.apify.com/settings/integrations and pass it to the MCP server as the APIFY_TOKEN environment variable.",
      });
    }

    const url = this.buildRunUrl(options);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutSecs * 1000 + NETWORK_GRACE_MS);
    const onAbort = () => controller.abort();
    options.signal?.addEventListener("abort", onAbort, { once: true });

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": USER_AGENT,
        },
        body: JSON.stringify(options.input),
        signal: controller.signal,
      });
    } catch (cause) {
      const aborted = cause instanceof Error && cause.name === "AbortError";
      throw new ApifyClientError({
        code: aborted ? "run_timeout" : "network_error",
        actorId: options.apiActorId,
        message: aborted
          ? `The request to Apify did not finish within ${options.timeoutSecs} seconds.`
          : `Could not reach the Apify API: ${cause instanceof Error ? cause.message : String(cause)}`,
        hint: aborted
          ? "Try fewer inputs per call, or check the run in Apify Console."
          : "Check your network connection and try again.",
        cause,
      });
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
    }

    const bodyText = await response.text();
    if (!response.ok) {
      throw this.toApiError(response.status, bodyText, options.apiActorId);
    }

    return {
      items: this.parseItems(bodyText, options.apiActorId),
      totalItems: parseTotal(response.headers.get("x-apify-pagination-total")),
    };
  }

  private buildRunUrl(options: RunActorOptions): string {
    const params = new URLSearchParams({
      timeout: String(options.timeoutSecs),
      limit: String(options.maxItems),
      format: "json",
    });
    return `${this.config.apiBaseUrl}/acts/${encodeURIComponent(options.apiActorId)}/run-sync-get-dataset-items?${params.toString()}`;
  }

  private parseItems(bodyText: string, actorId: string): unknown[] {
    let parsed: unknown;
    try {
      parsed = JSON.parse(bodyText);
    } catch (cause) {
      throw new ApifyClientError({
        code: "invalid_response",
        actorId,
        message: "Apify returned a response that is not valid JSON.",
        cause,
      });
    }
    if (!Array.isArray(parsed)) {
      throw new ApifyClientError({
        code: "invalid_response",
        actorId,
        message: "Apify returned an unexpected response format (expected a JSON array of dataset items).",
      });
    }
    return parsed;
  }

  private toApiError(status: number, bodyText: string, actorId: string): ApifyClientError {
    const apiMessage = extractApiMessage(bodyText);
    const suffix = apiMessage ? ` Apify says: ${apiMessage}` : "";
    const make = (code: ApifyClientError["code"], message: string, hint?: string) =>
      new ApifyClientError({ code, status, actorId, message: message + suffix, ...(hint ? { hint } : {}) });

    switch (status) {
      case 400:
        return make("invalid_input", "Apify rejected the Actor input (HTTP 400).", "Check the tool arguments against the Actor input schema.");
      case 401:
        return make("unauthorized", "Apify rejected the API token (HTTP 401).", "Verify that APIFY_TOKEN is a valid, active token from https://console.apify.com/settings/integrations.");
      case 402:
        return make("payment_required", "The Apify account has insufficient credit or reached its usage limit (HTTP 402).", "Review usage and billing at https://console.apify.com/billing.");
      case 403:
        return make("unauthorized", "The API token is not allowed to run this Actor (HTTP 403).", "Make sure the token belongs to an account that can run public Store Actors.");
      case 404:
        return make("not_found", `The Actor ${actorId} was not found (HTTP 404).`, "Check that the Actor is still published on Apify Store.");
      case 408:
        return make("run_timeout", "The Actor run did not finish before the synchronous wait limit (HTTP 408).", "The run may still be in progress in Apify Console. Retry with fewer inputs or a longer runTimeoutSecs (max 300).");
      case 429:
        return make("rate_limited", "Apify rate limit exceeded (HTTP 429).", "Wait a moment and try again.");
      default:
        if (status >= 500) {
          return make("run_failed", `The Actor run failed on Apify (HTTP ${status}).`, "Check the run log in Apify Console or retry later.");
        }
        return make("api_error", `Apify returned HTTP ${status}.`);
    }
  }
}

function extractApiMessage(bodyText: string): string | undefined {
  try {
    const body = JSON.parse(bodyText) as ApifyErrorBody;
    const message = body?.error?.message;
    return typeof message === "string" && message.trim() ? message.trim().slice(0, 500) : undefined;
  } catch {
    return undefined;
  }
}

function parseTotal(header: string | null): number | undefined {
  if (header === null) return undefined;
  const value = Number(header);
  return Number.isInteger(value) && value >= 0 ? value : undefined;
}
