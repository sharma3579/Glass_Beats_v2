export type ThemeId = 'neon' | 'jungle' | 'flowers' | 'animals' | 'aura';

export type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export type GameMode = 'arcade' | 'classic';

export type HitJudgment = 'perfect' | 'good' | 'early';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  tileImage: string | null;
  backdropGradient: string;
  laneBg: string;
  laneDivider: string;
  hitZoneBorder: string;
  hitZoneGlow: string;
  accentHex: string;
  secondaryHex: string;
  sparkleColors: [string, string, string];
  textPrimary: string;
  textMuted: string;
  hudSurface: string;
}

export interface TrackPreset {
  id: string;
  title: string;
  themeId: ThemeId;
  bpm: number;
  baseSpeedPx: number;
  maxSpeedPx: number;
  notes: number[];
}

export interface TileEntity {
  id: number;
  lane: number;
  y: number;
  height: number;
  hit: boolean;
  missed: boolean;
  noteHz: number;
}

export interface BoardEffect {
  id: number;
  type: 'sparkle' | 'miss' | 'bounce';
  lane: number;
  y: number;
  combo?: number;
  createdAt: number;
}

export interface RunStats {
  score: number;
  bestScore: number;
  combo: number;
  maxCombo: number;
  hits: number;
  perfectHits: number;
  misses: number;
  shields: number;
  maxShields: number;
  revivedUsed: boolean;
  isNewBest: boolean;
}

export interface PersistedProgress {
  bestScore: number;
  themeBestScores: Record<ThemeId, number>;
  totalHits: number;
  highestCombo: number;
  selectedTheme: ThemeId;
  selectedMode: GameMode;
  muted: boolean;
  playerName: string;
}
