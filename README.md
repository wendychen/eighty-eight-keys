# Eighty-Eight Keys

Learn piano in the browser by playing real songs. Take short lessons or pick a song, watch the notes fall toward the keys, and play along on your computer keyboard, a touchscreen or a MIDI keyboard.

## Features

- **Lessons**: a 10-lesson course in three units, from finding middle C to chords, the left hand, hands together and playing in time. Each lesson mixes short explanations, "find the key" and "hold the chord" exercises, and short pieces.
- **Song library**: 113 pieces from first-day beginner to hard, across classical, jazz & ragtime, pop, rock, traditional and studies. The classics, marches, Joplin rags, hymns and 19th-century popular songs (Bach, Beethoven, Brahms, Burgmüller, Chopin, Czerny, Debussy, Foster, Grieg, Handel, Haydn, Joplin, Kuhlau, Mendelssohn, Mozart, Pachelbel, Rameau, Satie, Scarlatti, Schubert, Scriabin, Sousa, Tchaikovsky, Verdi, Hanon…) are complete, converted note-for-note from public Mutopia Project editions; the modern jazz, pop and rock pieces are originals written for the app (copyrighted songs aren't included); beginner songs and études have fingering.
- **Practice modes**
  - *Wait for me*: the song pauses until you play the right note.
  - *Play along*: the song keeps time and scores your accuracy and timing.
  - *Listen*: hear the whole piece first.
- **Practice tools**: speed control (25–150%), right hand / left hand / both (the other hand is played for you), metronome, and looping four-bar sections.
- **Results and progress**: accuracy, wrong keys, timing and a 1–3 star rating per song; a practice streak, a 16-week practice calendar and "continue where you left off". Everything is saved in the browser.
- **Free play**: full 88-key piano with chord names, sustain pedal and octave shifting.
- **Real piano sound**: Salamander Grand Piano samples, with a synth fallback if they fail to load.
- **Works offline and installs as an app**: after one visit the app, its songs and the piano sound are cached (song notes download in the background once the page is idle, unless the browser asks to save data).
- **Accessible**: keyboard navigable with visible focus, skip link, reduced-motion support, and no axe-core violations in either theme.
- **Design**: an "engraved concert hall" look: public-domain composer portraits printed as green-ink engravings, paper grain, staff-line and double-rule ornaments, programme-style lists. Light "meadow" theme by default, with a dark mode.
- **MIDI keyboards**: Web MIDI support (Chrome, Edge, Opera), including velocity and the sustain pedal.

## Computer keyboard

Two layouts, switchable in Free play:

```
Two-hand layout (default): each hand has its own section
 1 2 3 4 5 6 7 8 9 0 - =         right hand, black keys (between the white keys below)
  Q W E R T Y U I O P [ ]        right hand, white keys
 A S D F G H J K L ;             left hand, black keys
  Z X C V B N M , . /            left hand, white keys
 ← →  shift the left hand       ↓ ↑  shift the right hand

One-row layout:
  W E   T Y U   O P              black keys
 A S D F G H J K L ; '           white keys from C;  Z X C V B N M = octave below
 -  =  shift octave

Space  sustain pedal            Enter  start / pause a song
```

Each section can start on any white key, with the black keys always in piano position on the row above. In songs, each section follows its hand's music, sliding just before the notes arrive, so every note you need has a key (the letters on the on-screen piano always show which). Keys are matched by physical position, so this works on QWERTY, AZERTY, Dvorak and other layouts.

## Development

Requires Node.js 20+.

```sh
npm install
npm run dev        # http://localhost:8080
npm test           # unit tests (Vitest)
npm run test:e2e   # end-to-end tests (Playwright) against a production build
npm run test:all   # lint + unit + end-to-end
npm run lint
npm run build      # type-check + production build
```

### Tests

- **Unit (Vitest, `src/**/*.test.ts`)**: note maths, key layouts, the song notation, the practice engine, streaks and lessons. Every song is played through in wait mode with both hands, and every song × hand choice × mode is checked to have a laptop key for each note when it's due.
- **End-to-end (Playwright, `e2e/`)**: every page renders without errors; free play on the laptop, mouse and touch; a complete song played from laptop keys with results saved; Canon in D and Prelude in C played with both hands from the laptop; lessons; theme persistence; offline use; phone layout; and an axe-core accessibility scan of every page in both themes. Locally the installed Google Chrome is used; run `npx playwright install chromium` if you don't have it.
- **CI (`.github/workflows/ci.yml`)**: lint, types and unit tests; the Playwright suite; and a Docker build with a smoke test, on every push to `main` and every pull request.

### Project layout

```
src/
  audio/            piano sound engine (samples, envelopes, sustain, scheduling)
  music/            note maths, keyboard mapping, song notation parser
  input/            note bus: computer keyboard, mouse/touch and MIDI all feed one stream
  features/
    keyboard/       on-screen piano and the key geometry shared with falling notes
    practice/       practice session logic (pure and tested), usePractice hook, falling-notes canvas
    lessons/        curriculum, step types and answer matching
    progress/       streaks, practice calendar and stat tiles
    songs/          song catalog, song files and pattern generators for études
  stores/           settings and progress (Zustand, persisted to localStorage)
  pages/            Home, Lessons, Lesson, Songs, Practice, FreePlay, Progress
```

### Importing complete pieces

See `scripts/import-mutopia/README.md`. Sources and licences are in `CREDITS.md`.

Each imported score's notes are a separate download, fetched when the song is opened, so the first page load stays small (about 170 KB of gzipped JavaScript). Song lists use a summary of each score instead (hands, length, range) from `src/features/songs/data-summaries.json`: run `npm run songs:summaries` after adding or re-converting a score. A unit test fails if the summaries are out of date.

### Adding a song

Songs live in `src/features/songs/library/` and use a compact notation, one line per hand:

```ts
right: "E4:3/1 D4:2 C4:1 D4:2 | E4:3 E4:3 E4:3/2 |",
left:  "C3:5/4 | G3:1/4 |",
```

| Token | Meaning |
| --- | --- |
| `C4` | a note; lasts as long as the previous one (1 beat at the start) |
| `C4/2` | lasts 2 beats (`/0.5` = eighth, `/1.5` = dotted quarter) |
| `C4/0.5t` | triplet (duration × 2/3) |
| `C4/0.25~2` | next note after 0.25 beats, but this one rings for 2 (held bass under arpeggios) |
| `C4:3` | played with finger 3 (1 = thumb … 5 = little finger) |
| `C3+E3+G3/4` | chord |
| `r`, `r/2` | rest |
| `\|` | bar line, checked against `beatsPerBar` |

Bar lengths and matching hand lengths are checked when the song loads. The test suite builds every song and plays each one through in wait mode with both hands, so a song that can't be finished fails the tests. Pattern-based pieces (arpeggios, scales, Hanon) are written with the helpers in `library/generate.ts`. Register a new song in `src/features/songs/catalog.ts`. Only add music that is in the public domain.

## Credits

See [CREDITS.md](CREDITS.md): Salamander Grand Piano samples (CC BY 3.0) and the Mutopia Project editions used for the complete pieces.

## Running with Docker

```sh
docker compose up -d --build   # http://localhost:8080
docker compose down
```

The image runs the tests and the production build, then serves the static files with nginx (with client-side routing and long-lived caching for build assets and samples).
