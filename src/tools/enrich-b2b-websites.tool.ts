import { ACTORS } from "../config/actors.js";
import { b2bEnricherInputShape } from "../schemas/b2b-enricher.schema.js";
import { actorFieldsOf } from "./tool-runner.js";
import type { ToolDefinition } from "./types.js";

export const tool: ToolDefinition = {
  name: "enrich_b2b_websites",
  title: "Enrich B2B websites",
  actor: ACTORS.b2bEnricher,
  summary:
    "Enrich company domains with public website data: company name and description, emails, phones, social profiles, tech stack, detected ATS career board, pricing plans, llms.txt and sitemap details.",
  inputShape: b2bEnricherInputShape,
  actorInputFields: actorFieldsOf(b2bEnricherInputShape),
};
