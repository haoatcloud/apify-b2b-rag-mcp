<p align="center">
  <img src="https://raw.githubusercontent.com/haoatcloud/apify-b2b-rag-mcp/main/assets/icon-512.png" width="104" height="104" alt="Apify B2B &amp; RAG MCP Server logo">
</p>

<h1 align="center">Apify B2B &amp; RAG MCP Server</h1>

<p align="center">
  Five Apify Actors for B2B lead enrichment, ATS job data, PDF and image conversion to Markdown, and podcast transcription, available as local MCP tools.
</p>

<p align="center">
  <a href="https://registry.modelcontextprotocol.io/?q=io.github.haoatcloud%2Fapify-b2b-rag-mcp"><img src="https://img.shields.io/badge/MCP_Registry-io.github.haoatcloud%2Fapify--b2b--rag--mcp-0F172A?style=flat-square" alt="Listed in the official MCP Registry"></a>
  <a href="https://github.com/haoatcloud/apify-b2b-rag-mcp/releases/tag/v0.1.0"><img src="https://img.shields.io/github/v/release/haoatcloud/apify-b2b-rag-mcp?style=flat-square&label=release&color=0D9488" alt="Release v0.1.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0F172A?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-0F172A?style=flat-square" alt="Node.js 20 or newer">
  <img src="https://img.shields.io/badge/tools-5-0EA5E9?style=flat-square" alt="5 tools">
</p>

<p align="center">
  <a href="#quick-start-60-second-setup">Quick start</a> ·
  <a href="#tools-and-pricing">Tools and pricing</a> ·
  <a href="https://github.com/haoatcloud/apify-b2b-rag-mcp/releases/download/v0.1.0/apify-b2b-rag-mcp-0.1.0.mcpb">Download .mcpb</a> ·
  <a href="https://apify.com/haoatcloud">Apify profile</a>
</p>

---

