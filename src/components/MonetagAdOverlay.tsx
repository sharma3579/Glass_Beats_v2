import { useEffect, useState } from 'react';
import { CheckCircle2, Play, Sparkles, X } from 'lucide-react';
import type { MonetagAdType } from '../game/monetag';

interface MonetagAdOverlayProps {
  open: boolean;
  adType: MonetagAdType;
  onComplete: (rewarded: boolean) => void;
}

export function MonetagAdOverlay({ open, adType, onComplete }: MonetagAdOverlayProps) {
  const durationSec = adType === 'rewarded' ? 3 : 2;
  const [secondsLeft, setSecondsLeft] = useState(durationSec);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(durationSec);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, durationSec]);

  if (!open) return null;

  const ready = secondsLeft === 0;
  const isRewarded = adType === 'rewarded';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="monetag-ad-title"
    >
      <div className="glass-surface relative flex w-full max-w-sm flex-col items-center gap-5 rounded-3xl p-6 text-center">
        <div className="flex w-full items-center justify-between text-xs font-medium text-white/65">
          <span>{isRewarded ? 'Rewarded Sponsor Break' : 'Sponsored Intermission'}</span>
          {ready ? (
            <button
              type="button"
              onClick={() => onComplete(isRewarded)}
              aria-label="Close ad overlay"
              className="glass-surface flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="tabular-nums">{secondsLeft}s</span>
          )}
        </div>

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/10 shadow-[0_0_24px_rgba(56,189,248,0.3)]">
          {ready ? (
            <CheckCircle2 className="h-8 w-8 text-emerald-300" />
          ) : isRewarded ? (
            <Sparkles className="h-8 w-8 text-amber-300" />
          ) : (
            <Play className="h-8 w-8 text-sky-300" />
          )}
        </div>

        <div className="space-y-1.5">
          <h2
            id="monetag-ad-title"
            className="text-xl font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isRewarded ? 'Unlock +1 Shield Revive' : 'Run Ended'}
          </h2>
          <p className="text-sm text-white/75">
            {isRewarded
              ? ready
                ? 'Reward ready! Resume your run with your score intact.'
                : `Reward unlocks in ${secondsLeft}s...`
              : ready
                ? 'Continue to your run summary and global rankings.'
                : `Preparing results in ${secondsLeft}s...`}
          </p>
        </div>

        {/* Smooth progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-300 transition-all duration-1000 ease-linear"
            style={{ width: `${((durationSec - secondsLeft) / durationSec) * 100}%` }}
          />
        </div>

        <div className="flex w-full gap-2.5">
          {isRewarded && !ready && (
            <button
              type="button"
              onClick={() => onComplete(false)}
              className="glass-surface h-11 flex-1 rounded-xl text-sm font-medium text-white/75 hover:bg-white/15"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            disabled={!ready}
            onClick={() => onComplete(isRewarded)}
            className={`h-11 flex-1 rounded-xl text-sm font-bold transition-all ${
              ready
                ? 'glass-pill-btn text-white'
                : 'cursor-not-allowed border border-white/15 bg-white/5 text-white/40'
            }`}
          >
            {ready
              ? isRewarded
                ? 'Claim Revive'
                : 'Continue'
              : `Please wait (${secondsLeft}s)`}
          </button>
        </div>
      </div>
    </div>
  );
}
