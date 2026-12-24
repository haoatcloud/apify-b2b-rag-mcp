import type { ActorDefinition } from "../config/actors.js";
import { MAX_RESPONSE_CHARS } from "../config/constants.js";
import { ApifyClientError } from "../client/errors.js";
import type { ToolResult } from "./types.js";

export interface FormatOptions {
  readonly actor: ActorDefinition;
  readonly items: readonly unknown[];
  readonly totalItems: number | undefined;
  readonly maxResults: number;
}

export function formatSuccess(options: FormatOptions): ToolResult {
  const { actor, items, totalItems, maxResults } = options;
  const summary: Record<string, unknown> = {
    actor: actor.actorId,
    storeUrl: actor.storeUrl,
    returnedItems: items.length,
  };
  if (totalItems !== undefined) summary.totalItemsInDataset = totalItems;
  if (totalItems !== undefined && totalItems > items.length) {
    summary.note = `${totalItems - items.length} more row(s) exist in the dataset. Increase maxResults (current ${maxResults}) or download the dataset from Apify Console.`;
  } else if (items.length >= maxResults) {
    summary.note = `The response reached maxResults (${maxResults}). Increase maxResults if you expect more rows.`;
  }

  let body = JSON.stringify({ summary, items }, null, 2);
  if (body.length > MAX_RESPONSE_CHARS) {
    const fitted = fitItems(summary, items);
    body = JSON.stringify(fitted, null, 2);
  }
  return { content: [{ type: "text", text: body }] };
}

function fitItems(summary: Record<string, unknown>, items: readonly unknown[]): Record<string, unknown> {
  const kept: unknown[] = [];
  let size = JSON.stringify(summary).length + 40;
  for (const item of items) {
    const itemSize = JSON.stringify(item).length + 2;
    if (size + itemSize > MAX_RESPONSE_CHARS) break;
    kept.push(item);
    size += itemSize;
  }
  return {
    summary: {
      ...summary,
      returnedItems: kept.length,
      truncated: true,
      note: `Response exceeded ${MAX_RESPONSE_CHARS} characters; ${items.length - kept.length} fetched row(s) were omitted. Lower maxResults, request compact output where available, or fetch the dataset from Apify Console.`,
    },
    items: kept,
  };
}

export function formatError(actor: ActorDefinition, error: unknown): ToolResult {
  const message =
    error instanceof ApifyClientError
      ? error.toUserMessage()
      : `Unexpected error while running ${actor.actorId}: ${error instanceof Error ? error.message : String(error)}`;
  const payload = {
    error: true,
    actor: actor.actorId,
    storeUrl: actor.storeUrl,
    code: error instanceof ApifyClientError ? error.code : "unexpected_error",
    message,
  };
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], isError: true };
}
