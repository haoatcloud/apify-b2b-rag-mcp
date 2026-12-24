export type ApifyClientErrorCode =
  | "missing_token"
  | "unauthorized"
  | "payment_required"
  | "not_found"
  | "invalid_input"
  | "rate_limited"
  | "run_timeout"
  | "run_failed"
  | "network_error"
  | "invalid_response"
  | "api_error";

export class ApifyClientError extends Error {
  readonly code: ApifyClientErrorCode;
  readonly status: number | undefined;
  readonly actorId: string;
  readonly hint: string | undefined;

  constructor(options: {
    code: ApifyClientErrorCode;
    message: string;
    actorId: string;
    status?: number;
    hint?: string;
    cause?: unknown;
  }) {
    super(options.message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "ApifyClientError";
    this.code = options.code;
    this.status = options.status;
    this.actorId = options.actorId;
    this.hint = options.hint;
  }

  toUserMessage(): string {
    const parts = [`[${this.code}] ${this.message}`];
    if (this.hint) parts.push(this.hint);
    return parts.join(" ");
  }
}
