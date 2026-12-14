#!/usr/bin/env node
/**
 * Writes src/features/songs/data-summaries.json: for each imported score in
 * src/features/songs/data, the hands it uses, its length in beats and its lowest
 * and highest notes. Song lists show these without downloading the notes.
 * Run after adding or re-converting a score: `npm run songs:summaries`.
 * (A unit test checks the summaries still match the data.)
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIR = new URL("../src/features/songs/data/", import.meta.url).pathname;
const OUT = new URL("../src/features/songs/data-summaries.json", import.meta.url).pathname;

const summaries = {};
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()) {
  const { ticksPerBeat, R, L } = JSON.parse(readFileSync(join(DIR, file), "utf8"));
  const notes = [...R, ...L];
  summaries[file.replace(/\.json$/, "")] = {
    hands: L.length ? ["R", "L"] : ["R"],
    length: Math.max(...notes.map(([, start, duration]) => start / ticksPerBeat + duration / ticksPerBeat)),
    low: Math.min(...notes.map(([midi]) => midi)),
    high: Math.max(...notes.map(([midi]) => midi)),
  };
}
writeFileSync(OUT, JSON.stringify(summaries, null, 1) + "\n");
console.log(`Wrote ${Object.keys(summaries).length} summaries to ${OUT}`);
