import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addEntryToStore,
  SEED_LEADERBOARD,
  sortAndFilterLeaderboard,
  validateAndBuildEntry,
} from './leaderboardStore';

test('validateAndBuildEntry rejects empty player name and non-positive scores', () => {
  const badName = validateAndBuildEntry({
    playerName: '   ',
    score: 500,
    themeId: 'neon',
    maxCombo: 10,
    accuracy: 95,
  });
  assert.equal(badName.ok, false);

  const badScore = validateAndBuildEntry({
    playerName: 'Aria',
    score: 0,
    themeId: 'neon',
    maxCombo: 0,
    accuracy: 100,
  });
  assert.equal(badScore.ok, false);
});

test('validateAndBuildEntry sanitizes names and normalizes aura theme', () => {
  const result = validateAndBuildEntry({
    playerName: '  Nova <script>  ',
    score: 1450,
    themeId: 'aurora',
    maxCombo: 22,
    accuracy: 97,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.entry.themeId, 'aura');
    assert.equal(result.entry.playerName, 'Nova script');
    assert.equal(result.entry.score, 1450);
  }
});

test('sortAndFilterLeaderboard returns scores descending and filters by theme', () => {
  const all = sortAndFilterLeaderboard(SEED_LEADERBOARD, 'all', 10);
  assert.ok(all.length >= 6);
  assert.ok(all[0].score >= all[1].score);

  const auraOnly = sortAndFilterLeaderboard(SEED_LEADERBOARD, 'aura', 10);
  assert.equal(auraOnly.length, 1);
  assert.equal(auraOnly[0].themeId, 'aura');
});

test('addEntryToStore inserts and keeps descending rank order', () => {
  const built = validateAndBuildEntry({
    playerName: 'Champion',
    score: 9999,
    themeId: 'flowers',
    maxCombo: 80,
    accuracy: 100,
  });
  assert.equal(built.ok, true);
  if (built.ok) {
    const next = addEntryToStore(SEED_LEADERBOARD, built.entry);
    assert.equal(next[0].playerName, 'Champion');
    assert.equal(next[0].score, 9999);
  }
});
