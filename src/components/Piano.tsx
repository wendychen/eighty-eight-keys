import { useEffect, useRef, useState, useCallback } from "react";
import { PianoKey } from "./PianoKey";

// Generate 88 piano keys from A0 to C8
const generatePianoKeys = () => {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const keys = [];
  
  // MIDI note 21 is A0 (27.5 Hz), MIDI note 69 is A4 (440 Hz)
  let midiNote = 21;
  
  // Start from A0 (3 keys before C1)
  keys.push({ note: "A", octave: 0, frequency: 440 * Math.pow(2, (midiNote++ - 69) / 12), isBlack: false });
  keys.push({ note: "A#", octave: 0, frequency: 440 * Math.pow(2, (midiNote++ - 69) / 12), isBlack: true });
  keys.push({ note: "B", octave: 0, frequency: 440 * Math.pow(2, (midiNote++ - 69) / 12), isBlack: false });
  
  // Generate C1 to B7
  for (let octave = 1; octave <= 7; octave++) {
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      const isBlack = note.includes("#");
      const frequency = 440 * Math.pow(2, (midiNote++ - 69) / 12);
      keys.push({ note, octave, frequency, isBlack });
    }
  }
  
  // Add final C8 (MIDI note 108)
  keys.push({ note: "C", octave: 8, frequency: 440 * Math.pow(2, (midiNote - 69) / 12), isBlack: false });
  
  return keys;
};

// Keyboard mapping - mimics piano layout on computer keyboard
const keyboardMap: { [key: string]: number } = {
  // White keys - home row (C4 to C5)
  'a': 39,  // C4
  's': 41,  // D4
  'd': 43,  // E4
  'f': 44,  // F4
  'g': 46,  // G4
  'h': 48,  // A4
  'j': 50,  // B4
  'k': 52,  // C5
  'l': 54,  // D5
  ';': 56,  // E5
  "'": 58,  // F5
  // Black keys - row above (positioned like piano)
  'w': 40,  // C#4
  'e': 42,  // D#4
  't': 45,  // F#4
  'y': 47,  // G#4
  'u': 49,  // A#4
  'o': 53,  // C#5
  'p': 55,  // D#5
  '[': 57,  // F#5
  // Lower octave - bottom row
  'z': 27,  // A2
  'x': 29,  // B2
  'c': 31,  // C3
  'v': 32,  // C#3
  'b': 34,  // D3
  'n': 36,  // E3
  'm': 38,  // F3
};

export const Piano = () => {
  const [activeKeys, setActiveKeys] = useState<Set<number>>(new Set());
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<Map<number, OscillatorNode>>(new Map());
  const pianoKeys = generatePianoKeys();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Calculate white key positions
  const getWhiteKeyIndex = (keyIndex: number) => {
    let whiteKeyCount = 0;
    for (let i = 0; i <= keyIndex; i++) {
      if (!pianoKeys[i].isBlack) {
        if (i === keyIndex) return whiteKeyCount;
        whiteKeyCount++;
      }
    }
    return whiteKeyCount;
  };

  useEffect(() => {
    // Initialize AudioContext
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Scroll to middle C (key index 39)
    if (scrollContainerRef.current) {
      const middlePosition = scrollContainerRef.current.scrollWidth / 3;
      scrollContainerRef.current.scrollLeft = middlePosition;
    }

    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const playNote = useCallback((keyIndex: number) => {
    if (!audioContextRef.current || oscillatorsRef.current.has(keyIndex)) return;
    
    const key = pianoKeys[keyIndex];
    const audioContext = audioContextRef.current;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = key.frequency;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1.5);
    
    oscillatorsRef.current.set(keyIndex, oscillator);
    setActiveKeys(prev => new Set(prev).add(keyIndex));
    
    oscillator.onended = () => {
      oscillatorsRef.current.delete(keyIndex);
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(keyIndex);
        return newSet;
      });
    };
  }, [pianoKeys]);

  const stopNote = useCallback((keyIndex: number) => {
    const oscillator = oscillatorsRef.current.get(keyIndex);
    if (oscillator) {
      oscillator.stop();
      oscillatorsRef.current.delete(keyIndex);
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(keyIndex);
        return newSet;
      });
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const keyIndex = keyboardMap[e.key.toLowerCase()];
      if (keyIndex !== undefined) {
        playNote(keyIndex);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keyIndex = keyboardMap[e.key.toLowerCase()];
      if (keyIndex !== undefined) {
        stopNote(keyIndex);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playNote, stopNote]);

  return (
    <div className="flex flex-col items-center gap-6 p-4 sm:p-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Virtual Piano
        </h1>
        <p className="text-muted-foreground">
          88 keys • Use your keyboard to play • A-P keys for notes
        </p>
      </div>

      <div 
        ref={scrollContainerRef}
        className="w-full overflow-x-auto bg-gradient-to-b from-[hsl(var(--piano-body))] to-[hsl(25,40%,20%)] p-6 rounded-lg shadow-2xl"
        style={{ 
          scrollbarWidth: 'thin',
          scrollbarColor: 'hsl(var(--primary)) hsl(var(--piano-body))'
        }}
      >
        <div className="relative h-64" style={{ width: `${52 * 28}px` }}>
          {pianoKeys.map((key, index) => {
            const keyboardKey = Object.entries(keyboardMap).find(([_, idx]) => idx === index)?.[0];
            const whiteKeyIndex = getWhiteKeyIndex(index);
            return (
              <PianoKey
                key={index}
                note={`${key.note}${key.octave}`}
                isBlack={key.isBlack}
                isActive={activeKeys.has(index)}
                keyboardKey={keyboardKey}
                whiteKeyIndex={whiteKeyIndex}
                onPress={() => playNote(index)}
                onRelease={() => stopNote(index)}
              />
            );
          })}
        </div>
      </div>

      <div className="text-center text-sm text-muted-foreground max-w-2xl">
        <p className="mb-2">🎹 <strong>Keyboard Shortcuts:</strong></p>
        <p className="font-mono">Black keys: W E - T Y U - O P [</p>
        <p className="font-mono">White keys: A S D F G H J K L ; '</p>
        <p className="mt-1 text-xs">Keyboard layout matches piano key positions</p>
      </div>
    </div>
  );
};
