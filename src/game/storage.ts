import type { PersistedProgress, ThemeId } from '../types/game';

const STORAGE_KEY = 'glass-beats-progress-v1';

const DEFAULT_PROGRESS: PersistedProgress = {
  bestScore: 0,
  themeBestScores: {
    neon: 0,
    jungle: 0,
    flowers: 0,
    animals: 0,
    aura: 0,
  },
  totalHits: 0,
  highestCombo: 0,
  selectedTheme: 'neon',
  selectedMode: 'arcade',
  muted: false,
  playerName: '',
};

export function loadProgress(): PersistedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Omit<Partial<PersistedProgress>, 'selectedTheme' | 'themeBestScores'> & {
      selectedTheme?: string;
      themeBestScores?: Record<string, number>;
    };
    const rawTheme = parsed.selectedTheme === 'aurora' ? 'aura' : parsed.selectedTheme;
    const validTheme: ThemeId =
      rawTheme === 'neon' ||
      rawTheme === 'jungle' ||
      rawTheme === 'flowers' ||
      rawTheme === 'animals' ||
      rawTheme === 'aura'
        ? rawTheme
        : 'neon';

    const rawScores: Record<string, number> = parsed.themeBestScores ?? {};
    const auraScore = Math.max(rawScores.aura ?? 0, rawScores.aurora ?? 0);

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      selectedTheme: validTheme,
      themeBestScores: {
        neon: rawScores.neon ?? 0,
        jungle: rawScores.jungle ?? 0,
        flowers: rawScores.flowers ?? 0,
        animals: rawScores.animals ?? 0,
        aura: auraScore,
      },
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PersistedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function recordRunResult(
  current: PersistedProgress,
  theme: ThemeId,
  score: number,
  hits: number,
  maxCombo: number
): PersistedProgress {
  const prevThemeBest = current.themeBestScores[theme] ?? 0;
  const updated: PersistedProgress = {
    ...current,
    bestScore: Math.max(current.bestScore, score),
    themeBestScores: {
      ...current.themeBestScores,
      [theme]: Math.max(prevThemeBest, score),
    },
    totalHits: current.totalHits + hits,
    highestCombo: Math.max(current.highestCombo, maxCombo),
  };
  saveProgress(updated);
  return updated;
}
