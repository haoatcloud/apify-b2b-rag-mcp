import { ACTORS } from "../config/actors.js";
import { imageOcrInputShape } from "../schemas/image-ocr.schema.js";
import { actorFieldsOf } from "./tool-runner.js";
import type { ToolDefinition } from "./types.js";

export const tool: ToolDefinition = {
  name: "ocr_image_to_markdown",
  title: "OCR image to Markdown",
  actor: ACTORS.imageOcr,
  summary:
    "Recognize text in images and screenshots (English and Simplified Chinese) and return plain text, Markdown, and per-line bounding boxes with confidence.",
  inputShape: imageOcrInputShape,
  actorInputFields: actorFieldsOf(imageOcrInputShape),
};
