import {
  Cell,
  Degree,
  InstrumentTrack,
  InstrumentType,
  Laras,
  ModifierCode,
  NotationMode,
  NoteToken,
  Octave,
  Score,
  Token,
} from '../model/types';
import { createEmptyCell, genId } from '../model/migration';
import { isDegreeAllowedInLaras } from '../model/validation';
import {
  KEPATIHAN_HIGH_RAW,
  KEPATIHAN_LOW_RAW,
  KEPATIHAN_MID_RAW,
  KENDHANG_META,
  MODIFIER_META,
  PENANDA_META,
  PLESEDAN_RAW,
} from './kridhamardawa';
import { DEFAULT_TUNING, findNearestDegreeInSlendro } from './tuning';

function degreeOctaveToRaw(derajat: Degree, oktaf: Octave, alt7?: boolean): string {
  if (derajat === 7 && alt7) {
    if (oktaf < 0) return '87';
    if (oktaf > 0) return '97';
  }
  if (oktaf <= -1) return KEPATIHAN_LOW_RAW[derajat];
  if (oktaf >= 1) return KEPATIHAN_HIGH_RAW[derajat];
  return KEPATIHAN_MID_RAW[derajat];
}

export function tokenToKridhamardawaRaw(
  token: Token,
  options: { omitPlesedan?: boolean } = {}
): string {
  if (token.tipe === 'sela') {
    const mods = (token.mod ?? []).map((m) => MODIFIER_META[m]?.rawChar ?? '').join('');
    return `${mods}.`;
  }
  if (token.tipe === 'perpanjangan') {
    const mods = (token.mod ?? []).map((m) => MODIFIER_META[m]?.rawChar ?? '').join('');
    return `${mods}.`;
  }
  if (token.tipe === 'penanda') {
    return PENANDA_META[token.kode]?.rawChar ?? '';
  }
  if (token.tipe === 'kendhang') {
    const mods = (token.mod ?? []).map((m) => MODIFIER_META[m]?.rawChar ?? '').join('');
    return `${mods}${KENDHANG_META[token.kode]?.rawChar ?? ''}`;
  }
  if (token.tipe === 'teks') {
    return token.isi;
  }

  const modChars = token.mod.map((m) => MODIFIER_META[m]?.rawChar ?? '').join('');
  const plesedanChar =
    !options.omitPlesedan && token.plesedan ? PLESEDAN_RAW[token.plesedan] : '';
  const noteChar = degreeOctaveToRaw(token.derajat, token.oktaf, token.oktafAlt7);
  const kempyungPart = token.kempyung
    ? `/${degreeOctaveToRaw(token.kempyung.derajat, token.kempyung.oktaf)}`
    : '';
  return `${modChars}${plesedanChar}${noteChar}${kempyungPart}`;
}

export function noteDegreeUnicode(derajat: Degree, oktaf: Octave): string {
  const base = String(derajat);
  if (oktaf === -2) return `${base}\u0323\u0323`;
  if (oktaf === -1) return `${base}\u0323`;
  if (oktaf === 1) return `${base}\u0307`;
  if (oktaf === 2) return `${base}\u0307\u0307`;
  return base;
}

export function tokenToGenericUnicode(token: Token): string {
  if (token.tipe === 'sela') return '•';
  if (token.tipe === 'perpanjangan') return '-';
  if (token.tipe === 'penanda') return PENANDA_META[token.kode]?.simbolTeks ?? '';
  if (token.tipe === 'kendhang') return KENDHANG_META[token.kode]?.nama ?? '';
  if (token.tipe === 'teks') return token.isi;

  const kolPrefixes: string[] = [];
  if (token.mod.includes('G')) kolPrefixes.push('○');
  if (token.mod.includes('N')) kolPrefixes.push('⌒');
  if (token.mod.includes('P')) kolPrefixes.push('⌣');
  if (token.mod.includes('=')) kolPrefixes.push('+');
  if (token.mod.includes('-')) kolPrefixes.push('–');
  if (token.mod.includes('S0')) kolPrefixes.push(')');
  if (token.mod.includes('S9')) kolPrefixes.push('()');
  if (token.mod.includes('SG')) kolPrefixes.push('⌒⌣');
  if (token.mod.includes('SJ')) kolPrefixes.push('~ᵖ');

  const mainNote = noteDegreeUnicode(token.derajat, token.oktaf);
  const kemp = token.kempyung
    ? `/${noteDegreeUnicode(token.kempyung.derajat, token.kempyung.oktaf)}`
    : '';
  const ples = token.plesedan ? `^${token.plesedan}` : '';
  return `${kolPrefixes.join('')}${mainNote}${kemp}${ples}`;
}

