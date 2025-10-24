import { useRef } from "react";

interface PianoKeyProps {
  note: string;
  isBlack: boolean;
  isActive: boolean;
  keyboardKey?: string;
  whiteKeyIndex: number;
  onPress: () => void;
  onRelease: () => void;
}

export const PianoKey = ({ note, isBlack, isActive, keyboardKey, whiteKeyIndex, onPress, onRelease }: PianoKeyProps) => {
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

  // Calculate black key offset based on note
  const getBlackKeyOffset = () => {
    const noteWithoutOctave = note.slice(0, -1);
    const offsets: { [key: string]: number } = {
      'C#': 20,
      'D#': 21,
      'F#': 20,
      'G#': 20.5,
      'A#': 21,
    };
    return offsets[noteWithoutOctave] || 20;
  };

  if (isBlack) {
    const offset = getBlackKeyOffset();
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
          left: `${whiteKeyIndex * 28 + offset}px`,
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
        absolute w-7 h-64 rounded-b-md cursor-pointer select-none
        transition-all duration-100 ease-out
        ${isActive 
          ? 'bg-[hsl(var(--piano-white-key-pressed))] translate-y-1 shadow-inner' 
          : 'bg-[hsl(var(--piano-white-key))] shadow-md'
        }
        border-r border-[hsl(var(--border))]
        hover:bg-[hsl(var(--piano-white-key-pressed))]
      `}
      style={{
        left: `${whiteKeyIndex * 28}px`,
      }}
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
