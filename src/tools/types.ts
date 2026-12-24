import type { ActorDefinition } from "../config/actors.js";

export interface ToolAnnotations {
  readonly readOnlyHint: boolean;
  readonly destructiveHint: boolean;
  readonly idempotentHint: boolean;
  readonly openWorldHint: boolean;
}

export interface ToolTextContent {
  readonly type: "text";
  readonly text: string;
}

export interface ToolResult {
  readonly content: ToolTextContent[];
  readonly isError?: boolean;
  readonly [key: string]: unknown;
}

/** Minimal registration surface so tool modules stay independent of SDK generics. */
export interface ToolRegistry {
  registerTool(
    name: string,
    config: {
      title?: string;
      description?: string;
      inputSchema?: Record<string, unknown>;
      annotations?: ToolAnnotations;
    },
    cb: (args: Record<string, unknown>) => Promise<ToolResult>,
  ): unknown;
}

export interface ToolDefinition {
  readonly name: string;
  readonly title: string;
  readonly actor: ActorDefinition;
  /** Actor-specific description; pricing and billing notes are appended at registration. */
  readonly summary: string;
  readonly inputShape: Record<string, unknown>;
  /** Names of Actor input fields that are forwarded to the Actor. */
  readonly actorInputFields: readonly string[];
}