export interface AngkaRepresentation {
  text: string;
  octave: Octave;
  underline: 0 | 1 | 2;
  kolotomikLabels: string[];
  plesedan: Degree | null;
  isRest: boolean;
  isExtension: boolean;
  markerText?: string;
}

const KOLOTOMIK_TO_ANGKA_LABEL: Partial<Record<ModifierCode, string>> = {
  N: 'Kn',
  P: 'Kp',
  '=': 'Kt',
  '-': 'Km',
  G: 'G',
  S0: 'Gs',
  S9: 'Gs',
  SG: 'Gs',
  SJ: 'Kj',
};

export function tokenToAngkaRepresentation(token: Token): AngkaRepresentation {
  if (token.tipe === 'sela') {
    const underline = token.mod?.includes('U2')
      ? 2
      : token.mod?.some((m) => m === 'J' || m === 'K' || m === 'L')
      ? 1
      : 0;
    return {
      text: '0',
      octave: 0,
      underline,
      kolotomikLabels: [],
      plesedan: null,
      isRest: true,
      isExtension: false,
    };
  }
  if (token.tipe === 'perpanjangan') {
    return {
      text: '-',
      octave: 0,
      underline: 0,
      kolotomikLabels: [],
      plesedan: null,
      isRest: false,
      isExtension: true,
    };
  }
  if (token.tipe === 'penanda') {
    return {
      text: PENANDA_META[token.kode]?.simbolTeks ?? '',
      octave: 0,
      underline: 0,
      kolotomikLabels: [],
      plesedan: null,
      isRest: false,
      isExtension: false,
      markerText: PENANDA_META[token.kode]?.nama,
    };
  }
  if (token.tipe === 'kendhang') {
    return {
      text: KENDHANG_META[token.kode]?.nama.split(' ')[0] ?? 'Kd',
      octave: 0,
      underline: 0,
      kolotomikLabels: [],
      plesedan: null,
      isRest: false,
      isExtension: false,
    };
  }
  if (token.tipe === 'teks') {
    return {
      text: token.isi,
      octave: 0,
      underline: 0,
      kolotomikLabels: [],
      plesedan: null,
      isRest: false,
      isExtension: false,
    };
  }

  const kolLabels: string[] = [];
  for (const m of token.mod) {
    const lbl = KOLOTOMIK_TO_ANGKA_LABEL[m];
    if (lbl && !kolLabels.includes(lbl)) {
      kolLabels.push(lbl);
    }
  }

  let underline: 0 | 1 | 2 = 0;
  if (token.mod.includes('U2') || token.mod.includes('L')) {
    underline = 2;
  } else if (token.mod.includes('J') || token.mod.includes('K')) {
    underline = 1;
  }

  const baseText = token.kempyung
    ? `${token.derajat}/${token.kempyung.derajat}`
    : `${token.derajat}`;

  return {
    text: baseText,
    octave: token.oktaf,
    underline,
    kolotomikLabels: kolLabels,
    plesedan: token.plesedan,
    isRest: false,
    isExtension: false,
  };
}

/**
 * F01.3: Ubah derajat nada satu langkah naik (+1) atau turun (-1) dalam laras yang sama.
 * Nada yang tidak ada dalam laras (4 dan 7 di sléndro) otomatis dilewati.
 */
