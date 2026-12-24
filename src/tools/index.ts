import { registerToolDefinition, type ToolContext } from "./tool-runner.js";
import type { ToolDefinition, ToolRegistry } from "./types.js";
import { tool as scrapeAtsJobs } from "./scrape-ats-jobs.tool.js";
import { tool as enrichB2bWebsites } from "./enrich-b2b-websites.tool.js";
import { tool as convertPdfToMarkdown } from "./convert-pdf-to-markdown.tool.js";
import { tool as ocrImageToMarkdown } from "./ocr-image-to-markdown.tool.js";
import { tool as transcribePodcastAudio } from "./transcribe-podcast-audio.tool.js";

export const TOOLS: readonly ToolDefinition[] = Object.freeze([
  scrapeAtsJobs,
  enrichB2bWebsites,
  convertPdfToMarkdown,
  ocrImageToMarkdown,
  transcribePodcastAudio,
]);

export function registerAllTools(registry: ToolRegistry, context: ToolContext): void {
  for (const tool of TOOLS) {
    registerToolDefinition(registry, tool, context);
  }
}

export * from "./types.js";
export { runTool, buildActorInput, describeTool, type ToolContext } from "./tool-runner.js";
