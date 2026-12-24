import { z } from "zod";
import { runControlShape, stringList } from "./common.js";

/** Mirrors the public input schema of haoatcloud/b2b-website-enricher. */
export const b2bEnricherInputShape = {
  domains: stringList(
    "Company domains (e.g. 'linear.app') or full URLs (e.g. 'https://stripe.com'). Duplicates are removed.",
  ),
  maxPagesPerDomain: z
    .number()
    .int()
    .min(1)
    .max(8)
    .optional()
    .describe("Cap on core HTML pages fetched per domain (homepage plus contact, about, careers, pricing). Default: 5."),
  includeTechStack: z
    .boolean()
    .optional()
    .describe("Detect CMS, analytics, CRM, chat, frameworks, CDN and consent platforms. Default: true."),
  includeAts: z
    .boolean()
    .optional()
    .describe("Detect career boards (Greenhouse, Ashby, Lever, Workday, SmartRecruiters, BambooHR, Recruitee). Default: true."),
  includePricing: z
    .boolean()
    .optional()
    .describe("Extract plan names, prices, currencies and billing intervals. Default: true."),
  includeSiteFiles: z
    .boolean()
    .optional()
    .describe("Check robots.txt, llms.txt and sitemap XML. Default: true."),
  respectRobotsTxt: z
    .boolean()
    .optional()
    .describe("Honor robots.txt Disallow rules when fetching secondary subpages. Default: true."),
  concurrency: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .describe("Number of domains processed in parallel. Default: 5."),
  ...runControlShape,
} as const;

export const b2bEnricherInputSchema = z.object(b2bEnricherInputShape);
export type B2bEnricherInput = z.infer<typeof b2bEnricherInputSchema>;
