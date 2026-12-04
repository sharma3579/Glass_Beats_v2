import { BarChart3, Globe, Palette, Trophy, Volume2, VolumeX } from 'lucide-react';
import { THEMES } from '../game/themes';
import { TRACKS } from '../game/tracks';
import type { GameMode, ThemeId } from '../types/game';
import { GlassLogo } from './GlassLogo';

interface HomeScreenProps {
  themeId: ThemeId;
  bestScore: number;
  mode: GameMode;
  muted: boolean;
  onStart: () => void;
  onOpenThemes: () => void;
  onOpenLeaderboard: () => void;
  onOpenStats: () => void;
  onToggleMute: () => void;
}

export function HomeScreen({
  themeId,
  bestScore,
  mode,
  muted,
  onStart,
  onOpenThemes,
  onOpenLeaderboard,
  onOpenStats,
  onToggleMute,
}: HomeScreenProps) {
  const theme = THEMES[themeId];
  const track = TRACKS[themeId];

  return (
    <div className="relative z-10 flex h-dvh w-full flex-col items-center justify-between px-4 py-5 sm:px-8 sm:py-7">
      {/* Top Bar */}
      <div className="flex w-full max-w-5xl items-start justify-between gap-4">
        <div className="flex flex-col items-start gap-2.5">
          <button
            type="button"
            onClick={onOpenThemes}
            aria-label="Open theme selector"
            title="Theme"
            className="glass-surface flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <Palette className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            aria-label="Open global leaderboard"
            title="Global"
            className="glass-surface flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <Globe className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Open statistics and mode"
            title="Statistics"
            className="glass-surface flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <BarChart3 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute Sound' : 'Sound'}
            className="glass-surface flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            {muted ? <VolumeX className="h-5 w-5 text-white/70" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Top-right Best Score Glass Display */}
        <div
          className="glass-surface flex h-12 shrink-0 items-center gap-2.5 rounded-full px-5 text-white"
          aria-label={`Best score ${bestScore}`}
        >
          <Trophy className="h-4 w-4 text-sky-300" aria-hidden="true" />
          <span className="text-sm font-medium text-white/75">Best</span>
          <span
            className="text-xl font-bold tracking-tight tabular-nums text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {bestScore.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Center Stage: Glass Beats Title + Play CTA */}
      <main className="flex flex-col items-center justify-center gap-10 px-4 text-center">
        <GlassLogo />

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="glass-pill-btn min-h-[58px] min-w-[210px] rounded-full px-12 py-3.5 text-2xl font-bold tracking-wide text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Play
          </button>

          <button
            type="button"
            onClick={onOpenThemes}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <span>Theme: {theme.name}</span>
            <span aria-hidden="true">·</span>
            <span>{track.title}</span>
            <span aria-hidden="true">·</span>
            <span>{mode === 'classic' ? 'Sudden Death' : '3 Shields'}</span>
          </button>
        </div>
      </main>

      {/* Bottom Safe Margin Hint (clean, free of key indicators) */}
      <footer className="pb-1 text-center text-xs font-medium text-white/70">
        Tap falling tiles to stay on the beat
      </footer>
    </div>
  );
}
