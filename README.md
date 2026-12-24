# Apify B2B & RAG MCP Server

A [Model Context Protocol](https://modelcontextprotocol.io) server that lets MCP clients such as Claude Desktop, Cursor and Windsurf run five public Apify Actors from the [`haoatcloud`](https://apify.com/haoatcloud) account. The server is a thin client: it sends your tool arguments to the [Apify REST API v2](https://docs.apify.com/api/v2) with your own `APIFY_TOKEN` and returns the Actor's dataset rows.

## Tools

| Tool | Apify Actor | Required input | Pricing (pay per event) |
| --- | --- | --- | --- |
| `scrape_ats_jobs` | [ats-public-jobs-scraper](https://apify.com/haoatcloud/ats-public-jobs-scraper) | `boards` | $1.50 / 1,000 job results, $0 start |
| `enrich_b2b_websites` | [b2b-website-enricher](https://apify.com/haoatcloud/b2b-website-enricher) | `domains` | $2.00 / 1,000 domains, $0 start |
| `convert_pdf_to_markdown` | [pdf-to-markdown-rag](https://apify.com/haoatcloud/pdf-to-markdown-rag) | `pdfUrls` | $2.00 / 1,000 PDFs, $0 start |
| `ocr_image_to_markdown` | [image-ocr-markdown](https://apify.com/haoatcloud/image-ocr-markdown) | `imageUrls` | $3.00 / 1,000 images, $0 start |
| `transcribe_podcast_audio` | [podcast-audio-transcriber](https://apify.com/haoatcloud/podcast-audio-transcriber) | `urls` | $4.00 / 1,000 minutes, $0 start |

Runs are charged to the Apify account that owns the token, according to each Actor's current Store pricing. Inputs that fail or return nothing are not charged, as described on each Actor page.

### Tool inputs

Each tool accepts the public input fields of its Actor, plus two optional execution controls:

- `maxResults`: maximum dataset rows returned in the response (default 200, max 5000).
- `runTimeoutSecs`: seconds to wait for the run (default 300, max 300, the Apify synchronous limit).

| Tool | Actor input fields |
| --- | --- |
| `scrape_ats_jobs` | `boards`, `platforms`, `titleKeywords`, `excludeTitleKeywords`, `locations`, `departments`, `postedWithinDays`, `remoteOnly`, `includeDescription`, `onlyNewSinceLastRun`, `maxItems`, `maxItemsPerBoard` |
| `enrich_b2b_websites` | `domains`, `maxPagesPerDomain`, `includeTechStack`, `includeAts`, `includePricing`, `includeSiteFiles`, `respectRobotsTxt`, `concurrency` |
| `convert_pdf_to_markdown` | `pdfUrls`, `pageRange`, `outputFormat`, `extractTables`, `chunkForRag`, `chunkSize`, `chunkOverlap`, `password`, `maxPdfSizeMb`, `maxConcurrency` |
| `ocr_image_to_markdown` | `imageUrls`, `languages`, `preprocess`, `includeBoundingBoxes`, `includeMarkdown`, `maxConcurrency`, `timeoutSecs`, `minConfidence` |
| `transcribe_podcast_audio` | `urls`, `maxEpisodesPerFeed`, `maxDurationSeconds`, `modelSize`, `language`, `useNativeTranscript`, `includeSrt`, `includeVtt`, `includeSegments`, `vadFilter`, `timeoutSecs` |

<!-- Glama listing badge: replace OWNER/REPO with the Glama listing path once the server is listed.
[![haoatcloud/apify-b2b-rag-mcp MCP server](https://glama.ai/mcp/servers/haoatcloud/apify-b2b-rag-mcp/badges/score.svg)](https://glama.ai/mcp/servers/haoatcloud/apify-b2b-rag-mcp)
-->

## Prerequisites

- Node.js 20 or newer (or Docker).
- An Apify account and API token from [Apify Console → Settings → API & Integrations](https://console.apify.com/settings/integrations). The token is read from the `APIFY_TOKEN` environment variable and sent only as an `Authorization: Bearer` header.

## Installation

### MCPB bundle (recommended for desktop clients that support MCP Bundles)

1. Download `apify-b2b-rag-mcp-0.1.0.mcpb` from the [v0.1.0 release](https://github.com/haoatcloud/apify-b2b-rag-mcp/releases/tag/v0.1.0).
2. Open the file with an MCPB-compatible client, or unpack it and run `node dist/index.js`.
3. Enter your Apify API token when asked. It is stored as a sensitive setting and passed to the server as `APIFY_TOKEN`.

The bundle includes the compiled server and its production dependencies, so no `npm install` is needed. Node.js 20 or newer is required.

### From source

```bash
git clone https://github.com/haoatcloud/apify-b2b-rag-mcp.git
cd apify-b2b-rag-mcp
npm ci
npm run build
```

```json
{
  "mcpServers": {
    "apify-b2b-rag": {
      "command": "node",
      "args": ["/absolute/path/to/apify-b2b-rag-mcp/dist/index.js"],
      "env": {
        "APIFY_TOKEN": "<your-apify-token>"
      }
    }
  }
}
```

### Docker

```bash
docker build -t apify-b2b-rag-mcp .
```

```json
{
  "mcpServers": {
    "apify-b2b-rag": {
      "command": "docker",
      "args": ["run", "--rm", "-i", "-e", "APIFY_TOKEN", "apify-b2b-rag-mcp"],
      "env": {
        "APIFY_TOKEN": "<your-apify-token>"
      }
    }
  }
}
```

### Client locations

| Client | Where the configuration goes |
| --- | --- |
| Claude Desktop | `claude_desktop_config.json` (Settings → Developer → Edit Config). Use the JSON above unchanged. |
| Cursor | `~/.cursor/mcp.json` globally or `.cursor/mcp.json` in a project. Use the JSON above unchanged. |
| Windsurf | `~/.codeium/windsurf/mcp_config.json`. Use the JSON above unchanged. |

Restart the client after saving the configuration.

## Optional environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `APIFY_TOKEN` | none | Apify API token. Required for tool calls; `tools/list` works without it. |
| `APIFY_RUN_TIMEOUT_SECS` | `300` | Default synchronous wait, capped at 300. |
| `APIFY_MAX_RESULTS` | `200` | Default maximum dataset rows returned per call. |
| `APIFY_API_BASE_URL` | `https://api.apify.com/v2` | Override only for testing. |

## Errors

Tool errors are returned as MCP error results with a `code` and a hint, for example `missing_token`, `unauthorized`, `payment_required`, `run_timeout` or `rate_limited`. Long-running podcast transcription can exceed the 300-second synchronous limit; in that case the run may still finish in Apify Console, and splitting feeds or limiting `maxDurationSeconds` helps.

## Project layout

```
src/
  config/     Actor catalog, constants and environment parsing
  client/     Apify REST API v2 client and error mapping
  schemas/    Zod input schemas mirroring each Actor's public input schema
  tools/      One module per MCP tool, shared runner, result formatting, registration
  server.ts   MCP server factory
  index.ts    stdio entry point
tests/        Unit tests (node:test) with a mocked fetch
scripts/      Build helper and stdio smoke test
```

## Development

```bash
npm ci
npm run typecheck
npm run build
npm test
npm run smoke:stdio
npm run build:mcpb
```

`npm run build:mcpb` creates `apify-b2b-rag-mcp-<version>.mcpb` and prints its SHA-256. The bundle is built reproducibly, so the same source produces the same hash.

`npm run smoke:stdio` starts the built server over stdio, performs the MCP handshake and prints `tools/list`. It does not need an Apify token.

## License

[MIT](LICENSE) © 2026 Hao Wu
