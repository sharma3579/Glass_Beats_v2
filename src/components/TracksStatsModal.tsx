import { Shield, Trophy, X, Zap } from 'lucide-react';
import { THEME_ORDER, THEMES } from '../game/themes';
import type { GameMode, PersistedProgress } from '../types/game';

interface TracksStatsModalProps {
  open: boolean;
  progress: PersistedProgress;
  onSelectMode: (mode: GameMode) => void;
  onClose: () => void;
}

export function TracksStatsModal({
  open,
  progress,
  onSelectMode,
  onClose,
}: TracksStatsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
    >
      <div className="glass-surface relative flex max-h-[90dvh] w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-3xl p-6">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="stats-modal-title"
            className="text-2xl font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Scores & Mode
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scores and mode"
            className="glass-surface flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-wide text-white/70">Gameplay Mode</span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSelectMode('arcade')}
              aria-pressed={progress.selectedMode === 'arcade'}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all ${
                progress.selectedMode === 'arcade'
                  ? 'border-sky-300/80 bg-sky-400/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <Shield className="h-4 w-4 text-sky-300" />
                Arcade (3 Shields)
              </span>
              <span className="text-xs text-white/75">Survive up to 3 missed beats</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('classic')}
              aria-pressed={progress.selectedMode === 'classic'}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all ${
                progress.selectedMode === 'classic'
                  ? 'border-amber-300/80 bg-amber-400/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <Zap className="h-4 w-4 text-amber-300" />
                Classic (1 Miss)
              </span>
              <span className="text-xs text-white/75">One missed tile ends the run</span>
            </button>
          </div>
        </div>

        {/* Career Summary */}
        <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-white/15 bg-white/[0.06] p-4 text-center">
          <div>
            <div className="text-xs text-white/70">All-Time Best</div>
            <div className="mt-1 text-xl font-bold text-white tabular-nums">
              {progress.bestScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-white/70">Best Combo</div>
            <div className="mt-1 text-xl font-bold text-white tabular-nums">
              {progress.highestCombo}x
            </div>
          </div>
          <div>
            <div className="text-xs text-white/70">Notes Hit</div>
            <div className="mt-1 text-xl font-bold text-white tabular-nums">
              {progress.totalHits.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Best Scores by Theme */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-wide text-white/70">Best Score by Theme</span>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-white/[0.04]">
            {THEME_ORDER.map((id) => (
              <div key={id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: THEMES[id].accentHex }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-white">{THEMES[id].name}</span>
                </div>
                <span className="flex items-center gap-1.5 font-semibold text-white/90 tabular-nums">
                  <Trophy className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  {(progress.themeBestScores[id] ?? 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
