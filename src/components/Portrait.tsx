import { portraitFor } from "@/features/songs/portraits";
import type { Genre } from "@/music/song";
import { cn } from "@/lib/utils";

/**
 * A composer's engraved portrait, or for pieces without one (traditional,
 * original, studies), an engraved initial in an oval cartouche.
 */
export const Portrait = ({
  composer,
  genre,
  title,
  shape = "oval",
  className,
}: {
  composer: string;
  genre?: Genre;
  /** Used for the drop-cap initial when there's no portrait. */
  title?: string;
  shape?: "oval" | "plate";
  className?: string;
}) => {
  const portrait = portraitFor(composer);
  const frame = shape === "oval" ? "rounded-[50%]" : "rounded-sm";
  if (portrait) {
    return (
      <span className={cn("engraving block ring-1 ring-foreground/25 ring-offset-2 ring-offset-background", frame, className)}>
        <img src={portrait.src} alt={`Portrait of ${composer} (${portrait.credit})`} loading="lazy" decoding="async" />
      </span>
    );
  }
  // Drop-cap initial of the title ("The Entertainer" → E).
  const initial = (title ?? composer).replace(/^(The|A|An)\s+/i, "").match(/[A-Za-zÀ-ž]/)?.[0]?.toUpperCase() ?? "♪";
  if (genre === "rock") {
    // Rock pieces: a heavy square badge, like a record label sticker.
    return (
      <span aria-hidden="true" className={cn("flex items-center justify-center rounded-sm bg-foreground font-sans text-2xl font-black text-background", className)}>
        {initial}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex items-center justify-center bg-secondary font-display text-2xl italic leading-none text-foreground/75 ring-1 ring-foreground/25 ring-offset-2 ring-offset-background",
        frame,
        className,
      )}
    >
      <span className="absolute inset-[5px] rounded-[inherit] border border-foreground/20" />
      <span>{initial}</span>
    </span>
  );
};
