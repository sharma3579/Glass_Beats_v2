import { Check, X } from 'lucide-react';
import { THEME_ORDER, THEMES } from '../game/themes';
import { TRACKS } from '../game/tracks';
import type { ThemeId } from '../types/game';
import { TileVisual } from './TileVisual';

interface ThemeModalProps {
  open: boolean;
  selectedTheme: ThemeId;
  themeBestScores: Record<ThemeId, number>;
  onSelectTheme: (themeId: ThemeId) => void;
  onClose: () => void;
}

export function ThemeModal({
  open,
  selectedTheme,
  themeBestScores,
  onSelectTheme,
  onClose,
}: ThemeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
    >
      <div className="glass-surface relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 pb-4">
          <div>
            <h2
              id="theme-modal-title"
              className="text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Select Theme
            </h2>
            <p className="text-sm text-white/75">
              Choose a visual stage and matching melody track
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme selector"
            className="glass-surface flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-5">
          {THEME_ORDER.map((id) => {
            const theme = THEMES[id];
            const track = TRACKS[id];
            const isSelected = selectedTheme === id;
            const best = themeBestScores[id] ?? 0;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTheme(id)}
                aria-pressed={isSelected}
                className={`group relative flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all lg:flex-col lg:items-stretch ${
                  isSelected
                    ? 'border-white/75 bg-white/20 shadow-[0_0_24px_rgba(255,255,255,0.22)]'
                    : 'border-white/15 bg-white/[0.06] hover:border-white/35 hover:bg-white/12'
                }`}
              >
                {/* Live Uniform Large Tile Preview */}
                <div
                  className="relative flex h-28 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1.5 lg:h-44 lg:w-full"
                  style={{ background: theme.backdropGradient }}
                >
                  <div className="h-full w-11 lg:w-20">
                    <TileVisual themeId={id} />
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="truncate text-base font-bold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {theme.name}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-200">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Active
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-white/75">{theme.subtitle}</p>
                  <div className="pt-1 text-xs font-medium text-white/70 tabular-nums">
                    {track.title} · Best {best.toLocaleString()}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
