import type { CSSProperties } from 'react';
import { THEMES } from '../game/themes';
import type { ThemeId } from '../types/game';

interface AmbientBackdropProps {
  themeId: ThemeId;
  isHome?: boolean;
}

const PETALS = [
  { left: '8%', delay: '0s', duration: '9s', startX: '0px', endX: '34px', spin: '190deg', size: 16 },
  { left: '22%', delay: '-3.2s', duration: '11s', startX: '0px', endX: '-28px', spin: '-140deg', size: 14 },
  { left: '38%', delay: '-1.8s', duration: '8.5s', startX: '0px', endX: '24px', spin: '220deg', size: 18 },
  { left: '54%', delay: '-5.4s', duration: '10.5s', startX: '0px', endX: '-36px', spin: '160deg', size: 15 },
  { left: '71%', delay: '-2.1s', duration: '9.5s', startX: '0px', endX: '26px', spin: '-200deg', size: 17 },
  { left: '86%', delay: '-6.5s', duration: '11.5s', startX: '0px', endX: '-20px', spin: '150deg', size: 13 },
];

const FIREFLIES = [
  { left: '14%', top: '28%', delay: '0s', duration: '4.4s', dx: '18px', dy: '-22px' },
  { left: '28%', top: '62%', delay: '-1.5s', duration: '5.2s', dx: '-22px', dy: '-18px' },
  { left: '47%', top: '38%', delay: '-2.4s', duration: '4.8s', dx: '16px', dy: '20px' },
  { left: '68%', top: '70%', delay: '-0.8s', duration: '5.5s', dx: '-18px', dy: '-24px' },
  { left: '82%', top: '32%', delay: '-3.1s', duration: '4.2s', dx: '20px', dy: '16px' },
  { left: '90%', top: '55%', delay: '-1.9s', duration: '5.0s', dx: '-14px', dy: '-18px' },
];

const PAWS = [
  { left: '18%', top: '66%', rotate: '-18deg', opacity: 0.2 },
  { left: '72%', top: '48%', rotate: '20deg', opacity: 0.22 },
  { left: '26%', top: '28%', rotate: '14deg', opacity: 0.15 },
  { left: '78%', top: '74%', rotate: '-12deg', opacity: 0.18 },
];

