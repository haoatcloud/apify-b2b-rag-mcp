import { ACTORS } from "../config/actors.js";
import { atsJobsInputShape } from "../schemas/ats-jobs.schema.js";
import { actorFieldsOf } from "./tool-runner.js";
import type { ToolDefinition } from "./types.js";

export const tool: ToolDefinition = {
  name: "scrape_ats_jobs",
  title: "Scrape ATS public jobs",
  actor: ACTORS.atsJobs,
  summary:
    "Fetch live public job postings from Greenhouse, Lever, Ashby and Workday career boards into one unified schema with locations, departments, salary ranges when published, and job/apply URLs.",
  inputShape: atsJobsInputShape,
  actorInputFields: actorFieldsOf(atsJobsInputShape),
};
