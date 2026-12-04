import test from 'node:test';
import assert from 'node:assert/strict';
import { showRewardedReviveAd } from './monetag';

test('showRewardedReviveAd resolves ok: true when show_12328213 resolves', async () => {
  let called = 0;
  const fakeWindow = {
    show_12328213: async () => {
      called += 1;
    },
  };
  const outcome = await showRewardedReviveAd(fakeWindow);
  assert.equal(called, 1);
  assert.deepEqual(outcome, { ok: true });
});

test('showRewardedReviveAd returns failed outcome when show_12328213 rejects', async () => {
  const fakeWindow = {
    show_12328213: async () => {
      throw new Error('Ad closed early');
    },
  };
  const outcome = await showRewardedReviveAd(fakeWindow);
  assert.equal(outcome.ok, false);
  if (!outcome.ok) {
    assert.equal(outcome.reason, 'failed');
  }
});

test('showRewardedReviveAd falls back to VITE_MONETAG_ZONE_ID when show_12328213 is absent', async () => {
  let fallbackCalled = 0;
  const fakeWindow = {
    show_99887766: async () => {
      fallbackCalled += 1;
    },
  };
  const outcome = await showRewardedReviveAd(fakeWindow, '99887766');
  assert.equal(fallbackCalled, 1);
  assert.deepEqual(outcome, { ok: true });
});

test('showRewardedReviveAd returns unavailable without granting revive when SDK is missing', async () => {
  const outcome = await showRewardedReviveAd({});
  assert.equal(outcome.ok, false);
  if (!outcome.ok) {
    assert.equal(outcome.reason, 'unavailable');
  }
});
