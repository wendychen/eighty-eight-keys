import type { NoteData, NoteLoader, NoteSummary } from "@/music/song";
import summaries from "./data-summaries.json";

/**
 * Imported scores' note data, one file per song in ./data. Each file becomes its
 * own small download, fetched when the song is opened (or prefetched for offline
 * use), so the app's first load doesn't carry every song's notes. Song lists use
 * the summaries in data-summaries.json instead (`npm run songs:summaries`).
 */
const FILES = import.meta.glob<NoteData>("./data/*.json", { import: "default" });
const SUMMARIES = summaries as Record<string, NoteSummary>;

export const noteData = (name: string): NoteLoader => {
  const load = FILES[`./data/${name}.json`];
  const summary = SUMMARIES[name];
  if (!load) throw new Error(`No note data file "${name}.json"`);
  if (!summary) throw new Error(`No summary for "${name}.json": run npm run songs:summaries`);
  return { load, summary };
};

