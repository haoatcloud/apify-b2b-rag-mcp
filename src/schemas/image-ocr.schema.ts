import { z } from "zod";
import { runControlShape, stringList } from "./common.js";

/** Mirrors the public input schema of haoatcloud/image-ocr-markdown. */
export const imageOcrInputShape = {
  imageUrls: stringList("Direct links to image or screenshot files. Duplicates are removed."),
  languages: z
    .string()
    .optional()
    .describe("Tesseract language codes joined with '+'. Built-in: eng and chi_sim. Use eng+chi_sim for mixed screenshots. Default: eng."),
  preprocess: z
    .boolean()
    .optional()
    .describe("Fix rotation, flatten transparency, upscale and enhance low-contrast images. Default: true."),
  includeBoundingBoxes: z
    .boolean()
    .optional()
    .describe("Return each detected text line with its bounding box and confidence. Default: true."),
  includeMarkdown: z
    .boolean()
    .optional()
    .describe("Return a Markdown version of the text that keeps paragraphs and line breaks. Default: true."),
  maxConcurrency: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .describe("Images downloaded and recognized at the same time. Default: 4."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(120)
    .optional()
    .describe("Time limit for one image; images exceeding it fail and are not charged. Default: 30."),
  minConfidence: z
    .number()
    .int()
    .min(0)
    .max(100)
    .optional()
    .describe("Drop recognized words below this confidence (0-100). Default: 0."),
  ...runControlShape,
} as const;

export const imageOcrInputSchema = z.object(imageOcrInputShape);
export type ImageOcrInput = z.infer<typeof imageOcrInputSchema>;
