import { useCallback, useEffect, useRef, useState } from 'react';
import { Home, Palette, Pause, Play, RotateCcw, Shield, Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../game/audio';
import {
  applyHit,
  applyMiss,
  chooseNextLane,
  evaluateHitJudgment,
  findHittableTileInLane,
  getComboMultiplier,
  getSpawnDistancePx,
  getSpeedForScore,
  LANE_COUNT,
  stepTiles,
  TILE_HEIGHT_PX,
} from '../game/engine';
import { THEMES } from '../game/themes';
import { TRACKS } from '../game/tracks';
import type { BoardEffect, GameState, RunStats, ThemeId, TileEntity } from '../types/game';
import { TileVisual } from './TileVisual';

interface GameBoardProps {
  themeId: ThemeId;
  gameState: GameState;
  stats: RunStats;
  runKey: number;
  reviveTrigger: number;
  muted: boolean;
  onStatsChange: (nextStats: RunStats) => void;
  onGameOver: (finalStats: RunStats) => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  onGoHome: () => void;
  onOpenThemes: () => void;
  onToggleMute: () => void;
}

const KEY_TO_LANE: Record<string, number> = {
  d: 0,
  '1': 0,
  f: 1,
  '2': 1,
  j: 2,
  '3': 2,
  k: 3,
  '4': 3,
};

const SPARKLE_ANGLES = [0, 60, 120, 180, 240, 300];

export function GameBoard({
  themeId,
  gameState,
  stats,
  runKey,
  reviveTrigger,
  muted,
  onStatsChange,
  onGameOver,
  onPauseToggle,
  onRestart,
  onGoHome,
  onOpenThemes,
  onToggleMute,
}: GameBoardProps) {
  const theme = THEMES[themeId];
  const track = TRACKS[themeId];

  const boardRef = useRef<HTMLDivElement | null>(null);
  const boardHeightRef = useRef<number>(760);
  const tileDomRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const tilesRef = useRef<TileEntity[]>([]);
  const statsRef = useRef<RunStats>(stats);
  const lastLaneRef = useRef<number | null>(null);
  const noteIdxRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const [renderTiles, setRenderTiles] = useState<TileEntity[]>([]);
  const [dyingTileIds, setDyingTileIds] = useState<Record<number, boolean>>({});
  const [effects, setEffects] = useState<BoardEffect[]>([]);
  const [laneFlash, setLaneFlash] = useState<Record<number, 'hit' | 'miss' | null>>({});
  const [scoreBumpKey, setScoreBumpKey] = useState(0);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const spawnEffect = useCallback((effect: Omit<BoardEffect, 'id' | 'createdAt'>) => {
    const id = nextIdRef.current++;
    const full: BoardEffect = { ...effect, id, createdAt: performance.now() };
    setEffects((prev) => [...prev.slice(-10), full]);
    window.setTimeout(() => {
      setEffects((prev) => prev.filter((item) => item.id !== id));
    }, 520);
  }, []);

  const flashLane = useCallback((lane: number, type: 'hit' | 'miss') => {
    setLaneFlash((prev) => ({ ...prev, [lane]: type }));
    window.setTimeout(() => {
      setLaneFlash((prev) => ({ ...prev, [lane]: null }));
    }, 240);
  }, []);

  const spawnNextTile = useCallback(
    (startY: number) => {
      const lane = chooseNextLane(lastLaneRef.current, Math.random());
      lastLaneRef.current = lane;
      const notes = track.notes;
      const noteHz = notes[noteIdxRef.current % notes.length];
      noteIdxRef.current += 1;

      const tile: TileEntity = {
        id: nextIdRef.current++,
        lane,
        y: startY,
        height: TILE_HEIGHT_PX,
        hit: false,
        missed: false,
        noteHz,
      };
      tilesRef.current = [...tilesRef.current, tile];
      setRenderTiles(tilesRef.current);
    },
    [track.notes]
  );

  useEffect(() => {
    tilesRef.current = [];
    lastLaneRef.current = null;
    noteIdxRef.current = 0;
    setDyingTileIds({});
    setEffects([]);
    setLaneFlash({});
    setRenderTiles([]);
    spawnNextTile(24);
  }, [runKey, spawnNextTile]);

  useEffect(() => {
    if (reviveTrigger === 0) return;
    tilesRef.current = [];
    setDyingTileIds({});
    setRenderTiles([]);
    spawnNextTile(-TILE_HEIGHT_PX - 60);
  }, [reviveTrigger, spawnNextTile]);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const updateSize = () => {
      boardHeightRef.current = el.clientHeight || 760;
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMiss = useCallback(
    (lane: number, yPos: number) => {
      if (gameState !== 'playing') return;
      audioEngine.playMiss();
      flashLane(lane, 'miss');
      spawnEffect({ type: 'miss', lane, y: yPos });
      spawnEffect({ type: 'bounce', lane, y: Math.min(yPos, boardHeightRef.current - TILE_HEIGHT_PX - 24) });

      const { stats: nextStats, isGameOver } = applyMiss(statsRef.current);
      statsRef.current = nextStats;
      onStatsChange(nextStats);

      if (isGameOver) {
        audioEngine.playGameOver();
        window.setTimeout(() => {
          onGameOver(nextStats);
        }, 420);
      }
    },
    [flashLane, gameState, onGameOver, onStatsChange, spawnEffect]
  );

  const handleHitTile = useCallback(
    (tileId: number) => {
      if (gameState !== 'playing') return;
      const target = tilesRef.current.find((t) => t.id === tileId && !t.hit && !t.missed);
      if (!target) return;

      const judgment = evaluateHitJudgment(target.y, target.height, boardHeightRef.current);
      const { stats: nextStats } = applyHit(statsRef.current, judgment);
      statsRef.current = nextStats;
      onStatsChange(nextStats);
      setScoreBumpKey((k) => k + 1);

      audioEngine.playTileNote(target.noteHz, themeId, judgment === 'perfect');
      if (nextStats.combo > 0 && nextStats.combo % 10 === 0) {
        audioEngine.playComboMilestone();
      }

      flashLane(target.lane, 'hit');
      spawnEffect({
        type: 'sparkle',
        lane: target.lane,
        y: Math.max(80, target.y + target.height * 0.5),
        combo: nextStats.combo,
      });

      tilesRef.current = tilesRef.current.map((t) => (t.id === tileId ? { ...t, hit: true } : t));
      setDyingTileIds((prev) => ({ ...prev, [tileId]: true }));
      window.setTimeout(() => {
        tilesRef.current = tilesRef.current.filter((t) => t.id !== tileId);
        setRenderTiles(tilesRef.current);
        setDyingTileIds((prev) => {
          const copy = { ...prev };
          delete copy[tileId];
          return copy;
        });
      }, 210);
    },
    [flashLane, gameState, onStatsChange, spawnEffect, themeId]
  );

  const handleLaneInput = useCallback(
    (lane: number) => {
      if (gameState !== 'playing') return;
      const candidate = findHittableTileInLane(tilesRef.current, lane, boardHeightRef.current);
      if (candidate) {
        handleHitTile(candidate.id);
      } else {
        handleMiss(lane, boardHeightRef.current * 0.78);
      }
    },
    [gameState, handleHitTile, handleMiss]
  );

  // Silent keyboard lane support without visual key labels on screen
  useEffect(() => {
    if (gameState !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const lane = KEY_TO_LANE[e.key.toLowerCase()];
      if (lane !== undefined) {
        e.preventDefault();
        handleLaneInput(lane);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleLaneInput]);

  useEffect(() => {
    if (gameState !== 'playing') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const boardHeight = boardHeightRef.current;
      const speed = getSpeedForScore(statsRef.current.score, track.baseSpeedPx, track.maxSpeedPx);

      const activeNonHit = tilesRef.current.filter((t) => !t.hit);
      const hitTiles = tilesRef.current.filter((t) => t.hit);
      const { nextTiles, newlyMissed } = stepTiles(activeNonHit, rawDt, speed, boardHeight);

      tilesRef.current = [...nextTiles, ...hitTiles];

      for (const tile of nextTiles) {
        const el = tileDomRefs.current.get(tile.id);
        if (el) {
          el.style.transform = `translate3d(0, ${tile.y}px, 0)`;
        }
      }

      if (newlyMissed.length > 0) {
        setRenderTiles(tilesRef.current);
        for (const missed of newlyMissed) {
          handleMiss(missed.lane, boardHeight - 64);
        }
      }

      const spawnGap = getSpawnDistancePx(statsRef.current.score, TILE_HEIGHT_PX);
      let topMostY = Infinity;
      for (const t of nextTiles) {
        if (t.y < topMostY) topMostY = t.y;
      }
      if (nextTiles.length === 0 || topMostY >= spawnGap - TILE_HEIGHT_PX) {
        const startY = nextTiles.length === 0 ? -TILE_HEIGHT_PX : topMostY - spawnGap;
        spawnNextTile(startY);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [gameState, handleMiss, spawnNextTile, track.baseSpeedPx, track.maxSpeedPx]);

  const multiplier = getComboMultiplier(stats.combo);

  return (
    <div className="relative z-10 flex h-dvh w-full flex-col items-center justify-center">
      <div
        className="relative flex h-full w-full max-w-[480px] flex-col overflow-hidden border-x border-white/15 shadow-[0_0_80px_rgba(0,0,0,0.55)]"
        style={{ background: theme.laneBg }}
      >
        {/* Top Glass HUD */}
        <header
          className="relative z-30 flex items-center justify-between gap-2 border-b border-white/15 px-3 py-2.5 sm:px-4"
          style={{
            background: theme.hudSurface,
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Home screen"
              title="Home"
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              <Home className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenThemes}
              aria-label="Theme selector"
              title="Themes"
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              <Palette className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col items-center leading-none">
            <div
              key={scoreBumpKey}
              data-testid="score-value"
              aria-label={`Score ${stats.score}`}
              className="animate-score-bump text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl"
              style={{
                fontFamily: 'var(--font-display)',
                textShadow: `0 0 22px ${theme.accentHex}99`,
              }}
            >
              {stats.score.toLocaleString()}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-white/80 tabular-nums">
              {stats.combo >= 2 ? (
                <span style={{ color: theme.secondaryHex }}>
                  {stats.combo} Combo · {multiplier}x
                </span>
              ) : (
                <span className="text-white/65">{theme.name}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="mr-1 flex items-center gap-1"
              aria-label={`${stats.shields} of ${stats.maxShields} shields remaining`}
            >
              {Array.from({ length: stats.maxShields }).map((_, idx) => {
                const intact = idx < stats.shields;
                return (
                  <Shield
                    key={idx}
                    className={`h-4 w-4 transition-all ${
                      intact
                        ? 'fill-sky-300/80 text-white drop-shadow-[0_0_6px_rgba(125,211,252,0.8)]'
                        : 'text-white/25'
                    }`}
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-xl text-white transition-transform hover:scale-105 active:scale-95"
            >
              {muted ? <VolumeX className="h-4 w-4 text-white/65" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onPauseToggle}
              aria-label={gameState === 'paused' ? 'Resume game' : 'Pause game'}
              className="glass-surface flex h-11 w-11 items-center justify-center rounded-xl text-white transition-transform hover:scale-105 active:scale-95"
            >
              {gameState === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* 4 Vertical Scrolling Lanes (no bottom key indicators) */}
        <div
          ref={boardRef}
          data-testid="game-lanes"
          className="relative grid flex-1 grid-cols-4 overflow-hidden"
        >
          <div
            className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 h-20 border-y"
            style={{
              borderColor: theme.hitZoneBorder,
              boxShadow: theme.hitZoneGlow,
              background: `linear-gradient(180deg, transparent 0%, ${theme.accentHex}18 50%, transparent 100%)`,
            }}
          />

          {Array.from({ length: LANE_COUNT }).map((_, laneIdx) => {
            const flash = laneFlash[laneIdx];
            return (
              <div
                key={laneIdx}
                onPointerDown={() => handleLaneInput(laneIdx)}
                role="button"
                tabIndex={-1}
                aria-label={`Lane ${laneIdx + 1}`}
                className="relative h-full cursor-pointer border-r last:border-r-0"
                style={{ borderColor: theme.laneDivider }}
              >
                {flash === 'hit' && (
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity"
                    style={{
                      background: `linear-gradient(180deg, transparent 35%, ${theme.accentHex}38 82%, transparent 100%)`,
                    }}
                  />
                )}
                {flash === 'miss' && (
                  <div
                    className="animate-miss-flash pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(244,63,94,0.12) 0%, rgba(244,63,94,0.45) 75%, rgba(244,63,94,0.2) 100%)',
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Falling Uniform Large Tiles */}
          <div className="pointer-events-none absolute inset-0 z-20">
            {renderTiles.map((tile) => {
              const isDying = Boolean(dyingTileIds[tile.id]);
              return (
                <div
                  key={tile.id}
                  ref={(node) => {
                    if (node) {
                      tileDomRefs.current.set(tile.id, node);
                      node.style.transform = `translate3d(0, ${tile.y}px, 0)`;
                    } else {
                      tileDomRefs.current.delete(tile.id);
                    }
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handleHitTile(tile.id);
                  }}
                  data-testid={`tile-${tile.id}`}
                  className="pointer-events-auto absolute top-0 cursor-pointer px-1.5"
                  style={{
                    left: `${tile.lane * 25}%`,
                    width: '25%',
                    height: `${tile.height}px`,
                    willChange: 'transform',
                  }}
                >
                  <TileVisual themeId={themeId} isHit={isDying} />
                </div>
              );
            })}
          </div>

          {/* Pure Combo Sparkles, Bounce Tiles, and Miss Flashes (zero timing judgment text) */}
          <div className="pointer-events-none absolute inset-0 z-30">
            {effects.map((fx) => {
              const leftPercent = fx.lane * 25 + 12.5;
              if (fx.type === 'sparkle') {
                return (
                  <div
                    key={fx.id}
                    className="absolute"
                    style={{ left: `${leftPercent}%`, top: `${fx.y}px` }}
                  >
                    <div
                      className="animate-combo-sparkle h-24 w-24 rounded-full"
                      style={{
                        background: `radial-gradient(circle, #ffffff 0%, ${theme.sparkleColors[0]}cc 38%, transparent 72%)`,
                      }}
                    />
                    {SPARKLE_ANGLES.map((deg, idx) => (
                      <div
                        key={deg}
                        className="animate-sparkle-ray absolute left-0 top-0 h-3 w-3 rounded-full"
                        style={
                          {
                            '--ray-angle': `${deg}deg`,
                            backgroundColor: theme.sparkleColors[idx % 3],
                            boxShadow: `0 0 12px ${theme.sparkleColors[idx % 3]}`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                );
              }

              if (fx.type === 'bounce') {
                return (
                  <div
                    key={fx.id}
                    className="absolute px-1.5"
                    style={{
                      left: `${fx.lane * 25}%`,
                      width: '25%',
                      top: `${fx.y}px`,
                      height: `${TILE_HEIGHT_PX}px`,
                    }}
                  >
                    <TileVisual themeId={themeId} isMissed />
                  </div>
                );
              }

              return (
                <div
                  key={fx.id}
                  className="animate-miss-flash absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/45 shadow-[0_0_28px_rgba(244,63,94,0.85)]"
                  style={{ left: `${leftPercent}%`, top: `${fx.y}px` }}
                />
              );
            })}
          </div>
        </div>

        {/* Pause Modal Overlay */}
        {gameState === 'paused' && (
          <div
            className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-title"
          >
            <div className="glass-surface flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl p-6 text-center">
              <h2
                id="pause-title"
                className="text-2xl font-bold text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Paused
              </h2>
              <div className="flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="glass-pill-btn flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-white"
                >
                  <Play className="h-4 w-4" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="glass-surface flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart
                </button>
                <button
                  type="button"
                  onClick={onOpenThemes}
                  className="glass-surface flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white hover:bg-white/20"
                >
                  <Palette className="h-4 w-4" />
                  Themes
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="glass-surface flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white hover:bg-white/20"
                >
                  <Home className="h-4 w-4" />
                  Home
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
