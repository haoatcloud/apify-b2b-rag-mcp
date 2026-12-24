import { z } from "zod";
import { runControlShape, stringList } from "./common.js";

export const PDF_OUTPUT_FORMATS = ["markdown", "text", "json"] as const;

/** Mirrors the public input schema of haoatcloud/pdf-to-markdown-rag. */
export const pdfMarkdownInputShape = {
  pdfUrls: stringList(
    "Direct links to PDF files (e.g. https://arxiv.org/pdf/1706.03762) or pages that link to a PDF (e.g. https://arxiv.org/abs/1706.03762). Duplicates are removed.",
  ),
  pageRange: z
    .string()
    .optional()
    .describe('Optional 1-based pages to extract, e.g. "1-5" or "1-3, 5". Empty means every page.'),
  outputFormat: z
    .enum(PDF_OUTPUT_FORMATS)
    .optional()
    .describe("markdown (default), text, or json for structured consumers."),
  extractTables: z
    .boolean()
    .optional()
    .describe("Detect tables and embed them as Markdown tables. Default: true."),
  chunkForRag: z
    .boolean()
    .optional()
    .describe("Split text into chunks that never cross page boundaries, keeping page numbers for citations. Default: true."),
  chunkSize: z
    .number()
    .int()
    .min(200)
    .max(8000)
    .optional()
    .describe("Maximum characters per chunk. Default: 1200."),
  chunkOverlap: z
    .number()
    .int()
    .min(0)
    .max(4000)
    .optional()
    .describe("Characters repeated between consecutive chunks on the same page. Default: 150."),
  password: z.string().optional().describe("Optional password for encrypted PDFs."),
  maxPdfSizeMb: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe("Skip files larger than this limit; skipped files are not charged. Default: 25."),
  maxConcurrency: z
    .number()
    .int()
    .min(1)
    .max(8)
    .optional()
    .describe("PDFs downloaded and parsed at the same time. Default: 3."),
  ...runControlShape,
} as const;

export const pdfMarkdownInputSchema = z.object(pdfMarkdownInputShape);
export type PdfMarkdownInput = z.infer<typeof pdfMarkdownInputSchema>;
