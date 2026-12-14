# Eighty-Eight Keys

Learn piano in the browser by playing real songs. Take short lessons or pick a song, watch the notes fall toward the keys, and play along on your computer keyboard, a touchscreen or a MIDI keyboard.

## Features

- **Lessons**: a 10-lesson course in three units, from finding middle C to chords, the left hand, hands together and playing in time. Each lesson mixes short explanations, "find the key" and "hold the chord" exercises, and short pieces.
- **Song library**: 18 pieces from first-day beginner to hard, with fingering: Bach, Beethoven, Brahms, Grieg, Pachelbel, Satie, Hanon, traditional songs and original études.
- **Practice modes**
  - *Wait for me*: the song pauses until you play the right note.
  - *Play along*: the song keeps time and scores your accuracy and timing.
  - *Listen*: hear the whole piece first.
- **Practice tools**: speed control (25–150%), right hand / left hand / both (the other hand is played for you), metronome, and looping four-bar sections.
- **Results and progress**: accuracy, wrong keys, timing and a 1–3 star rating per song; a practice streak, a 16-week practice calendar and "continue where you left off". Everything is saved in the browser.
- **Free play**: full 88-key piano with chord names, sustain pedal and octave shifting.
- **Real piano sound**: Salamander Grand Piano samples, with a synth fallback if they fail to load.
- **Light and dark themes**: a fresh "meadow" green theme, light by default, with a dark mode and a "match system" option.
- **MIDI keyboards**: Web MIDI support (Chrome, Edge, Opera), including velocity and the sustain pedal.

## Computer keyboard

```
 W E   T Y U   O P        black keys
A S D F G H J K L ; '     white keys from C (C4 by default)
Z X C V B N M             white keys, one octave lower

-  =     shift octave      Space   sustain pedal      Enter   start / pause a song
```

Keys are matched by physical position, so the layout works on QWERTY, AZERTY, Dvorak and others.

## Development

Requires Node.js 20+.

```sh
npm install
npm run dev        # http://localhost:8080
npm test           # unit tests (Vitest)
npm run lint
npm run build      # type-check + production build
```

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

Piano samples: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). See `public/samples/piano/CREDITS.txt`.

## Running with Docker

```sh
docker compose up -d --build   # http://localhost:8080
docker compose down
```

The image runs the tests and the production build, then serves the static files with nginx (with client-side routing and long-lived caching for build assets and samples).
