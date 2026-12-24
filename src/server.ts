import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ApifyClient, type ApifyClientDeps } from "./client/index.js";
import { SERVER_NAME, SERVER_VERSION, loadConfig, type RuntimeConfig } from "./config/index.js";
import { registerAllTools, type ToolRegistry } from "./tools/index.js";

export interface CreateServerOptions {
  readonly config?: RuntimeConfig;
  readonly clientDeps?: ApifyClientDeps;
}

export function createServer(options: CreateServerOptions = {}): McpServer {
  const config = options.config ?? loadConfig();
  const client = new ApifyClient(config, options.clientDeps ?? {});

  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        "Tools run public Apify Actors from the haoatcloud account on the user's own Apify account. Set APIFY_TOKEN before calling a tool. Each run is billed pay-per-event by Apify.",
    },
  );

  registerAllTools(server as unknown as ToolRegistry, { client, config });
  return server;
}