A [Model Context Protocol](https://modelcontextprotocol.io) server that lets MCP clients such as Claude Desktop, Cursor and Windsurf run five public Apify Actors from the [`haoatcloud`](https://apify.com/haoatcloud) account. The server is a thin client: it sends your tool arguments to the [Apify REST API v2](https://docs.apify.com/api/v2) with your own `APIFY_TOKEN` and returns the Actor's dataset rows.

## Why use this server

- **One install, five data sources.** Public ATS job boards, company websites, PDFs, images and podcast audio, all callable from the same MCP client.
- **Structured rows, ready for retrieval.** PDF and OCR tools return Markdown, with optional page-aware chunks for retrieval pipelines.
- **Transparent pay-per-event pricing.** Each Actor lists its own price on the Apify Store. There is no start fee, and inputs that fail or return nothing are not charged, as described on each Actor page.
- **Your token, your account.** Runs execute on the Apify account that owns the token. The server is stateless and stores no credentials.

## Tools and pricing

| Tool | Apify Actor | What it extracts | Pricing (pay per event) |
| --- | --- | --- | --- |
| `scrape_ats_jobs` | [ats-public-jobs-scraper](https://apify.com/haoatcloud/ats-public-jobs-scraper) | Live public job postings from Greenhouse, Lever, Ashby and Workday boards | $1.50 / 1,000 job results, $0 start |
| `enrich_b2b_websites` | [b2b-website-enricher](https://apify.com/haoatcloud/b2b-website-enricher) | Public company website data such as contacts, tech stack, ATS and pricing pages | $2.00 / 1,000 domains, $0 start |
| `convert_pdf_to_markdown` | [pdf-to-markdown-rag](https://apify.com/haoatcloud/pdf-to-markdown-rag) | Markdown from text-based PDFs, with tables and optional RAG chunks | $2.00 / 1,000 PDFs, $0 start |
| `ocr_image_to_markdown` | [image-ocr-markdown](https://apify.com/haoatcloud/image-ocr-markdown) | Text and Markdown recognized from images and screenshots | $3.00 / 1,000 images, $0 start |
| `transcribe_podcast_audio` | [podcast-audio-transcriber](https://apify.com/haoatcloud/podcast-audio-transcriber) | Transcripts from podcast RSS feeds, Apple Podcasts links or audio files | $4.00 / 1,000 minutes, $0 start |

Runs are charged to the Apify account that owns the token, according to each Actor's current Store pricing.

### Tool inputs

Each tool accepts the public input fields of its Actor, plus two optional execution controls:

- `maxResults`: maximum dataset rows returned in the response (default 200, max 5000).
- `runTimeoutSecs`: seconds to wait for the run (default 300, max 300, the Apify synchronous limit).

| Tool | Required input | Actor input fields |
| --- | --- | --- |
| `scrape_ats_jobs` | `boards` | `boards`, `platforms`, `titleKeywords`, `excludeTitleKeywords`, `locations`, `departments`, `postedWithinDays`, `remoteOnly`, `includeDescription`, `onlyNewSinceLastRun`, `maxItems`, `maxItemsPerBoard` |
| `enrich_b2b_websites` | `domains` | `domains`, `maxPagesPerDomain`, `includeTechStack`, `includeAts`, `includePricing`, `includeSiteFiles`, `respectRobotsTxt`, `concurrency` |
| `convert_pdf_to_markdown` | `pdfUrls` | `pdfUrls`, `pageRange`, `outputFormat`, `extractTables`, `chunkForRag`, `chunkSize`, `chunkOverlap`, `password`, `maxPdfSizeMb`, `maxConcurrency` |
| `ocr_image_to_markdown` | `imageUrls` | `imageUrls`, `languages`, `preprocess`, `includeBoundingBoxes`, `includeMarkdown`, `maxConcurrency`, `timeoutSecs`, `minConfidence` |
| `transcribe_podcast_audio` | `urls` | `urls`, `maxEpisodesPerFeed`, `maxDurationSeconds`, `modelSize`, `language`, `useNativeTranscript`, `includeSrt`, `includeVtt`, `includeSegments`, `vadFilter`, `timeoutSecs` |

<!-- Glama listing badge: replace OWNER/REPO with the Glama listing path once the server is listed.
[![haoatcloud/apify-b2b-rag-mcp MCP server](https://glama.ai/mcp/servers/haoatcloud/apify-b2b-rag-mcp/badges/score.svg)](https://glama.ai/mcp/servers/haoatcloud/apify-b2b-rag-mcp)
-->

## Quick start (60-second setup)

You need:

- Node.js 20 or newer (or Docker).
- An Apify account and API token from [Apify Console → Settings → API & Integrations](https://console.apify.com/settings/integrations). The token is read from the `APIFY_TOKEN` environment variable and sent only as an `Authorization: Bearer` header. **`APIFY_TOKEN` is required for tool calls**; `tools/list` works without it.

### Option 1: MCPB bundle (recommended for desktop clients that support MCP Bundles)

1. Download [`apify-b2b-rag-mcp-0.1.0.mcpb`](https://github.com/haoatcloud/apify-b2b-rag-mcp/releases/download/v0.1.0/apify-b2b-rag-mcp-0.1.0.mcpb) from the [v0.1.0 release](https://github.com/haoatcloud/apify-b2b-rag-mcp/releases/tag/v0.1.0).
2. Open the file with an MCPB-compatible client, or unpack it and run `node dist/index.js`.
3. Enter your Apify API token when asked. It is stored as a sensitive setting and passed to the server as `APIFY_TOKEN`.

The bundle includes the compiled server and its production dependencies, so no `npm install` is needed. Node.js 20 or newer is required.

### Option 2: From source (Claude Desktop, Cursor, Windsurf)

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

### Option 3: Docker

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

## Architecture and security

- **Stateless thin wrapper.** The server translates MCP tool calls into requests to the official Apify REST API v2 and returns dataset rows. It does not scrape sites itself.
- **No stored credentials.** `APIFY_TOKEN` is read from the environment (or from the MCPB sensitive setting) at runtime and sent only to the Apify API as a bearer header.
- **Local stdio transport.** The server runs as a local process started by your MCP client.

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
assets/       Brand icon and social preview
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
