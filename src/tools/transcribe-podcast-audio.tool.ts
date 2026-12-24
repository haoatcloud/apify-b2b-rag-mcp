import { ACTORS } from "../config/actors.js";
import { podcastTranscriberInputShape } from "../schemas/podcast-transcriber.schema.js";
import { actorFieldsOf } from "./tool-runner.js";
import type { ToolDefinition } from "./types.js";

export const tool: ToolDefinition = {
  name: "transcribe_podcast_audio",
  title: "Transcribe podcast audio",
  actor: ACTORS.podcastTranscriber,
  summary:
    "Transcribe podcast episodes from RSS feeds, Apple Podcasts links or direct audio/video files, returning timestamped text with optional SRT/VTT subtitles and segments.",
  inputShape: podcastTranscriberInputShape,
  actorInputFields: actorFieldsOf(podcastTranscriberInputShape),
};