export function repitchNoteInLaras(
  derajat: Degree,
  oktaf: Octave,
  delta: 1 | -1,
  laras: Laras,
  mode: NotationMode = 'kepatihan'
): { derajat: Degree; oktaf: Octave; clamped: boolean } {
  const scale: Degree[] = laras === 'slendro' ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6, 7];
  const minOct = mode === 'angka' ? -2 : -1;
  const maxOct = mode === 'angka' ? 2 : 1;

  let idx = scale.indexOf(derajat);
  if (idx === -1) {
    // Jika nada tidak ada di laras (mis. 4/7), cari derajat terdekat dalam skala
    const nearest = findNearestDegreeInSlendro(derajat === 7 ? 7 : 4, DEFAULT_TUNING);
    idx = scale.indexOf(nearest);
  }

  let nextIdx = idx + delta;
  let nextOct = oktaf;

  if (nextIdx >= scale.length) {
    if (oktaf + 1 <= maxOct) {
      nextIdx = 0;
      nextOct = (oktaf + 1) as Octave;
    } else {
      return { derajat: scale[scale.length - 1], oktaf, clamped: true };
    }
  } else if (nextIdx < 0) {
    if (oktaf - 1 >= minOct) {
      nextIdx = scale.length - 1;
      nextOct = (oktaf - 1) as Octave;
    } else {
      return { derajat: scale[0], oktaf, clamped: true };
    }
  }

  return {
    derajat: scale[nextIdx],
    oktaf: nextOct,
    clamped: false,
  };
}

/**
 * Konversi laras Pélog -> Sléndro sesuai Bagian 7.6 & F06.2.
 */
export function convertPelogToSlendro(
  score: Score,
  strategy: 'replace' | 'keep'
): Score {
  const mapToken = (tok: Token): Token => {
    if (tok.tipe !== 'nada') return tok;
    if (tok.derajat !== 4 && tok.derajat !== 7) {
      if (tok.kempyung && (tok.kempyung.derajat === 4 || tok.kempyung.derajat === 7)) {
        const nextKemp =
          strategy === 'replace'
            ? {
                ...tok.kempyung,
                derajat: findNearestDegreeInSlendro(tok.kempyung.derajat, DEFAULT_TUNING),
              }
            : tok.kempyung;
        return { ...tok, kempyung: nextKemp };
      }
      return { ...tok, invalidSlendro: false };
    }

    if (strategy === 'replace') {
      const nearest = findNearestDegreeInSlendro(tok.derajat, DEFAULT_TUNING);
      return {
        ...tok,
        derajat: nearest,
        oktafAlt7: false,
        invalidSlendro: false,
      };
    }

    return {
      ...tok,
      invalidSlendro: true,
    };
  };

  return {
    ...score,
    laras: 'slendro',
    pathet: ['nem', 'sanga', 'manyura'].includes(score.pathet)
      ? score.pathet
      : 'nem',
    bagian: score.bagian.map((bag) => ({
      ...bag,
      instrumen: bag.instrumen.map((ins) => ({
        ...ins,
        gatra: ins.gatra.map((gtr) => ({
          ...gtr,
          sel: gtr.sel.map((cell) => ({
            ...cell,
            token: cell.token.map(mapToken),
            tanganKiri: cell.tanganKiri?.map(mapToken),
          })),
        })),
      })),
    })),
  };
}

export function transposeScoreByStep(
  score: Score,
  step: 1 | -1
): { score: Score; rejectedCount: number } {
  let rejectedCount = 0;

  const mapToken = (tok: Token): Token => {
    if (tok.tipe !== 'nada') return tok;
    const shifted = repitchNoteInLaras(tok.derajat, tok.oktaf, step, score.laras, score.notasi);
    if (shifted.clamped && shifted.derajat === tok.derajat && shifted.oktaf === tok.oktaf) {
      rejectedCount += 1;
      return tok;
    }
    const nextTok: NoteToken = {
      ...tok,
      derajat: shifted.derajat,
      oktaf: shifted.oktaf,
      oktafAlt7: false,
    };
    if (tok.kempyung) {
      const shiftedK = repitchNoteInLaras(
        tok.kempyung.derajat,
        tok.kempyung.oktaf,
        step,
        score.laras,
        score.notasi
      );
      nextTok.kempyung = { derajat: shiftedK.derajat, oktaf: shiftedK.oktaf };
    }
    return nextTok;
  };

  const nextScore: Score = {
    ...score,
    bagian: score.bagian.map((b) => ({
      ...b,
      instrumen: b.instrumen.map((ins) => ({
        ...ins,
        gatra: ins.gatra.map((g) => ({
          ...g,
          sel: g.sel.map((c) => ({
            ...c,
            token: c.token.map(mapToken),
            tanganKiri: c.tanganKiri?.map(mapToken),
          })),
        })),
      })),
    })),
  };

  return { score: nextScore, rejectedCount };
}

