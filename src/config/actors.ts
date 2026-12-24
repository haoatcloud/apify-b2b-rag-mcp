import { APIFY_STORE_BASE_URL } from "./constants.js";

export type ActorKey = "atsJobs" | "b2bEnricher" | "pdfToMarkdown" | "imageOcr" | "podcastTranscriber";

export interface ActorPricing {
  /** Pay-per-event price in USD. */
  readonly priceUsd: number;
  /** Number of billed units the price refers to. */
  readonly perUnits: number;
  /** Human-readable billed unit, e.g. "jobs". */
  readonly unit: string;
}

export interface ActorDefinition {
  readonly key: ActorKey;
  readonly slug: string;
  /** Actor ID in "username/name" form. */
  readonly actorId: string;
  /** Actor ID in the "username~name" form used in Apify REST API paths. */
  readonly apiActorId: string;
  readonly storeUrl: string;
  readonly title: string;
  readonly pricing: ActorPricing;
}

function defineActor(
  key: ActorKey,
  slug: string,
  title: string,
  pricing: ActorPricing,
): ActorDefinition {
  return {
    key,
    slug,
    actorId: `haoatcloud/${slug}`,
    apiActorId: `haoatcloud~${slug}`,
    storeUrl: `${APIFY_STORE_BASE_URL}/${slug}`,
    title,
    pricing,
  };
}

export const ACTORS: Readonly<Record<ActorKey, ActorDefinition>> = Object.freeze({
  atsJobs: defineActor("atsJobs", "ats-public-jobs-scraper", "ATS Public Jobs Scraper", {
    priceUsd: 1.5,
    perUnits: 1000,
    unit: "job results",
  }),
  b2bEnricher: defineActor("b2bEnricher", "b2b-website-enricher", "B2B Website Enricher", {
    priceUsd: 2.0,
    perUnits: 1000,
    unit: "domains",
  }),
  pdfToMarkdown: defineActor("pdfToMarkdown", "pdf-to-markdown-rag", "PDF to Markdown RAG", {
    priceUsd: 2.0,
    perUnits: 1000,
    unit: "PDFs",
  }),
  imageOcr: defineActor("imageOcr", "image-ocr-markdown", "Image OCR to Markdown", {
    priceUsd: 3.0,
    perUnits: 1000,
    unit: "images",
  }),
  podcastTranscriber: defineActor(
    "podcastTranscriber",
    "podcast-audio-transcriber",
    "Podcast Audio Transcriber",
    { priceUsd: 4.0, perUnits: 1000, unit: "minutes" },
  ),
});

export const ACTOR_LIST: readonly ActorDefinition[] = Object.freeze(Object.values(ACTORS));

export function formatPricing(pricing: ActorPricing): string {
  return `$${pricing.priceUsd.toFixed(2)} per ${pricing.perUnits.toLocaleString("en-US")} ${pricing.unit}, no start fee`;
}
