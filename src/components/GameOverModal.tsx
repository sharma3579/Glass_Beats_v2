import { useState } from 'react';
import { Check, Globe, Home, Palette, RotateCcw, Send, Sparkles } from 'lucide-react';
import { calculateAccuracyPercent } from '../game/engine';
import type { RunStats, ThemeId } from '../types/game';

interface GameOverModalProps {
  stats: RunStats;
  themeId: ThemeId;
  initialPlayerName: string;
  reviveLoading?: boolean;
  reviveMessage?: string | null;
  onPlayAgain: () => void;
  onRevive: () => void;
  onGoHome: () => void;
  onOpenThemes: () => void;
  onOpenLeaderboard: () => void;
  onPlayerNameChange: (name: string) => void;
}

export function GameOverModal({
  stats,
  themeId,
  initialPlayerName,
  reviveLoading = false,
  reviveMessage = null,
  onPlayAgain,
  onRevive,
  onGoHome,
  onOpenThemes,
  onOpenLeaderboard,
  onPlayerNameChange,
}: GameOverModalProps) {
  const accuracy = calculateAccuracyPercent(stats.hits, stats.misses);
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRank, setSubmittedRank] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (!trimmed) {
      setSubmitError('Enter a player name to submit.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    onPlayerNameChange(trimmed);

    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: trimmed,
          score: stats.score,
          themeId,
          maxCombo: stats.maxCombo,
          accuracy,
        }),
      });
      const data = (await res.json()) as { rank?: number; error?: string };
      if (!res.ok) {
        setSubmitError(data.error ?? 'Failed to post score.');
      } else {
        setSubmittedRank(data.rank ?? 1);
      }
    } catch {
      setSubmitError('Network error submitting score.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className="glass-surface flex max-h-[92dvh] w-full max-w-sm flex-col items-center gap-4 overflow-y-auto rounded-3xl p-6 text-center">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-semibold tracking-wider text-sky-200 uppercase">
            {stats.isNewBest ? 'New High Score' : 'Run Complete'}
          </span>
          <h2
            id="gameover-title"
            className="text-xl font-semibold text-white/85"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Score
          </h2>
          <div
            className="text-5xl font-extrabold tracking-tight text-white tabular-nums"
            style={{
              fontFamily: 'var(--font-display)',
              textShadow: '0 0 24px rgba(125, 211, 252, 0.55)',
            }}
          >
            {stats.score.toLocaleString()}
          </div>
          <div className="mt-1 text-sm font-medium text-white/80 tabular-nums">
            Best {stats.bestScore.toLocaleString()}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid w-full grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm">
          <div>
            <div className="text-xs text-white/70">Max Combo</div>
            <div className="font-bold text-white tabular-nums">{stats.maxCombo}x</div>
          </div>
          <div>
            <div className="text-xs text-white/70">Accuracy</div>
            <div className="font-bold text-white tabular-nums">{accuracy}%</div>
          </div>
        </div>

        {/* Submit to Worldwide Leaderboard */}
        {stats.score > 0 && (
          <form onSubmit={handleSubmitScore} className="flex w-full flex-col gap-2">
            {submittedRank !== null ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/15 px-3 py-2.5 text-xs font-semibold text-emerald-100">
                <Check className="h-4 w-4 shrink-0" />
                <span>Posted to Global Leaderboard · Rank #{submittedRank}</span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <label htmlFor="player-name-input" className="sr-only">
                    Player Name
                  </label>
                  <input
                    id="player-name-input"
                    type="text"
                    maxLength={24}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Your name for world rank"
                    className="h-11 min-w-0 flex-1 rounded-xl border border-white/25 bg-white/10 px-3 text-sm text-white placeholder:text-white/50 focus:border-sky-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="glass-surface flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Saving' : 'Post'}
                  </button>
                </div>
                {submitError && <p className="text-xs text-rose-200">{submitError}</p>}
              </>
            )}
          </form>
        )}

        {/* Primary Actions */}
        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="glass-pill-btn flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-sky-500/35 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>

          <button
            type="button"
            onClick={onRevive}
            disabled={stats.revivedUsed || reviveLoading}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition-all ${
              stats.revivedUsed || reviveLoading
                ? 'cursor-not-allowed border-white/10 bg-white/5 text-white/45'
                : 'glass-surface border-white/30 text-white hover:bg-white/20 active:scale-[0.98]'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
            {stats.revivedUsed
              ? 'Revive used'
              : reviveLoading
                ? 'Loading ad...'
                : 'Watch ad to revive'}
          </button>

          {reviveMessage && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100"
            >
              {reviveMessage}
            </p>
          )}
        </div>

        {/* Secondary Navigation */}
        <div className="grid w-full grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="glass-surface flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/20"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            World
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="glass-surface flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/20"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </button>
          <button
            type="button"
            onClick={onOpenThemes}
            className="glass-surface flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/20"
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Themes
          </button>
        </div>
      </div>
    </div>
  );
}
