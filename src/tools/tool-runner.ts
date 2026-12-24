import type { ApifyClient } from "../client/apify-client.js";
import type { RuntimeConfig } from "../config/env.js";
import { formatPricing } from "../config/actors.js";
import { formatError, formatSuccess } from "./result-formatter.js";
import type { ToolDefinition, ToolRegistry, ToolResult } from "./types.js";

export interface ToolContext {
  readonly client: ApifyClient;
  readonly config: RuntimeConfig;
}

const RUN_CONTROL_FIELDS = ["maxResults", "runTimeoutSecs"] as const;

export function buildActorInput(tool: ToolDefinition, args: Record<string, unknown>): Record<string, unknown> {
  const input: Record<string, unknown> = {};
  for (const field of tool.actorInputFields) {
    const value = args[field];
    if (value !== undefined) input[field] = value;
  }
  return input;
}

export async function runTool(
  tool: ToolDefinition,
  args: Record<string, unknown>,
  context: ToolContext,
): Promise<ToolResult> {
  const maxResults =
    typeof args.maxResults === "number" ? args.maxResults : context.config.defaultMaxResults;
  const timeoutSecs =
    typeof args.runTimeoutSecs === "number" ? args.runTimeoutSecs : context.config.defaultRunTimeoutSecs;

  try {
    const result = await context.client.runActorSyncGetDatasetItems({
      apiActorId: tool.actor.apiActorId,
      input: buildActorInput(tool, args),
      timeoutSecs,
      maxItems: maxResults,
    });
    return formatSuccess({
      actor: tool.actor,
      items: result.items,
      totalItems: result.totalItems,
      maxResults,
    });
  } catch (error) {
    return formatError(tool.actor, error);
  }
}

export function describeTool(tool: ToolDefinition): string {
  return [
    tool.summary,
    `Runs the Apify Actor ${tool.actor.actorId} (${tool.actor.storeUrl}) on the caller's Apify account using APIFY_TOKEN.`,
    `Pricing: pay per event, ${formatPricing(tool.actor.pricing)}; failed or empty inputs are not charged.`,
  ].join(" ");
}

export function registerToolDefinition(registry: ToolRegistry, tool: ToolDefinition, context: ToolContext): void {
  registry.registerTool(
    tool.name,
    {
      title: tool.title,
      description: describeTool(tool),
      inputSchema: tool.inputShape,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    (args) => runTool(tool, args ?? {}, context),
  );
}

export function actorFieldsOf(shape: Record<string, unknown>): readonly string[] {
  return Object.keys(shape).filter((key) => !(RUN_CONTROL_FIELDS as readonly string[]).includes(key));
}
