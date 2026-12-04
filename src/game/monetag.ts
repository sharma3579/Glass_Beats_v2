export type MonetagAdType = 'interstitial' | 'rewarded';

declare global {
  interface Window {
    [key: string]: unknown;
  }
}

const ZONE_ID = (import.meta.env.VITE_MONETAG_ZONE_ID as string | undefined)?.trim() ?? '';
let scriptInjected = false;

/**
 * Loads the Monetag tag script when a zone ID is configured.
 * Fails silently in offline or ad-blocked environments so gameplay is never disrupted.
 */
export function initMonetagSdk(): void {
  if (scriptInjected || typeof document === 'undefined' || !ZONE_ID) return;
  scriptInjected = true;
  try {
    const existing = document.querySelector(`script[data-zone="${ZONE_ID}"]`);
    if (existing) return;
    const s = document.createElement('script');
    s.src = 'https://alwingulla.com/88/tag.min.js';
    s.dataset.zone = ZONE_ID;
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    document.head.appendChild(s);
  } catch {
    // Ignore script injection issues
  }
}

/**
 * Attempts to invoke a live Monetag SDK show_<zoneId>() promise if present.
 * Returns true if the live SDK handled the ad display, false if the caller should
 * present the smooth built-in interstitial/rewarded overlay instead.
 */
export async function tryShowLiveMonetagAd(adType: MonetagAdType): Promise<boolean> {
  if (!ZONE_ID || typeof window === 'undefined') return false;
  initMonetagSdk();

  const fnName = `show_${ZONE_ID}`;
  const sdkShow = window[fnName];
  if (typeof sdkShow !== 'function') {
    return false;
  }

  try {
    await (sdkShow as (opts?: { type?: string }) => Promise<unknown>)(
      adType === 'rewarded' ? { type: 'inApp' } : undefined
    );
    return true;
  } catch {
    return false;
  }
}

export function getMonetagZoneId(): string {
  return ZONE_ID;
}
