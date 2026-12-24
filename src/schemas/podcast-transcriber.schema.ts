import { z } from "zod";
import { runControlShape, stringList } from "./common.js";

export const WHISPER_MODEL_SIZES = ["tiny", "base"] as const;

/** Mirrors the public input schema of haoatcloud/podcast-audio-transcriber. */
export const podcastTranscriberInputShape = {
  urls: stringList(
    "Podcast RSS feed URLs, Apple Podcasts links (podcasts.apple.com/.../id...), or direct MP3, M4A, WAV, OGG, MP4 or WEBM links. YouTube, TikTok and Instagram pages are not supported.",
  ),
  maxEpisodesPerFeed: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Newest episodes to take from each RSS feed or Apple Podcasts show. Default: 1."),
  maxDurationSeconds: z
    .number()
    .int()
    .min(0)
    .max(14400)
    .optional()
    .describe("Transcribe only the first N seconds of each episode. 0 = full episode. Default: 0."),
  modelSize: z.enum(WHISPER_MODEL_SIZES).optional().describe("tiny (default, fastest) or base (slower, usually more accurate)."),
  language: z
    .string()
    .optional()
    .describe("Spoken language as an ISO 639-1 code such as en or zh, or auto. Default: auto."),
  useNativeTranscript: z
    .boolean()
    .optional()
    .describe("Return the publisher transcript from the RSS feed when available, at no transcription charge. Default: true."),
  includeSrt: z.boolean().optional().describe("Add SRT subtitles with timestamps. Default: true."),
  includeVtt: z.boolean().optional().describe("Add WebVTT subtitles with timestamps. Default: true."),
  includeSegments: z.boolean().optional().describe("Add timestamped segments. Default: true."),
  vadFilter: z
    .boolean()
    .optional()
    .describe("Skip silent parts of the audio. Default: false."),
  timeoutSecs: z
    .number()
    .int()
    .min(30)
    .max(1800)
    .optional()
    .describe("Maximum time allowed to transcribe one episode. Default: 300."),
  ...runControlShape,
} as const;

export const podcastTranscriberInputSchema = z.object(podcastTranscriberInputShape);
export type PodcastTranscriberInput = z.infer<typeof podcastTranscriberInputSchema>;
