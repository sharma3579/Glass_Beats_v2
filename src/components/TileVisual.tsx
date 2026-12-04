import { useState } from 'react';
import { THEMES } from '../game/themes';
import type { ThemeId } from '../types/game';

interface TileVisualProps {
  themeId: ThemeId;
  className?: string;
  isHit?: boolean;
  isMissed?: boolean;
}

export function TileVisual({ themeId, className = '', isHit = false, isMissed = false }: TileVisualProps) {
  const theme = THEMES[themeId];
  const [imgFailed, setImgFailed] = useState(false);

  const stateClass = isHit
    ? 'animate-tile-hit'
    : isMissed
      ? 'animate-tile-bounce ring-2 ring-rose-400/90 shadow-[0_0_28px_rgba(244,63,94,0.75)]'
      : '';

  if (theme.tileImage && !imgFailed) {
    return (
      <div
        className={`relative flex h-full w-full select-none items-center justify-center overflow-hidden rounded-2xl ${stateClass} ${className}`}
      >
        <img
          src={theme.tileImage}
          alt={`${theme.name} beat tile`}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-[1.16] object-fill pointer-events-none drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)]"
        />
        {isMissed && (
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-rose-500/45 mix-blend-screen" />
        )}
      </div>
    );
  }

  // Aura 5th theme (uniform large prismatic glass tile) and CSS fallback
  return (
    <div
      className={`relative h-full w-full select-none overflow-hidden rounded-2xl border border-white/40 ${stateClass} ${className}`}
      style={{
        background: `linear-gradient(155deg, ${theme.accentHex}cc 0%, ${theme.secondaryHex}99 55%, rgba(15, 23, 42, 0.78) 100%)`,
        boxShadow: `0 0 22px ${theme.accentHex}66, inset 0 2px 2px rgba(255,255,255,0.55), inset 0 -6px 14px rgba(0,0,0,0.35)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background: 'linear-gradient(118deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 45%, transparent 46%)',
        }}
      />
      <div className="pointer-events-none absolute inset-[6px] rounded-xl border border-white/30" />
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 text-white/80"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
      </svg>
      {isMissed && (
        <div className="pointer-events-none absolute inset-0 bg-rose-500/50" />
      )}
    </div>
  );
}
