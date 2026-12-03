import { Degree, Laras, Octave, Pathet, TuningMap } from '../model/types';

// ASUMSI (Bagian 11.2): Sléndro dibuat ekuidistan 240 sen per langkah; Pélog placeholder ekuidistan 171 sen.
export const DEFAULT_TUNING: TuningMap = {
  slendro: {
    1: 0,
    2: 240,
    3: 480,
    5: 720,
    6: 960,
  },
  pelog: {
    1: 0,
    2: 171,
    3: 343,
    4: 514,
    5: 686,
    6: 857,
    7: 1029,
  },
};

export const TUNING_PRESETS: Array<{ id: string; nama: string; keterangan: string; tuning: TuningMap }> = [
  {
    id: 'default-ekuidistan',
    nama: 'Standar Ekuidistan (Bawaan)',
    keterangan: 'Sléndro 240 sen, Pélog 171 sen per derajat (Bagian 11.2).',
    tuning: DEFAULT_TUNING,
  },
  {
    id: 'kraton-jogja',
    nama: 'Pendekatan Karaton Ngayogyakarta',
    keterangan: 'Interval tradisional embat laras Sléndro dan Pélog (perkiraan sen).',
    tuning: {
      slendro: {
        1: 0,
        2: 245,
        3: 492,
        5: 728,
        6: 970,
      },
      pelog: {
        1: 0,
        2: 135,
        3: 295,
        4: 535,
        5: 695,
        6: 830,
        7: 985,
      },
    },
  },
  {
    id: 'surakarta-manis',
    nama: 'Pendekatan Surakarta',
    keterangan: 'Embat lembut gaya Surakarta (perkiraan sen).',
    tuning: {
      slendro: {
        1: 0,
        2: 235,
        3: 476,
        5: 718,
        6: 958,
      },
      pelog: {
        1: 0,
        2: 150,
        3: 310,
        4: 545,
        5: 705,
        6: 850,
        7: 1010,
      },
    },
  },
];

export const NADA_DASAR_FREQS: Record<string, number> = {
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'Eb4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'Ab4': 415.3,
  A4: 440.0,
  'Bb4': 466.16,
  B4: 493.88,
};

export function getBaseFrequency(nadaDasar: string): number {
  return NADA_DASAR_FREQS[nadaDasar] ?? 261.63;
}

export function getNoteFrequency(
  derajat: Degree,
  oktaf: Octave,
  laras: Laras,
  _pathet: Pathet,
  nadaDasar: string,
  tuning: TuningMap = DEFAULT_TUNING
): number {
  const base = getBaseFrequency(nadaDasar);
  let cents = 0;

  if (laras === 'slendro') {
    if (derajat === 4 || derajat === 7) {
      // Fallback bila ada nada pelog yang dibiarkan saat pindah ke slendro
      const nearest = findNearestDegreeInSlendro(derajat, tuning);
      cents = tuning.slendro[nearest];
    } else {
      cents = tuning.slendro[derajat];
    }
  } else {
    cents = tuning.pelog[derajat];
  }

  return base * Math.pow(2, cents / 1200 + oktaf);
}

export function findNearestDegreeInSlendro(
  pelogDegree: 4 | 7,
  tuning: TuningMap = DEFAULT_TUNING
): 1 | 2 | 3 | 5 | 6 {
  const targetCents = tuning.pelog[pelogDegree];
  const slendroCandidates: Array<{ deg: 1 | 2 | 3 | 5 | 6; cents: number }> = [
    { deg: 1, cents: tuning.slendro[1] },
    { deg: 2, cents: tuning.slendro[2] },
    { deg: 3, cents: tuning.slendro[3] },
    { deg: 5, cents: tuning.slendro[5] },
    { deg: 6, cents: tuning.slendro[6] },
    { deg: 1, cents: tuning.slendro[1] + 1200 },
  ];

  let best = slendroCandidates[0];
  let bestDiff = Math.abs(targetCents - best.cents);
  for (const cand of slendroCandidates) {
    const diff = Math.abs(targetCents - cand.cents);
    if (diff < bestDiff) {
      best = cand;
      bestDiff = diff;
    }
  }
  return best.deg;
}
