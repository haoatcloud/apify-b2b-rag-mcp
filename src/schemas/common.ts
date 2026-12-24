import { z } from "zod";
import {
  APIFY_SYNC_MAX_TIMEOUT_SECS,
  MAX_RESULTS_LIMIT,
} from "../config/constants.js";

/** Non-empty list of non-empty strings, mirroring Apify "stringList" inputs. */
export const stringList = (description: string) =>
  z.array(z.string().trim().min(1)).min(1).describe(description);

export const optionalStringList = (description: string) =>
  z.array(z.string().trim().min(1)).optional().describe(description);

/**
 * MCP-only execution controls shared by every tool. They map to query
 * parameters of the Apify run-sync endpoint, not to Actor input fields.
 */
export const runControlShape = {
  maxResults: z
    .number()
    .int()
    .min(1)
    .max(MAX_RESULTS_LIMIT)
    .optional()
    .describe(
      `Maximum number of dataset rows to return in this response (default ${200}, max ${MAX_RESULTS_LIMIT}). Does not limit what the Actor processes or bills.`,
    ),
  runTimeoutSecs: z
    .number()
    .int()
    .min(10)
    .max(APIFY_SYNC_MAX_TIMEOUT_SECS)
    .optional()
    .describe(
      `Seconds to wait for the Actor run to finish (default ${300}, max ${APIFY_SYNC_MAX_TIMEOUT_SECS}).`,
    ),
} as const;

export const runControlSchema = z.object(runControlShape);

export type RunControls = z.infer<typeof runControlSchema>;
