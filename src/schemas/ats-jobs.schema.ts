import { z } from "zod";
import { optionalStringList, runControlShape, stringList } from "./common.js";

export const ATS_PLATFORMS = ["greenhouse", "lever", "ashby", "workday"] as const;

/** Mirrors the public input schema of haoatcloud/ats-public-jobs-scraper. */
export const atsJobsInputShape = {
  boards: stringList(
    "Company board tokens (e.g. 'anthropic'), prefixed tokens ('greenhouse:anthropic', 'ashby:ramp', 'lever:palantir'), or full ATS career board URLs (Greenhouse, Lever, Ashby, or Workday).",
  ),
  platforms: z
    .array(z.enum(ATS_PLATFORMS))
    .optional()
    .describe(
      "ATS platforms to query when auto-resolving bare company tokens. Default: greenhouse, lever, ashby, workday.",
    ),
  titleKeywords: optionalStringList(
    "Keep a job only when its title contains at least one of these case-insensitive keywords.",
  ),
  excludeTitleKeywords: optionalStringList(
    "Exclude jobs whose title contains any of these case-insensitive keywords.",
  ),
  locations: optionalStringList(
    "Case-insensitive substrings matched against job locations (e.g. 'San Francisco', 'London', 'Remote').",
  ),
  departments: optionalStringList(
    "Case-insensitive substrings matched against department and team names (e.g. 'Engineering', 'Sales').",
  ),
  postedWithinDays: z
    .number()
    .int()
    .min(1)
    .max(3650)
    .optional()
    .describe("Keep only jobs first published or updated within the last N days."),
  remoteOnly: z
    .boolean()
    .optional()
    .describe("Return only jobs explicitly marked as remote. Default: false."),
  includeDescription: z
    .boolean()
    .optional()
    .describe("Include descriptionHtml and descriptionText in each job. Default: true. Set false for compact results."),
  onlyNewSinceLastRun: z
    .boolean()
    .optional()
    .describe("Emit only postings not seen in earlier runs of the Actor (tracked per board). Default: false."),
  maxItems: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Global cap on total job records emitted across all boards."),
  maxItemsPerBoard: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Cap on job records emitted per board. Default: 500."),
  ...runControlShape,
} as const;

export const atsJobsInputSchema = z.object(atsJobsInputShape);
export type AtsJobsInput = z.infer<typeof atsJobsInputSchema>;
