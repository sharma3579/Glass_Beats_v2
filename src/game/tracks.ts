import type { ThemeId, TrackPreset } from '../types/game';

// Pentatonic and melodic sequences in Hz so every tap plays a musical phrase
const MELODY_NEON = [
  523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 880.0, 783.99,
  523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33,
];

const MELODY_JUNGLE = [
  392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0,
  392.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
];

const MELODY_FLOWERS = [
  587.33, 659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25,
  587.33, 739.99, 880.0, 1174.66, 1108.73, 880.0, 739.99, 659.25,
];

const MELODY_ANIMALS = [
  440.0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25,
  440.0, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
];

const MELODY_AURORA = [
  493.88, 587.33, 739.99, 987.77, 880.0, 739.99, 587.33, 493.88,
  587.33, 739.99, 987.77, 1174.66, 987.77, 880.0, 739.99, 587.33,
];

export const TRACKS: Record<ThemeId, TrackPreset> = {
  neon: {
    id: 'midnight-pulse',
    title: 'Midnight Pulse',
    themeId: 'neon',
    bpm: 118,
    baseSpeedPx: 290,
    maxSpeedPx: 680,
    notes: MELODY_NEON,
  },
  jungle: {
    id: 'canopy-groove',
    title: 'Canopy Groove',
    themeId: 'jungle',
    bpm: 112,
    baseSpeedPx: 275,
    maxSpeedPx: 650,
    notes: MELODY_JUNGLE,
  },
  flowers: {
    id: 'petal-waltz',
    title: 'Petal Waltz',
    themeId: 'flowers',
    bpm: 106,
    baseSpeedPx: 265,
    maxSpeedPx: 620,
    notes: MELODY_FLOWERS,
  },
  animals: {
    id: 'sunny-paws',
    title: 'Sunny Paws',
    themeId: 'animals',
    bpm: 122,
    baseSpeedPx: 295,
    maxSpeedPx: 690,
    notes: MELODY_ANIMALS,
  },
  aura: {
    id: 'crystal-echo',
    title: 'Crystal Echo',
    themeId: 'aura',
    bpm: 115,
    baseSpeedPx: 285,
    maxSpeedPx: 670,
    notes: MELODY_AURORA,
  },
};