/**
 * F05.1: Cari pola nada berurutan dalam partitur, mis. "2 1 2 ?".
 * "?" cocok dengan satu nada atau sela apa saja.
 */
export interface PatternMatchResult {
  bagianIdx: number;
  bagianLabel: string;
  instrumenIdx: number;
  instrumenLabel: string;
  gatraIdx: number;
  selIdx: number;
  ringkasan: string;
}

export function findNotePatternInScore(
  score: Score,
  patternInput: string
): PatternMatchResult[] {
  const parts = patternInput
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return [];

  const results: PatternMatchResult[] = [];

  score.bagian.forEach((bag, bIdx) => {
    bag.instrumen.forEach((ins, iIdx) => {
      const flatCells: Array<{
        gatraIdx: number;
        selIdx: number;
        symbol: string;
      }> = [];

      ins.gatra.forEach((g, gIdx) => {
        g.sel.forEach((c, sIdx) => {
          const noteTok = c.token.find((t) => t.tipe === 'nada') as NoteToken | undefined;
          const selaTok = c.token.find((t) => t.tipe === 'sela' || t.tipe === 'perpanjangan');
          const sym = noteTok ? String(noteTok.derajat) : selaTok ? '.' : '';
          if (sym) {
            flatCells.push({ gatraIdx: gIdx, selIdx: sIdx, symbol: sym });
          }
        });
      });

      for (let i = 0; i <= flatCells.length - parts.length; i += 1) {
        let matched = true;
        for (let j = 0; j < parts.length; j += 1) {
          const pat = parts[j];
          const sym = flatCells[i + j].symbol;
          if (pat === '?') continue;
          if (pat !== sym) {
            matched = false;
            break;
          }
        }
        if (matched) {
          const start = flatCells[i];
          results.push({
            bagianIdx: bIdx,
            bagianLabel: bag.label,
            instrumenIdx: iIdx,
            instrumenLabel: ins.label || ins.jenis,
            gatraIdx: start.gatraIdx,
            selIdx: start.selIdx,
            ringkasan: flatCells
              .slice(i, i + parts.length)
              .map((x) => x.symbol)
              .join(' '),
          });
        }
      }
    });
  });

  return results;
}

/**
 * F05.2: Ganti jenis elemen kolotomik atau tanda harga (mis. semua Kenong N -> Kempul P).
 */
export function replaceModifierInScore(
  score: Score,
  fromMod: ModifierCode,
  toMod: ModifierCode,
  onlyBagianIdx?: number
): { score: Score; count: number } {
  let count = 0;
  const mapToken = (tok: Token): Token => {
    if (tok.tipe === 'nada' || tok.tipe === 'sela') {
      const mods = tok.mod ?? [];
      if (mods.includes(fromMod)) {
        count += 1;
        const nextMods = Array.from(
          new Set(mods.map((m) => (m === fromMod ? toMod : m)))
        ) as ModifierCode[];
        return { ...tok, mod: nextMods };
      }
    }
    return tok;
  };

  const nextScore: Score = {
    ...score,
    bagian: score.bagian.map((b, bIdx) => {
      if (onlyBagianIdx !== undefined && bIdx !== onlyBagianIdx) return b;
      return {
        ...b,
        instrumen: b.instrumen.map((ins) => ({
          ...ins,
          gatra: ins.gatra.map((g) => ({
            ...g,
            sel: g.sel.map((c) => ({
              ...c,
              token: c.token.map(mapToken),
              tanganKiri: c.tanganKiri?.map(mapToken),
            })),
          })),
        })),
      };
    }),
  };

  return { score: nextScore, count };
}

