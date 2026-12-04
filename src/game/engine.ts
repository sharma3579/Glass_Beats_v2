import type { GameMode, HitJudgment, RunStats, TileEntity } from '../types/game';

export const LANE_COUNT = 4;
export const TILE_HEIGHT_PX = 212;

export function createInitialStats(bestScore: number, mode: GameMode): RunStats {
  const maxShields = mode === 'classic' ? 1 : 3;
  return {
    score: 0,
    bestScore,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    perfectHits: 0,
    misses: 0,
    shields: maxShields,
    maxShields,
    revivedUsed: false,
    isNewBest: false,
  };
}

export function getComboMultiplier(combo: number): number {
  if (combo >= 30) return 4;
  if (combo >= 15) return 3;
  if (combo >= 5) return 2;
  return 1;
}

export function evaluateHitJudgment(
  tileTopY: number,
  tileHeight: number,
  boardHeight: number
): HitJudgment {
  if (boardHeight <= 0) return 'good';
  const tileCenter = tileTopY + tileHeight * 0.5;
  const hitLineCenter = boardHeight * 0.78;
  const distance = Math.abs(tileCenter - hitLineCenter);

  if (distance <= Math.max(65, boardHeight * 0.12)) {
    return 'perfect';
  }
  if (tileCenter < hitLineCenter - boardHeight * 0.25) {
    return 'early';
  }
  return 'good';
}

export function calculateScoreIncrement(judgment: HitJudgment, nextCombo: number): number {
  const basePoints = judgment === 'perfect' ? 25 : judgment === 'good' ? 15 : 10;
  const multiplier = getComboMultiplier(nextCombo);
  return basePoints * multiplier;
}

export function applyHit(stats: RunStats, judgment: HitJudgment): { stats: RunStats; pointsAdded: number } {
  const nextCombo = stats.combo + 1;
  const pointsAdded = calculateScoreIncrement(judgment, nextCombo);
  const nextScore = stats.score + pointsAdded;
  const isNewBest = nextScore > stats.bestScore;
  const bestScore = Math.max(stats.bestScore, nextScore);

  return {
    pointsAdded,
    stats: {
      ...stats,
      score: nextScore,
      bestScore,
      combo: nextCombo,
      maxCombo: Math.max(stats.maxCombo, nextCombo),
      hits: stats.hits + 1,
      perfectHits: stats.perfectHits + (judgment === 'perfect' ? 1 : 0),
      isNewBest: stats.isNewBest || isNewBest,
    },
  };
}

export function applyMiss(stats: RunStats): { stats: RunStats; isGameOver: boolean } {
  const nextShields = Math.max(0, stats.shields - 1);
  return {
    isGameOver: nextShields === 0,
    stats: {
      ...stats,
      combo: 0,
      misses: stats.misses + 1,
      shields: nextShields,
    },
  };
}

export function applyRevive(stats: RunStats): RunStats {
  if (stats.revivedUsed) return stats;
  return {
    ...stats,
    shields: 1,
    combo: 0,
    revivedUsed: true,
  };
}

export function getSpeedForScore(score: number, baseSpeedPx: number, maxSpeedPx: number): number {
  const ramp = Math.min(1, score / 4500);
  // Smooth ease-out progression so early play is welcoming and later play feels thrilling
  const eased = 1 - Math.pow(1 - ramp, 1.4);
  return Math.round(baseSpeedPx + (maxSpeedPx - baseSpeedPx) * eased);
}

export function getSpawnDistancePx(score: number, tileHeight: number): number {
  // Distance between consecutive spawned tiles decreases slightly as score climbs
  const minGap = tileHeight * 0.92;
  const maxGap = tileHeight * 1.42;
  const t = Math.min(1, score / 4000);
  return Math.round(maxGap - (maxGap - minGap) * t);
}

export function chooseNextLane(lastLane: number | null, rngValue: number): number {
  const clamped = Math.max(0, Math.min(0.999999, rngValue));
  if (lastLane === null || lastLane < 0 || lastLane >= LANE_COUNT) {
    return Math.floor(clamped * LANE_COUNT);
  }
  // Prefer switching lanes 85% of the time for engaging left-right hand movement
  if (clamped < 0.85) {
    const offset = 1 + Math.floor((clamped / 0.85) * (LANE_COUNT - 1));
    return (lastLane + offset) % LANE_COUNT;
  }
  return lastLane;
}

export function findHittableTileInLane(
  tiles: TileEntity[],
  lane: number,
  boardHeight: number
): TileEntity | null {
  const candidates = tiles
    .filter((t) => !t.hit && !t.missed && t.lane === lane && t.y + t.height > 20 && t.y < boardHeight)
    .sort((a, b) => b.y - a.y);
  return candidates[0] ?? null;
}

export function stepTiles(
  tiles: TileEntity[],
  dtSeconds: number,
  speedPxPerSec: number,
  boardHeight: number
): { nextTiles: TileEntity[]; newlyMissed: TileEntity[] } {
  const clampedDt = Math.max(0, Math.min(dtSeconds, 0.05));
  const dy = speedPxPerSec * clampedDt;
  const newlyMissed: TileEntity[] = [];
  const nextTiles: TileEntity[] = [];

  for (const tile of tiles) {
    if (tile.hit) {
      continue;
    }
    const nextY = tile.y + dy;
    if (!tile.missed && nextY > boardHeight - 6) {
      const missedTile: TileEntity = { ...tile, y: nextY, missed: true };
      newlyMissed.push(missedTile);
      continue;
    }
    if (nextY < boardHeight + tile.height + 60) {
      nextTiles.push({ ...tile, y: nextY });
    }
  }

  return { nextTiles, newlyMissed };
}

export function calculateAccuracyPercent(hits: number, misses: number): number {
  const total = hits + misses;
  if (total === 0) return 100;
  return Math.round((hits / total) * 100);
}
