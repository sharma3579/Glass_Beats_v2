import fs from 'node:fs';
import path from 'node:path';

export type LeaderboardThemeId = 'neon' | 'jungle' | 'flowers' | 'animals' | 'aura';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  themeId: LeaderboardThemeId;
  maxCombo: number;
  accuracy: number;
  createdAt: string;
}

export interface SubmitScoreInput {
  playerName: unknown;
  score: unknown;
  themeId: unknown;
  maxCombo: unknown;
  accuracy: unknown;
}

const VALID_THEMES = new Set<LeaderboardThemeId>(['neon', 'jungle', 'flowers', 'animals', 'aura']);
const MAX_ENTRIES = 100;

export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    playerName: 'Kai Nakamura',
    score: 5005,
    themeId: 'neon',
    maxCombo: 64,
    accuracy: 98,
    createdAt: '2026-12-01T14:20:00.000Z',
  },
  {
    id: 'seed-2',
    playerName: 'Elena Vance',
    score: 4320,
    themeId: 'aura',
    maxCombo: 52,
    accuracy: 96,
    createdAt: '2026-12-01T18:45:00.000Z',
  },
  {
    id: 'seed-3',
    playerName: 'Mateo Silva',
    score: 3890,
    themeId: 'flowers',
    maxCombo: 47,
    accuracy: 95,
    createdAt: '2026-12-02T09:10:00.000Z',
  },
  {
    id: 'seed-4',
    playerName: 'Priya Nair',
    score: 3410,
    themeId: 'jungle',
    maxCombo: 41,
    accuracy: 94,
    createdAt: '2026-12-02T16:30:00.000Z',
  },
  {
    id: 'seed-5',
    playerName: 'Lucas Meyer',
    score: 2980,
    themeId: 'animals',
    maxCombo: 35,
    accuracy: 92,
    createdAt: '2026-12-03T07:15:00.000Z',
  },
  {
    id: 'seed-6',
    playerName: 'Sora Kim',
    score: 2450,
    themeId: 'neon',
    maxCombo: 29,
    accuracy: 91,
    createdAt: '2026-12-03T11:50:00.000Z',
  },
];

export function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[^\p{L}\p{N}\s._-]/gu, '').trim();
  return cleaned.slice(0, 24);
}

export function validateAndBuildEntry(
  input: SubmitScoreInput,
  nowIso: string = new Date().toISOString()
): { ok: true; entry: LeaderboardEntry } | { ok: false; error: string } {
  const playerName = sanitizePlayerName(input.playerName);
  if (playerName.length < 1) {
    return { ok: false, error: 'Player name is required (1-24 characters).' };
  }

  const score = typeof input.score === 'number' ? Math.floor(input.score) : Number.NaN;
  if (!Number.isFinite(score) || score <= 0 || score > 1_000_000) {
    return { ok: false, error: 'Score must be a positive number.' };
  }

  const themeRaw = typeof input.themeId === 'string' ? input.themeId.toLowerCase() : '';
  const normalizedTheme = themeRaw === 'aurora' ? 'aura' : themeRaw;
  if (!VALID_THEMES.has(normalizedTheme as LeaderboardThemeId)) {
    return { ok: false, error: 'Invalid theme selected.' };
  }

  const maxCombo =
    typeof input.maxCombo === 'number' && Number.isFinite(input.maxCombo)
      ? Math.max(0, Math.min(10_000, Math.floor(input.maxCombo)))
      : 0;

  const accuracy =
    typeof input.accuracy === 'number' && Number.isFinite(input.accuracy)
      ? Math.max(0, Math.min(100, Math.round(input.accuracy)))
      : 100;

  return {
    ok: true,
    entry: {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      playerName,
      score,
      themeId: normalizedTheme as LeaderboardThemeId,
      maxCombo,
      accuracy,
      createdAt: nowIso,
    },
  };
}

export function sortAndFilterLeaderboard(
  entries: LeaderboardEntry[],
  themeFilter: string = 'all',
  limit: number = 25
): LeaderboardEntry[] {
  const normalized = themeFilter === 'aurora' ? 'aura' : themeFilter;
  const filtered =
    normalized === 'all' || !VALID_THEMES.has(normalized as LeaderboardThemeId)
      ? entries
      : entries.filter((e) => e.themeId === normalized);

  return [...filtered]
    .sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo)
    .slice(0, Math.max(1, Math.min(100, limit)));
}

export function addEntryToStore(entries: LeaderboardEntry[], entry: LeaderboardEntry): LeaderboardEntry[] {
  const merged = [...entries, entry].sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo);
  return merged.slice(0, MAX_ENTRIES);
}

export class FileLeaderboardRepository {
  private readonly filePath: string;
  private entries: LeaderboardEntry[];

  constructor(filePath: string = path.resolve(process.cwd(), '.data', 'leaderboard.json')) {
    this.filePath = filePath;
    this.entries = this.loadFromDisk();
  }

  private loadFromDisk(): LeaderboardEntry[] {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as LeaderboardEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fall back to seed data if file is corrupt or unreadable
    }
    this.saveToDisk(SEED_LEADERBOARD);
    return [...SEED_LEADERBOARD];
  }

  private saveToDisk(entries: LeaderboardEntry[]): void {
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(entries, null, 2), 'utf8');
    } catch {
      // Ignore disk write failure in read-only environments
    }
  }

  public list(themeFilter: string = 'all', limit: number = 25): LeaderboardEntry[] {
    return sortAndFilterLeaderboard(this.entries, themeFilter, limit);
  }

  public submit(input: SubmitScoreInput):
    | { ok: true; entry: LeaderboardEntry; rank: number; entries: LeaderboardEntry[] }
    | { ok: false; error: string } {
    const validated = validateAndBuildEntry(input);
    if (!validated.ok) return validated;

    this.entries = addEntryToStore(this.entries, validated.entry);
    this.saveToDisk(this.entries);

    const rank = this.entries.findIndex((item) => item.id === validated.entry.id) + 1;
    return {
      ok: true,
      entry: validated.entry,
      rank: rank > 0 ? rank : this.entries.length,
      entries: this.list('all', 25),
    };
  }
}
