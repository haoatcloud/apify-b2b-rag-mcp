import { ACTORS } from "../config/actors.js";
import { pdfMarkdownInputShape } from "../schemas/pdf-markdown.schema.js";
import { actorFieldsOf } from "./tool-runner.js";
import type { ToolDefinition } from "./types.js";

export const tool: ToolDefinition = {
  name: "convert_pdf_to_markdown",
  title: "Convert PDF to Markdown",
  actor: ACTORS.pdfToMarkdown,
  summary:
    "Convert text-based PDFs into clean Markdown with headings and tables, plus page-aware chunks for RAG and citations. Scanned PDFs without a text layer are reported, not charged.",
  inputShape: pdfMarkdownInputShape,
  actorInputFields: actorFieldsOf(pdfMarkdownInputShape),
};
