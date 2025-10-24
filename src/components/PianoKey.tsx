import { useRef } from "react";

interface PianoKeyProps {
  note: string;
  isBlack: boolean;
  isActive: boolean;
  keyboardKey?: string;
  onPress: () => void;
  onRelease: () => void;
}

export const PianoKey = ({ note, isBlack, isActive, keyboardKey, onPress, onRelease }: PianoKeyProps) => {
  const pressTimeoutRef = useRef<NodeJS.Timeout>();

  const handleMouseDown = () => {
    onPress();
  };

  const handleMouseUp = () => {
    onRelease();
  };

  const handleMouseLeave = () => {
    if (isActive) {
      onRelease();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    onPress();
    pressTimeoutRef.current = setTimeout(onRelease, 300);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    if (pressTimeoutRef.current) {
      clearTimeout(pressTimeoutRef.current);
    }
    onRelease();
  };

  if (isBlack) {
    return (
      <div
        className={`
          absolute w-6 h-40 rounded-b-sm cursor-pointer select-none
          transition-all duration-100 ease-out z-10
          ${isActive 
            ? 'bg-[hsl(var(--piano-black-key-pressed))] translate-y-1 shadow-inner' 
            : 'bg-[hsl(var(--piano-black-key))] shadow-lg'
          }
          border-b-2 border-[hsl(var(--piano-shadow))]
          hover:bg-[hsl(var(--piano-black-key-pressed))]
        `}
        style={{
          left: `${pianoKeys.findIndex(k => k.note === note.slice(0, -1) && k.octave === parseInt(note.slice(-1))) * 28 - 10}px`,
        }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {keyboardKey && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-bold text-white/40 uppercase">
            {keyboardKey}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`
        relative w-7 h-64 rounded-b-md cursor-pointer select-none
        transition-all duration-100 ease-out
        ${isActive 
          ? 'bg-[hsl(var(--piano-white-key-pressed))] translate-y-1 shadow-inner' 
          : 'bg-[hsl(var(--piano-white-key))] shadow-md'
        }
        border-r border-[hsl(var(--border))]
        hover:bg-[hsl(var(--piano-white-key-pressed))]
      `}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {keyboardKey && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-semibold text-muted-foreground uppercase">
          {keyboardKey}
        </div>
      )}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[7px] text-muted-foreground/50">
        {note}
      </div>
    </div>
  );
};

// Helper to calculate position - this is used in the component above
const pianoKeys = (() => {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const keys = [];
  
  keys.push({ note: "A", octave: 0 });
  keys.push({ note: "A#", octave: 0 });
  keys.push({ note: "B", octave: 0 });
  
  for (let octave = 1; octave <= 7; octave++) {
    for (let i = 0; i < notes.length; i++) {
      keys.push({ note: notes[i], octave });
    }
  }
  
  keys.push({ note: "C", octave: 8 });
  
  return keys;
})();
