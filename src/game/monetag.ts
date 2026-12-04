declare global {
  interface Window {
    show_12328213?: () => Promise<unknown>;
    [key: string]: unknown;
  }
}

export const DEFAULT_MONETAG_ZONE_ID = '12328213';

function getEnvZoneId(): string {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_MONETAG_ZONE_ID as string | undefined)
      : undefined;
  return raw?.trim() ?? '';
}

let fallbackScriptInjected = false;

/**
 * Ensures the Monetag SDK script is present in <head>.
 * Primary zone 12328213 is loaded in index.html; if VITE_MONETAG_ZONE_ID is set,
 * it is also injected so it continues working as a fallback.
 */
export function initMonetagSdk(): void {
  if (fallbackScriptInjected || typeof document === 'undefined') return;
  const envZoneId = getEnvZoneId();
  const zonesToEnsure = envZoneId && envZoneId !== DEFAULT_MONETAG_ZONE_ID ? [envZoneId] : [];
  if (zonesToEnsure.length === 0) return;

  fallbackScriptInjected = true;
  for (const zoneId of zonesToEnsure) {
    try {
      const existing = document.querySelector(`script[data-zone="${zoneId}"]`);
      if (existing) continue;
      const s = document.createElement('script');
      s.src = 'https://libtl.com/sdk.js';
      s.dataset.zone = zoneId;
      s.dataset.sdk = `show_${zoneId}`;
      s.async = true;
      document.head.appendChild(s);
    } catch {
      // Ignore script injection failures
    }
  }
}

export type RewardedAdOutcome =
  | { ok: true }
  | { ok: false; reason: 'unavailable' | 'failed'; message: string };

/**
 * Calls Monetag's show_12328213() rewarded interstitial SDK (with VITE_MONETAG_ZONE_ID fallback).
 * Grants the revive ONLY after the returned promise resolves.
 */
export async function showRewardedReviveAd(
  targetWindow: Record<string, unknown> | undefined = typeof window !== 'undefined'
    ? (window as unknown as Record<string, unknown>)
    : undefined,
  envZoneOverride?: string
): Promise<RewardedAdOutcome> {
  if (!targetWindow) {
    return {
      ok: false,
      reason: 'unavailable',
      message: 'Ad is not available right now. Please try again in a moment.',
    };
  }

  initMonetagSdk();

  const envZone = (envZoneOverride ?? getEnvZoneId()).trim();
  const primaryFn = targetWindow[`show_${DEFAULT_MONETAG_ZONE_ID}`];
  const fallbackFn = envZone ? targetWindow[`show_${envZone}`] : undefined;
  const sdkShow =
    typeof primaryFn === 'function'
      ? primaryFn
      : typeof fallbackFn === 'function'
        ? fallbackFn
        : null;

  if (!sdkShow) {
    return {
      ok: false,
      reason: 'unavailable',
      message: 'Rewarded ad is not available right now. Please try again shortly or disable any ad blocker.',
    };
  }

  try {
    await (sdkShow as () => Promise<unknown>)();
    return { ok: true };
  } catch {
    return {
      ok: false,
      reason: 'failed',
      message: 'Ad could not be completed. Watch the full ad to unlock your revive.',
    };
  }
}

export function getMonetagZoneId(): string {
  return getEnvZoneId() || DEFAULT_MONETAG_ZONE_ID;
}
