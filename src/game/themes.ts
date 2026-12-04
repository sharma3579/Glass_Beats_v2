import type { ThemeConfig, ThemeId } from '../types/game';

const BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL
    : '/Glass_Beats_v2/';

export const THEME_ORDER: ThemeId[] = ['neon', 'jungle', 'flowers', 'animals', 'aura'];

export const THEMES: Record<ThemeId, ThemeConfig> = {
  neon: {
    id: 'neon',
    name: 'Neon',
    subtitle: 'Midnight glass with electric borders',
    tileImage: `${BASE_URL}assets/aistudio/17673_bf0f5a87.png`,
    backdropGradient:
      'radial-gradient(circle at 50% 15%, #162447 0%, #091124 55%, #050814 100%)',
    laneBg: 'rgba(10, 18, 40, 0.42)',
    laneDivider: 'rgba(125, 211, 252, 0.14)',
    hitZoneBorder: 'rgba(56, 189, 248, 0.55)',
    hitZoneGlow: '0 0 28px rgba(56, 189, 248, 0.35)',
    accentHex: '#38bdf8',
    secondaryHex: '#c084fc',
    sparkleColors: ['#38bdf8', '#c084fc', '#f8fafc'],
    textPrimary: '#f8fafc',
    textMuted: '#94a3b8',
    hudSurface: 'rgba(15, 23, 42, 0.55)',
  },
  jungle: {
    id: 'jungle',
    name: 'Jungle',
    subtitle: 'Carved wooden planks wrapped in vines',
    tileImage: `${BASE_URL}assets/aistudio/17674_c907271b.png`,
    backdropGradient:
      'radial-gradient(circle at 50% 25%, #154e32 0%, #0a2d1d 55%, #051810 100%)',
    laneBg: 'rgba(6, 32, 20, 0.44)',
    laneDivider: 'rgba(134, 239, 172, 0.16)',
    hitZoneBorder: 'rgba(163, 230, 53, 0.55)',
    hitZoneGlow: '0 0 26px rgba(132, 204, 22, 0.35)',
    accentHex: '#84cc16',
    secondaryHex: '#fbbf24',
    sparkleColors: ['#bef264', '#fde047', '#ffffff'],
    textPrimary: '#f7fee7',
    textMuted: '#a7f3d0',
    hudSurface: 'rgba(6, 40, 24, 0.58)',
  },
  flowers: {
    id: 'flowers',
    name: 'Flowers',
    subtitle: 'Smooth rose quartz glass with drifting petals',
    tileImage: `${BASE_URL}assets/aistudio/17675_4786a9b4.png`,
    backdropGradient:
      'radial-gradient(circle at 50% 20%, #6d2e68 0%, #441948 58%, #260d2d 100%)',
    laneBg: 'rgba(46, 16, 54, 0.38)',
    laneDivider: 'rgba(249, 168, 212, 0.18)',
    hitZoneBorder: 'rgba(244, 114, 182, 0.6)',
    hitZoneGlow: '0 0 28px rgba(244, 114, 182, 0.38)',
    accentHex: '#f472b6',
    secondaryHex: '#c4b5fd',
    sparkleColors: ['#f9a8d4', '#e9d5ff', '#ffffff'],
    textPrimary: '#fdf2f8',
    textMuted: '#f5d0fe',
    hudSurface: 'rgba(59, 20, 68, 0.54)',
  },
  animals: {
    id: 'animals',
    name: 'Animals',
    subtitle: 'Warm amber glass stamped with paw prints',
    tileImage: `${BASE_URL}assets/aistudio/17676_11277a0b.png`,
    backdropGradient:
      'linear-gradient(180deg, #3b82c4 0%, #74bae8 38%, #f5c678 78%, #d9822b 100%)',
    laneBg: 'rgba(28, 25, 23, 0.24)',
    laneDivider: 'rgba(255, 255, 255, 0.26)',
    hitZoneBorder: 'rgba(251, 191, 36, 0.85)',
    hitZoneGlow: '0 0 28px rgba(245, 158, 11, 0.45)',
    accentHex: '#f59e0b',
    secondaryHex: '#fef08a',
    sparkleColors: ['#fde047', '#fb923c', '#ffffff'],
    textPrimary: '#ffffff',
    textMuted: '#fef3c7',
    hudSurface: 'rgba(69, 39, 10, 0.48)',
  },
  aura: {
    id: 'aura',
    name: 'Aura',
    subtitle: 'Luminous prismatic glass with northern glow',
    tileImage: null,
    backdropGradient:
      'radial-gradient(circle at 50% 15%, #0f4c5c 0%, #092638 55%, #05111e 100%)',
    laneBg: 'rgba(7, 29, 44, 0.42)',
    laneDivider: 'rgba(94, 234, 212, 0.16)',
    hitZoneBorder: 'rgba(45, 212, 191, 0.6)',
    hitZoneGlow: '0 0 28px rgba(45, 212, 191, 0.36)',
    accentHex: '#2dd4bf',
    secondaryHex: '#67e8f9',
    sparkleColors: ['#5eead4', '#67e8f9', '#f8fafc'],
    textPrimary: '#f0fdfa',
    textMuted: '#99f6e4',
    hudSurface: 'rgba(8, 38, 52, 0.56)',
  },
};
