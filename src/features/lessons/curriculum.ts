import type { Lesson } from "./types";

/**
 * The course: short lessons that each teach one idea and end with playing.
 * Order matters: each lesson assumes the ones before it.
 */
export const LESSONS: Lesson[] = [
  // ─── Unit 1 ───────────────────────────────────────────────────────────────
  {
    id: "meet-the-keyboard",
    unit: "First steps",
    title: "Meet the keyboard",
    summary: "Find your way around using the black keys.",
    minutes: 3,
    steps: [
      {
        kind: "read",
        title: "The black keys are your map",
        body: [
          "A piano has 88 keys: 52 white and 36 black. It looks like a lot, but it's one small pattern repeated.",
          "Look at the black keys. They come in groups of two and groups of three, all the way up the keyboard.",
        ],
        highlight: ["C#4", "D#4", "F#4", "G#4", "A#4"],
      },
      { kind: "find", prompt: "Press any black key in a group of two.", targets: ["C#|D#"] },
      { kind: "find", prompt: "Now press a black key in a group of three.", targets: ["F#|G#|A#"] },
      {
        kind: "read",
        title: "Every C sits just left of two black keys",
        body: [
          "The white key just to the left of each group of two black keys is called C.",
          "The C nearest the middle of the piano is middle C. On your computer keyboard it's the {key:C4} key.",
        ],
        highlight: ["C3", "C4", "C5"],
      },
      {
        kind: "find",
        prompt: "Find three different Cs.",
        targets: ["C", "C", "C"],
        distinct: true,
        range: ["C2", "C6"],
      },
    ],
  },
  {
    id: "middle-c",
    unit: "First steps",
    title: "Middle C and finger numbers",
    summary: "Number your fingers and play your first five notes.",
    minutes: 4,
    steps: [
      {
        kind: "read",
        title: "Your fingers have numbers",
        body: [
          "In piano music, fingers are numbered on both hands: thumb is 1, index finger 2, middle 3, ring 4 and little finger 5.",
          "You'll see these numbers on the notes as they fall, so you always know which finger to use.",
        ],
      },
      { kind: "find", prompt: "Press middle C (C4).", targets: ["C4"] },
      {
        kind: "read",
        title: "The C position",
        body: [
          "Put your right thumb on middle C. Let each finger rest on the next white key: 2 on D, 3 on E, 4 on F, 5 on G.",
          "Keep your hand curved, as if holding a small ball.",
        ],
        highlight: ["C4", "D4", "E4", "F4", "G4"],
      },
      {
        kind: "play",
        prompt: "Walk up and down: one finger per note, 1 2 3 4 5 4 3 2 1.",
        right: "C4:1/1 D4:2 E4:3 F4:4 | G4:5 F4:4 E4:3 D4:2 | C4:1/4 |",
        bpm: 80,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "first-melody",
    unit: "First steps",
    title: "Your first melody",
    summary: "Skip between notes, then play a real tune.",
    minutes: 4,
    steps: [
      {
        kind: "read",
        title: "Notes can skip",
        body: [
          "Melodies don't only step to the next key; they jump too. Try C, E and G: thumb, middle finger, little finger.",
          "Those three notes together make a C major chord. You'll meet chords properly soon.",
        ],
        highlight: ["C4", "E4", "G4"],
      },
      {
        kind: "play",
        prompt: "Skip up and down with fingers 1, 3 and 5.",
        right: "C4:1/1 E4:3 G4:5 E4:3 | C4:1 E4:3 G4:5/2 | G4:5/1 E4:3 C4:1/2 |",
        bpm: 80,
        beatsPerBar: 4,
      },
      {
        kind: "play",
        prompt: "Now a real tune: Hot Cross Buns. Watch the quick notes in bar 3.",
        right: "E4:3/1 D4:2 C4:1/2 | E4:3/1 D4:2 C4:1/2 | C4:1/0.5 C4 C4 C4 D4:2 D4 D4 D4 | E4:3/1 D4:2 C4:1/2 |",
        bpm: 84,
        beatsPerBar: 4,
      },
    ],
  },

  // ─── Unit 2 ───────────────────────────────────────────────────────────────
  {
    id: "note-names",
    unit: "Reading the keys",
    title: "The musical alphabet",
    summary: "Name every white key from A to G.",
    minutes: 4,
    steps: [
      {
        kind: "read",
        title: "Seven letters, over and over",
        body: [
          "White keys are named with the letters A to G. After G, it starts again at A.",
          "Use the black keys to find them: C and D sit beside the group of two, with E just to the right. F, G, A and B sit beside the group of three.",
        ],
        highlight: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"],
      },
      { kind: "find", prompt: "Press a D, then an F, then an A. Any octave is fine.", targets: ["D", "F", "A"] },
      { kind: "find", prompt: "Now E, then B, then G.", targets: ["E", "B", "G"] },
      {
        kind: "play",
        prompt: "Play the alphabet up from A: A B C D E F G.",
        right: "A3:1/1 B3:2 C4:3 D4:4 | E4:1 F4:2 G4:3/2 |",
        bpm: 80,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "sharps-and-flats",
    unit: "Reading the keys",
    title: "Sharps and flats",
    summary: "Name the black keys.",
    minutes: 4,
    steps: [
      {
        kind: "read",
        title: "Black keys borrow their neighbours' names",
        body: [
          "A sharp (♯) means the key just above. A flat (♭) means the key just below.",
          "So the black key between C and D is C♯ and also D♭. Same key, two names.",
        ],
        highlight: ["C#4", "D#4"],
      },
      { kind: "find", prompt: "Press F♯.", targets: ["F#"] },
      { kind: "find", prompt: "Press B♭.", targets: ["Bb"] },
      { kind: "find", prompt: "Press C♯, then E♭, then G♯.", targets: ["C#", "Eb", "G#"] },
      {
        kind: "play",
        prompt: "Climb every key from C to G and back. This is a chromatic scale.",
        right:
          "C4:1/0.5 C#4:3 D4:1 D#4:3 E4:1 F4:2 F#4:3 G4:1 | G4:1/0.5 F#4:3 F4:2 E4:1 D#4:3 D4:1 C#4:3 C4:1 | C4:1/4 |",
        bpm: 72,
        beatsPerBar: 4,
      },
    ],
  },

  // ─── Unit 3 ───────────────────────────────────────────────────────────────
  {
    id: "c-major-scale",
    unit: "Scales and chords",
    title: "The C major scale",
    summary: "Eight notes and one clever thumb move.",
    minutes: 5,
    steps: [
      {
        kind: "read",
        title: "Thumb under",
        body: [
          "A scale walks from one note to the same letter an octave higher. C major uses only white keys: C D E F G A B C.",
          "Five fingers aren't enough for eight notes, so after finger 3 plays E, tuck your thumb under to play F. Then carry on with 2, 3, 4, 5.",
          "Coming down, cross finger 3 over the thumb after F.",
        ],
        highlight: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"],
      },
      {
        kind: "play",
        prompt: "Up and down the C major scale. Watch for the thumb under after E.",
        right: "C4:1/1 D4:2 E4:3 F4:1 | G4:2 A4:3 B4:4 C5:5 | C5:5 B4:4 A4:3 G4:2 | F4:1 E4:3 D4:2 C4:1 |",
        bpm: 76,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "first-chords",
    unit: "Scales and chords",
    title: "Your first chords",
    summary: "C, F and G: three chords that play hundreds of songs.",
    minutes: 5,
    steps: [
      {
        kind: "read",
        title: "Play, skip, play, skip, play",
        body: [
          "A chord is three or more notes played together. To build a major chord, start on a note and add every other white key: C, E, G.",
          "Use fingers 1, 3 and 5 and press them at exactly the same time.",
        ],
        highlight: ["C4", "E4", "G4"],
      },
      { kind: "chord", prompt: "Hold C, E and G together.", notes: ["C4", "E4", "G4"] },
      { kind: "chord", prompt: "Now F major: F, A and C.", notes: ["F4", "A4", "C5"] },
      { kind: "chord", prompt: "And G major: G, B and D.", notes: ["G4", "B4", "D5"] },
      {
        kind: "read",
        title: "Move as little as possible",
        body: [
          "Jumping your whole hand between chords is slow. Pianists keep shared notes still and move the others to the nearest key.",
          "From C (C E G), F becomes C F A, and G becomes B D G. Your hand barely moves.",
        ],
        highlight: ["C4", "F4", "A4"],
      },
      {
        kind: "play",
        prompt: "Play C, F, G and back to C, moving to the nearest notes.",
        right: "C4:1+E4:3+G4:5/4 | C4:1+F4:3+A4:5/4 | B3:1+D4:2+G4:5/4 | C4:1+E4:3+G4:5/4 |",
        bpm: 60,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "left-hand",
    unit: "Scales and chords",
    title: "Meet the left hand",
    summary: "Low notes, and why finger 5 now starts on C.",
    minutes: 4,
    steps: [
      {
        kind: "read",
        title: "A mirror image",
        body: [
          "The left hand plays the low notes. Its fingers are numbered from the thumb too, so on the left hand the little finger (5) is furthest left.",
          "Put your left little finger on the C below middle C (C3) and let the other fingers rest on D, E, F and G. Your thumb lands on G.",
        ],
        highlight: ["C3", "D3", "E3", "F3", "G3"],
      },
      { kind: "find", prompt: "With your left hand, press C3, then G3.", targets: ["C3", "G3"] },
      {
        kind: "play",
        prompt: "Left hand only: up from C to G and back.",
        right: "r/4 | r/4 | r/4 |",
        left: "C3:5/1 D3:4 E3:3 F3:2 | G3:1 F3:2 E3:3 D3:4 | C3:5/4 |",
        hands: ["L"],
        bpm: 76,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "hands-together",
    unit: "Scales and chords",
    title: "Hands together",
    summary: "A melody on top, long notes below.",
    minutes: 5,
    steps: [
      {
        kind: "read",
        title: "One busy hand, one calm hand",
        body: [
          "Start with the right hand playing a tune while the left hand holds one long note per bar.",
          "Play the left-hand note exactly together with the right-hand note above it, then let it ring while the right hand carries on.",
        ],
      },
      {
        kind: "play",
        prompt: "The first line of Ode to Joy, with both hands.",
        right: "E4:3/1 E4:3 F4:4 G4:5 | G4:5 F4:4 E4:3 D4:2 | C4:1 C4:1 D4:2 E4:3 | E4:3/1.5 D4:2/0.5 D4:2/2 |",
        left: "C3:5/4 | G3:1/4 | C3:5/4 | G3:1/4 |",
        hands: ["R", "L"],
        bpm: 80,
        beatsPerBar: 4,
      },
    ],
  },
  {
    id: "keeping-time",
    unit: "Scales and chords",
    title: "Keeping time",
    summary: "Play with a steady beat instead of waiting.",
    minutes: 5,
    steps: [
      {
        kind: "read",
        title: "Music keeps moving",
        body: [
          "Until now the music waited for you. Real music keeps a steady beat, so each note has to arrive on time.",
          "A quarter note lasts one beat, a half note two, a whole note four. Count “1, 2, 3, 4” along with the metronome clicks.",
        ],
      },
      {
        kind: "play",
        prompt: "Play along in time. The song won't wait, so play each note as it reaches the keys.",
        right: "C4:1/1 C4 C4 C4 | E4:3/2 E4:3/2 | G4:5/4 | E4:3/1 D4:2 C4:1/2 |",
        bpm: 66,
        beatsPerBar: 4,
        mode: "play",
      },
    ],
  },
];

export const getLesson = (id: string) => LESSONS.find((l) => l.id === id);

export const UNITS = [...new Set(LESSONS.map((l) => l.unit))];
