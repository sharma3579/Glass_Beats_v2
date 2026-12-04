import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyHit,
  applyMiss,
  applyRevive,
  calculateAccuracyPercent,
  calculateScoreIncrement,
  chooseNextLane,
  createInitialStats,
  evaluateHitJudgment,
  findHittableTileInLane,
  getComboMultiplier,
  getSpeedForScore,
  stepTiles,
  TILE_HEIGHT_PX,
} from './engine';
import type { TileEntity } from '../types/game';

test('createInitialStats configures shields properly for arcade and classic modes', () => {
  const arcade = createInitialStats(1200, 'arcade');
  assert.equal(arcade.shields, 3);
  assert.equal(arcade.maxShields, 3);
  assert.equal(arcade.bestScore, 1200);

  const classic = createInitialStats(500, 'classic');
  assert.equal(classic.shields, 1);
  assert.equal(classic.maxShields, 1);
});

test('combo multiplier scales at thresholds 5, 15, and 30', () => {
  assert.equal(getComboMultiplier(0), 1);
  assert.equal(getComboMultiplier(4), 1);
  assert.equal(getComboMultiplier(5), 2);
  assert.equal(getComboMultiplier(15), 3);
  assert.equal(getComboMultiplier(30), 4);
});

test('applyHit increments score, combo, maxCombo, and new best flag', () => {
  let stats = createInitialStats(30, 'arcade');
  const first = applyHit(stats, 'perfect');
  assert.equal(first.pointsAdded, 25);
  assert.equal(first.stats.score, 25);
  assert.equal(first.stats.isNewBest, false);

  const second = applyHit(first.stats, 'good');
  assert.equal(second.pointsAdded, 15);
  assert.equal(second.stats.score, 40);
  assert.equal(second.stats.bestScore, 40);
  assert.equal(second.stats.isNewBest, true);
  assert.equal(second.stats.combo, 2);
  assert.equal(second.stats.perfectHits, 1);
});

test('applyMiss resets combo, reduces shields, and triggers game over when shields reach 0', () => {
  let stats = createInitialStats(100, 'arcade');
  stats = applyHit(stats, 'perfect').stats;
  stats = applyHit(stats, 'perfect').stats;
  assert.equal(stats.combo, 2);

  const miss1 = applyMiss(stats);
  assert.equal(miss1.isGameOver, false);
  assert.equal(miss1.stats.combo, 0);
  assert.equal(miss1.stats.shields, 2);
  assert.equal(miss1.stats.maxCombo, 2);

  const miss2 = applyMiss(miss1.stats);
  assert.equal(miss2.isGameOver, false);
  assert.equal(miss2.stats.shields, 1);

  const miss3 = applyMiss(miss2.stats);
  assert.equal(miss3.isGameOver, true);
  assert.equal(miss3.stats.shields, 0);
});

test('applyRevive restores 1 shield once per run and preserves score', () => {
  let stats = createInitialStats(100, 'arcade');
  stats = applyHit(stats, 'perfect').stats;
  stats = applyMiss(applyMiss(applyMiss(stats).stats).stats).stats;
  assert.equal(stats.shields, 0);

  const revived = applyRevive(stats);
  assert.equal(revived.shields, 1);
  assert.equal(revived.score, 25);
  assert.equal(revived.revivedUsed, true);

  // Subsequent revive attempt does nothing
  const exhausted = applyMiss(revived).stats;
  const secondRevive = applyRevive(exhausted);
  assert.equal(secondRevive.shields, 0);
});

test('evaluateHitJudgment distinguishes perfect, good, and early taps', () => {
  const boardHeight = 800;
  // Hit line center is 800 * 0.78 = 624; tile center = y + 82
  assert.equal(evaluateHitJudgment(542, TILE_HEIGHT_PX, boardHeight), 'perfect');
  assert.equal(evaluateHitJudgment(380, TILE_HEIGHT_PX, boardHeight), 'good');
  assert.equal(evaluateHitJudgment(100, TILE_HEIGHT_PX, boardHeight), 'early');
});

test('stepTiles advances tiles using clamped dt and reports tiles crossing bottom threshold', () => {
  const tiles: TileEntity[] = [
    { id: 1, lane: 0, y: 100, height: TILE_HEIGHT_PX, hit: false, missed: false, noteHz: 440 },
    { id: 2, lane: 2, y: 790, height: TILE_HEIGHT_PX, hit: false, missed: false, noteHz: 523 },
  ];

  // Large raw dt (0.5s) should be clamped to 0.05s -> dy = 400 * 0.05 = 20px
  const result = stepTiles(tiles, 0.5, 400, 800);
  assert.equal(result.nextTiles.length, 1);
  assert.equal(result.nextTiles[0].id, 1);
  assert.equal(result.nextTiles[0].y, 120);
  assert.equal(result.newlyMissed.length, 1);
  assert.equal(result.newlyMissed[0].id, 2);
});

test('findHittableTileInLane selects lowest unhit tile in the requested lane', () => {
  const tiles: TileEntity[] = [
    { id: 1, lane: 1, y: 120, height: TILE_HEIGHT_PX, hit: false, missed: false, noteHz: 440 },
    { id: 2, lane: 1, y: 450, height: TILE_HEIGHT_PX, hit: false, missed: false, noteHz: 523 },
    { id: 3, lane: 2, y: 500, height: TILE_HEIGHT_PX, hit: false, missed: false, noteHz: 659 },
  ];
  const hitTarget = findHittableTileInLane(tiles, 1, 800);
  assert.equal(hitTarget?.id, 2);
  assert.equal(findHittableTileInLane(tiles, 0, 800), null);
});

test('chooseNextLane stays within [0, 3] and respects distribution', () => {
  for (let i = 0; i < 4; i++) {
    const next = chooseNextLane(i, 0.25);
    assert.ok(next >= 0 && next < 4);
    assert.notEqual(next, i);
  }
  assert.equal(chooseNextLane(2, 0.95), 2);
});

test('speed progression and accuracy calculation stay bounded', () => {
  assert.equal(getSpeedForScore(0, 280, 680), 280);
  assert.ok(getSpeedForScore(2000, 280, 680) > 280);
  assert.equal(getSpeedForScore(99999, 280, 680), 680);
  assert.equal(calculateAccuracyPercent(0, 0), 100);
  assert.equal(calculateAccuracyPercent(9, 1), 90);
  assert.equal(calculateScoreIncrement('perfect', 5), 50);
});