export function AmbientBackdrop({ themeId, isHome = false }: AmbientBackdropProps) {
  const theme = THEMES[themeId];

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-colors duration-500"
      style={{ background: theme.backdropGradient }}
      aria-hidden="true"
    >
      {/* Keep home screen background completely free of static/decorative tile shapes and lane boxes */}
      {!isHome && (
        <div className="mx-auto grid h-full max-w-[520px] grid-cols-4 opacity-25">
          <div className="border-r border-white/10" />
          <div className="border-r border-white/10" />
          <div className="border-r border-white/10" />
          <div />
        </div>
      )}

      {/* Theme-specific clean atmospheric lighting */}
      {themeId === 'neon' && (
        <div
          className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, #38bdf8 0%, #8b5cf6 60%, transparent 100%)' }}
        />
      )}

      {themeId === 'jungle' && (
        <>
          <svg
            className="absolute left-0 top-0 h-48 w-44 opacity-60"
            viewBox="0 0 180 180"
            fill="none"
          >
            <path
              d="M-10,15 C40,35 70,15 110,45 C130,60 140,85 155,105"
              stroke="#4d7c0f"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse cx="45" cy="36" rx="14" ry="7" transform="rotate(24 45 36)" fill="#65a30d" />
            <ellipse cx="86" cy="34" rx="16" ry="8" transform="rotate(-18 86 34)" fill="#84cc16" />
            <ellipse cx="122" cy="64" rx="14" ry="7" transform="rotate(35 122 64)" fill="#4d7c0f" />
            <ellipse cx="145" cy="96" rx="12" ry="6" transform="rotate(50 145 96)" fill="#65a30d" />
          </svg>
          <svg
            className="absolute right-0 top-0 h-48 w-44 -scale-x-100 opacity-55"
            viewBox="0 0 180 180"
            fill="none"
          >
            <path
              d="M-10,20 C35,45 75,20 120,55 C140,70 150,95 162,120"
              stroke="#3f6212"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse cx="52" cy="40" rx="14" ry="7" transform="rotate(20 52 40)" fill="#65a30d" />
            <ellipse cx="98" cy="42" rx="15" ry="7" transform="rotate(-15 98 42)" fill="#84cc16" />
            <ellipse cx="136" cy="80" rx="13" ry="6" transform="rotate(42 136 80)" fill="#4d7c0f" />
          </svg>
          {FIREFLIES.map((f, idx) => (
            <div
              key={idx}
              className="absolute h-2.5 w-2.5 rounded-full bg-lime-300 shadow-[0_0_14px_4px_rgba(190,242,100,0.85)]"
              style={
                {
                  left: f.left,
                  top: f.top,
                  '--drift-x': f.dx,
                  '--drift-y': f.dy,
                  animation: `floatFirefly ${f.duration} ease-in-out ${f.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}

      {themeId === 'flowers' && (
        <>
          <div
            className="absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl opacity-30"
            style={{ background: 'radial-gradient(circle, #f472b6 0%, #a855f7 60%, transparent 100%)' }}
          />
          {PETALS.map((petal, idx) => (
            <div
              key={idx}
              className="absolute top-0 rounded-[70%_30%_60%_40%/60%_40%_60%_40%] bg-gradient-to-br from-pink-200 to-fuchsia-400 shadow-[0_0_12px_rgba(244,114,182,0.55)]"
              style={
                {
                  left: petal.left,
                  width: `${petal.size}px`,
                  height: `${Math.round(petal.size * 0.65)}px`,
                  '--start-x': petal.startX,
                  '--end-x': petal.endX,
                  '--spin': petal.spin,
                  '--max-opacity': '0.78',
                  animation: `driftDown ${petal.duration} linear ${petal.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}

      {themeId === 'animals' && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-1/2 opacity-40"
            style={{
              background:
                'conic-gradient(from 165deg at 50% -10%, rgba(255,255,255,0.55) 0deg, transparent 22deg, rgba(255,255,255,0.35) 40deg, transparent 65deg)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.06) 24%, rgba(28,18,6,0.08) 70%, rgba(28,18,6,0.48) 100%)',
            }}
          />
          {!isHome &&
            PAWS.map((paw, idx) => (
              <svg
                key={idx}
                className="absolute h-14 w-14 text-amber-950"
                style={{
                  left: paw.left,
                  top: paw.top,
                  opacity: paw.opacity,
                  transform: `rotate(${paw.rotate})`,
                }}
                viewBox="0 0 64 64"
                fill="currentColor"
              >
                <ellipse cx="32" cy="40" rx="13" ry="10" />
                <circle cx="17" cy="24" r="5" />
                <circle cx="27" cy="17" r="5" />
                <circle cx="38" cy="17" r="5" />
                <circle cx="48" cy="24" r="5" />
              </svg>
            ))}
        </>
      )}

      {themeId === 'aura' && (
        <>
          <div
            className="absolute -left-1/4 top-0 h-1/2 w-[150%] blur-3xl"
            style={{
              background:
                'linear-gradient(105deg, transparent 10%, rgba(45, 212, 191, 0.32) 38%, rgba(56, 189, 248, 0.34) 62%, transparent 90%)',
              animation: 'auroraWave 9s ease-in-out infinite',
            }}
          />
          {FIREFLIES.map((f, idx) => (
            <div
              key={idx}
              className="absolute h-2 w-2 rounded-full bg-teal-200 shadow-[0_0_12px_3px_rgba(94,234,212,0.85)]"
              style={
                {
                  left: f.left,
                  top: f.top,
                  '--drift-x': f.dx,
                  '--drift-y': f.dy,
                  animation: `floatFirefly ${f.duration} ease-in-out ${f.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}
    </div>
  );
}
