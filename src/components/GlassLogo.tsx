export function GlassLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative inline-flex items-center select-none ${compact ? 'gap-2' : 'gap-3'}`}>
      <div className="flex flex-col items-center leading-[0.9]">
        <span
          className={`font-extrabold tracking-tight text-white ${
            compact ? 'text-2xl' : 'text-5xl sm:text-6xl'
          }`}
          style={{
            fontFamily: 'var(--font-display)',
            background: 'linear-gradient(180deg, #ffffff 10%, #bae6fd 58%, #60a5fa 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter:
              'drop-shadow(0 2px 0 rgba(15, 23, 42, 0.75)) drop-shadow(0 0 22px rgba(96, 165, 250, 0.6))',
          }}
        >
          Glass
        </span>
        <span
          className={`font-extrabold tracking-tight text-white ${
            compact ? 'text-2xl' : 'text-5xl sm:text-6xl'
          }`}
          style={{
            fontFamily: 'var(--font-display)',
            background: 'linear-gradient(180deg, #e0f2fe 8%, #7dd3fc 52%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter:
              'drop-shadow(0 2px 0 rgba(15, 23, 42, 0.75)) drop-shadow(0 0 22px rgba(56, 189, 248, 0.55))',
          }}
        >
          Beats
        </span>
      </div>

      {/* Signature glowing eighth-note pair icon matching reference logo */}
      <svg
        viewBox="0 0 48 48"
        className={`${compact ? 'h-7 w-7 -mt-3' : 'h-11 w-11 -mt-7 sm:h-12 sm:w-12'}`}
        style={{
          filter: 'drop-shadow(0 2px 0 rgba(15, 23, 42, 0.7)) drop-shadow(0 0 14px rgba(56, 189, 248, 0.75))',
        }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="noteGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <path
          d="M19 33V11l20-4v22"
          fill="none"
          stroke="url(#noteGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M19 16l20-4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <ellipse cx="14.5" cy="34.5" rx="6.5" ry="5" transform="rotate(-15 14.5 34.5)" fill="url(#noteGrad)" />
        <ellipse cx="34.5" cy="30.5" rx="6.5" ry="5" transform="rotate(-15 34.5 30.5)" fill="url(#noteGrad)" />
      </svg>
    </div>
  );
}
