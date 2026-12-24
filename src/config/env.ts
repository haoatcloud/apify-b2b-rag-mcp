import {
  APIFY_API_BASE_URL,
  APIFY_SYNC_MAX_TIMEOUT_SECS,
  APIFY_TOKEN_ENV,
  DEFAULT_MAX_RESULTS,
  DEFAULT_RUN_TIMEOUT_SECS,
  MAX_RESULTS_LIMIT,
} from "./constants.js";

export interface RuntimeConfig {
  /** Apify API token supplied by the user. Undefined when not configured. */
  readonly apifyToken: string | undefined;
  readonly apiBaseUrl: string;
  readonly defaultRunTimeoutSecs: number;
  readonly defaultMaxResults: number;
}

export type EnvSource = Readonly<Record<string, string | undefined>>;

function readPositiveInt(raw: string | undefined, fallback: number, max: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) return fallback;
  return Math.min(value, max);
}

function readToken(raw: string | undefined): string | undefined {
  const token = raw?.trim();
  return token ? token : undefined;
}

function readBaseUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return APIFY_API_BASE_URL;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return APIFY_API_BASE_URL;
    return value.replace(/\/+$/, "");
  } catch {
    return APIFY_API_BASE_URL;
  }
}

export function loadConfig(env: EnvSource = process.env): RuntimeConfig {
  return {
    apifyToken: readToken(env[APIFY_TOKEN_ENV]),
    apiBaseUrl: readBaseUrl(env.APIFY_API_BASE_URL),
    defaultRunTimeoutSecs: readPositiveInt(
      env.APIFY_RUN_TIMEOUT_SECS,
      DEFAULT_RUN_TIMEOUT_SECS,
      APIFY_SYNC_MAX_TIMEOUT_SECS,
    ),
    defaultMaxResults: readPositiveInt(env.APIFY_MAX_RESULTS, DEFAULT_MAX_RESULTS, MAX_RESULTS_LIMIT),
  };
}
