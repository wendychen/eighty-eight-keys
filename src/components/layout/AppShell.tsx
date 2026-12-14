import { NavLink, Outlet } from "react-router-dom";
import { Cable, GraduationCap, Home, LineChart, Loader2, Monitor, Moon, Music, Piano, Sun, Volume2 } from "lucide-react";
import { usePianoLoadState } from "@/audio/usePianoLoadState";
import { useMidiStatus } from "@/input/useMidiInput";
import { useSettings, type ThemePreference } from "@/stores/settings";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex h-14 items-center gap-2 border-b-2 px-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-2.5",
    isActive ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
  );

const NAV = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/lessons", label: "Lessons", icon: GraduationCap, end: false },
  { to: "/songs", label: "Songs", icon: Music, end: false },
  { to: "/play", label: "Free play", icon: Piano, end: false },
  { to: "/progress", label: "Progress", icon: LineChart, end: false },
];

export const AppShell = () => (
  <div className="flex min-h-screen flex-col">
    <a
      href="#main"
      className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
    >
      Skip to content
    </a>
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 sm:gap-3">
        <NavLink
          to="/"
          className="mr-1 flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mr-4"
          aria-label="Eighty-Eight Keys home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Piano className="h-4 w-4" />
          </span>
          <span className="hidden font-display text-xl tracking-tight xl:inline">Eighty-Eight Keys</span>
        </NavLink>
        <nav className="flex items-center">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass} aria-label={label}>
              <Icon className="h-4 w-4 lg:hidden" />
              <span className="hidden lg:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <SoundStatus />
          <ThemeButton />
          <MidiButton />
          <VolumeControl />
        </div>
      </div>
      <div className="rule-double mx-auto max-w-6xl" />
    </header>
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <Outlet />
    </main>
    <footer className="mx-auto mt-12 w-full max-w-6xl px-4 pb-8">
      <div className="rule-double" />
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Scores from the{" "}
        <a className="underline underline-offset-2 hover:text-foreground" href="https://www.mutopiaproject.org" target="_blank" rel="noreferrer">
          Mutopia Project
        </a>
        . Portraits are public-domain works via{" "}
        <a className="underline underline-offset-2 hover:text-foreground" href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">
          Wikimedia Commons
        </a>
        . Piano: Salamander Grand by Alexander Holm (CC BY 3.0). <NavLink className="underline underline-offset-2 hover:text-foreground" to="/credits">All credits</NavLink>
      </p>
    </footer>
  </div>
);

const SoundStatus = () => {
  const state = usePianoLoadState();
  if (state === "loading")
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span className="hidden sm:inline">Loading piano…</span>
      </span>
    );
  if (state === "failed")
    return <span className="text-xs text-muted-foreground">Using basic sound</span>;
  return null;
};

const THEME_NEXT: Record<ThemePreference, ThemePreference> = { light: "dark", dark: "system", system: "light" };
const THEME_ICON = { light: Sun, dark: Moon, system: Monitor };
const THEME_LABEL = { light: "Light theme", dark: "Dark theme", system: "Match system theme" };

const ThemeButton = () => {
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  const Icon = THEME_ICON[theme];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => setTheme(THEME_NEXT[theme])}
          aria-label={`${THEME_LABEL[theme]} (click to change)`}
          className="flex h-8 w-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon className="h-4 w-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{THEME_LABEL[theme]}</TooltipContent>
    </Tooltip>
  );
};

const MIDI_LABEL = {
  unsupported: "This browser doesn't support MIDI keyboards (try Chrome or Edge)",
  off: "Connect a MIDI keyboard",
  connecting: "Connecting…",
  connected: "MIDI keyboard connected",
  "no-devices": "MIDI on, but no keyboard found. Plug one in",
  denied: "MIDI access was blocked. Allow it in your browser's site settings",
} as const;

const MidiButton = () => {
  const { status, devices } = useMidiStatus();
  const enabled = useSettings((s) => s.midiEnabled);
  const setEnabled = useSettings((s) => s.setMidiEnabled);
  const label = status === "connected" ? `${MIDI_LABEL.connected}: ${devices.join(", ")}` : MIDI_LABEL[status];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          disabled={status === "unsupported"}
          onClick={() => setEnabled(!enabled)}
          aria-pressed={enabled}
          aria-label={label}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
            status === "connected" ? "border-success/50 text-success" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Cable className="h-3.5 w-3.5" />
          <span className="hidden md:inline">MIDI</span>
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};

const VolumeControl = () => {
  const volume = useSettings((s) => s.volume);
  const setVolume = useSettings((s) => s.setVolume);
  return (
    <div className="hidden items-center gap-2 sm:flex">
      <Volume2 className="h-4 w-4 text-muted-foreground" />
      <Slider
        aria-label="Volume"
        className="w-24"
        min={0}
        max={1}
        step={0.05}
        value={[volume]}
        onValueChange={([v]) => setVolume(v)}
      />
    </div>
  );
};