/**
 * F08.3: Ubah jenis instrumen dengan mempertahankan nada.
 */
export function convertInstrumentTrackType(
  track: InstrumentTrack,
  nextType: InstrumentType
): InstrumentTrack {
  const twoHandTypes: InstrumentType[] = ['bonangan', 'gambangan', 'gendheran', 'sitheran'];
  const nextIsTwoHand = twoHandTypes.includes(nextType);
  return {
    ...track,
    jenis: nextType,
    gatra: track.gatra.map((g) => ({
      ...g,
      sel: g.sel.map((c) => {
        const nextCell: Cell = { ...c };
        if (nextIsTwoHand && !nextCell.tanganKiri) {
          nextCell.tanganKiri = [];
        }
        return nextCell;
      }),
    })),
  };
}

/**
 * F16.3: Tempel teks not dari clipboard lalu parse menjadi Cell[].
 * Mendukung format mis.: "1 2 3 . n6 j3 j5 g3 2/5 q w e" atau not angka "0 -".
 */
export function parseClipboardTextToCells(
  rawText: string,
  laras: Laras
): { cells: Cell[]; unrecognized: string[] } {
  const tokens = rawText
    .trim()
    .split(/[\s|,]+/)
    .filter(Boolean);
  const cells: Cell[] = [];
  const unrecognized: string[] = [];

  const lowCharToDeg: Record<string, Degree> = {
    q: 1,
    w: 2,
    e: 3,
    r: 4,
    t: 5,
    y: 6,
    u: 7,
  };

  const shiftNumToDeg: Record<string, Degree> = {
    '!': 1,
    '@': 2,
    '#': 3,
    $: 4,
    '%': 5,
    '^': 6,
    '&': 7,
  };

  for (const item of tokens) {
    if (item === '.' || item === '•' || item === '0') {
      cells.push({ id: genId('sel'), token: [{ tipe: 'sela' }] });
      continue;
    }
    if (item === '-') {
      cells.push({ id: genId('sel'), token: [{ tipe: 'perpanjangan' }] });
      continue;
    }

    const match = item.match(/^([npgjklNPGL=+\-]*?)([1-7qwertuy!@#$%^&])(?:\/([1-7qwertuy!@#$%^&]))?$/);
    if (!match) {
      unrecognized.push(item);
      continue;
    }

    const [, prefixRaw, noteChar, kempChar] = match;
    const mods: ModifierCode[] = [];
    for (const ch of prefixRaw) {
      if (ch === 'n' || ch === 'N') mods.push('N');
      else if (ch === 'p' || ch === 'P') mods.push('P');
      else if (ch === 'g' || ch === 'G') mods.push('G');
      else if (ch === 'j' || ch === 'J') mods.push('J');
      else if (ch === 'k' || ch === 'K') mods.push('K');
      else if (ch === 'l' || ch === 'L') mods.push('L');
      else if (ch === '=') mods.push('=');
      else if (ch === '-') mods.push('-');
    }

    const decodeChar = (c: string): { derajat: Degree; oktaf: Octave } | null => {
      if (c >= '1' && c <= '7') return { derajat: Number(c) as Degree, oktaf: 0 };
      if (lowCharToDeg[c]) return { derajat: lowCharToDeg[c], oktaf: -1 };
      if (shiftNumToDeg[c]) return { derajat: shiftNumToDeg[c], oktaf: 1 };
      return null;
    };

    const main = decodeChar(noteChar);
    if (!main) {
      unrecognized.push(item);
      continue;
    }

    const invalid = !isDegreeAllowedInLaras(main.derajat, laras);
    const kemp = kempChar ? decodeChar(kempChar) : null;

    const noteToken: NoteToken = {
      tipe: 'nada',
      derajat: main.derajat,
      oktaf: main.oktaf,
      mod: mods,
      plesedan: null,
      ...(kemp ? { kempyung: kemp } : {}),
      ...(invalid ? { invalidSlendro: true } : {}),
    };

    const c = createEmptyCell();
    c.token = [noteToken];
    cells.push(c);
  }

  return { cells, unrecognized };
}
