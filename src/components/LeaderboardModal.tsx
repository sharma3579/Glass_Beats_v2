import { useCallback, useEffect, useState } from 'react';
import { Globe, RefreshCw, Trophy, X } from 'lucide-react';
import { THEME_ORDER, THEMES } from '../game/themes';
import type { LeaderboardEntry } from '../lib/leaderboardStore';
import type { ThemeId } from '../types/game';

interface LeaderboardModalProps {
  open: boolean;
  initialFilter?: 'all' | ThemeId;
  onClose: () => void;
}

export function LeaderboardModal({
  open,
  initialFilter = 'all',
  onClose,
}: LeaderboardModalProps) {
  const [filter, setFilter] = useState<'all' | ThemeId>(initialFilter);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchScores = useCallback(async (themeFilter: 'all' | ThemeId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/leaderboard?theme=${encodeURIComponent(themeFilter)}&limit=25`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as { entries: LeaderboardEntry[] };
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setError('Unable to load global scores right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setFilter(initialFilter);
    void fetchScores(initialFilter);
  }, [open, initialFilter, fetchScores]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-modal-title"
    >
      <div className="glass-surface relative flex max-h-[88dvh] w-full max-w-xl flex-col gap-4 overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="glass-surface flex h-10 w-10 items-center justify-center rounded-xl text-sky-300">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="leaderboard-modal-title"
                className="text-xl font-bold text-white sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Global Leaderboard
              </h2>
              <p className="text-xs text-white/70">Worldwide top scores across all themes</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchScores(filter)}
              aria-label="Refresh global leaderboard"
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close global leaderboard"
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Theme Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.05] p-1.5">
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              void fetchScores('all');
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filter === 'all' ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white'
            }`}
          >
            All Themes
          </button>
          {THEME_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFilter(id);
                void fetchScores(id);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === id ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white'
              }`}
            >
              {THEMES[id].name}
            </button>
          ))}
        </div>

        {/* Rankings List */}
        <div className="flex-1 overflow-y-auto pr-1">
          {loading && entries.length === 0 ? (
            <div className="py-12 text-center text-sm text-white/70">Loading worldwide rankings...</div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-rose-200">{error}</p>
              <button
                type="button"
                onClick={() => void fetchScores(filter)}
                className="glass-surface rounded-xl px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                Try Again
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center text-sm text-white/70">
              No scores posted for this theme yet. Be the first!
            </div>
          ) : (
            <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-white/[0.04]">
              {entries.map((entry, idx) => {
                const rank = idx + 1;
                const theme = THEMES[entry.themeId] ?? THEMES.neon;
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                          rank === 1
                            ? 'bg-amber-400/25 text-amber-200 border border-amber-300/40'
                            : rank === 2
                              ? 'bg-slate-200/20 text-slate-100 border border-slate-200/35'
                              : rank === 3
                                ? 'bg-orange-400/20 text-orange-200 border border-orange-300/35'
                                : 'bg-white/5 text-white/65'
                        }`}
                      >
                        {rank}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{entry.playerName}</div>
                        <div className="text-xs text-white/65 tabular-nums">
                          {theme.name} · {entry.maxCombo}x combo · {entry.accuracy}%
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 font-bold text-white tabular-nums">
                      <Trophy className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                      <span>{entry.score.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
