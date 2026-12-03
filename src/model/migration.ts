import {
  BarNumberMode,
  BentukGendhing,
  Cell,
  EngravingRules,
  Gatra,
  InstrumentTrack,
  InstrumentType,
  Irama,
  Laras,
  LayerNumber,
  NotationMode,
  PageOrientation,
  PaperSize,
  Pathet,
  Score,
  Section,
  Token,
} from './types';

export const CURRENT_SCORE_VERSION = 2;

let idCounter = 1;
export function genId(prefix = 'id'): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export function createEmptyCell(): Cell {
  return {
    id: genId('sel'),
    token: [],
  };
}

export function createEmptyGatra(beatCount = 4): Gatra {
  return {
    id: genId('gtr'),
    sel: Array.from({ length: beatCount }, () => createEmptyCell()),
  };
}

const VALID_NOTATION: NotationMode[] = ['angka', 'kepatihan', 'ganda'];
const VALID_LARAS: Laras[] = ['slendro', 'pelog'];
const VALID_PATHET: Pathet[] = ['nem', 'sanga', 'manyura', 'lima', 'barang', 'bem'];
const VALID_IRAMA: Irama[] = ['I', 'II', 'III', ''];
const VALID_PAPER: PaperSize[] = ['A4', 'F4', 'Letter'];
const VALID_ORIENTATION: PageOrientation[] = ['portrait', 'landscape'];
const VALID_BAR_NUMBER: BarNumberMode[] = ['lanjut', 'reset', 'mati'];
const VALID_INSTRUMENTS: InstrumentType[] = [
  'balungan',
  'bonangan',
  'gambangan',
  'gendheran',
  'sitheran',
  'rebaban',
  'kendhangan',
  'vokal',
];

function isValidToken(raw: unknown): raw is Token {
  if (!raw || typeof raw !== 'object') return false;
  const t = raw as Record<string, unknown>;
  if (t.tipe === 'sela' || t.tipe === 'perpanjangan') return true;
  if (t.tipe === 'penanda') return typeof t.kode === 'string';
  if (t.tipe === 'kendhang') return typeof t.kode === 'string';
  if (t.tipe === 'teks') return typeof t.isi === 'string';
  if (t.tipe === 'nada') {
    return (
      typeof t.derajat === 'number' &&
      t.derajat >= 1 &&
      t.derajat <= 7 &&
      typeof t.oktaf === 'number' &&
      t.oktaf >= -2 &&
      t.oktaf <= 2 &&
      Array.isArray(t.mod)
    );
  }
  return false;
}

function normalizeGatra(rawGatra: unknown): Gatra {
  if (!rawGatra || typeof rawGatra !== 'object') {
    return createEmptyGatra();
  }
  const g = rawGatra as Record<string, unknown>;

  if (Array.isArray(g.token) && !Array.isArray(g.sel)) {
    const tokens = g.token.filter(isValidToken);
    const cells: Cell[] = [];
    for (let i = 0; i < Math.max(4, tokens.length); i += 1) {
      cells.push({
        id: genId('sel'),
        token: tokens[i] ? [tokens[i]] : [],
      });
    }
    const gObj: Gatra = {
      id: typeof g.id === 'string' ? g.id : genId('gtr'),
      sel: cells,
    };
    if (typeof g.namaTabuhan === 'string') gObj.namaTabuhan = g.namaTabuhan;
    return gObj;
  }

  if (Array.isArray(g.sel)) {
    const cells: Cell[] = g.sel.map((rawCell) => {
      if (!rawCell || typeof rawCell !== 'object') return createEmptyCell();
      const c = rawCell as Record<string, unknown>;
      const cellObj: Cell = {
        id: typeof c.id === 'string' ? c.id : genId('sel'),
        token: Array.isArray(c.token) ? c.token.filter(isValidToken) : [],
      };
      if (Array.isArray(c.tanganKiri)) {
        cellObj.tanganKiri = c.tanganKiri.filter(isValidToken);
      }
      if (c.lapisan && typeof c.lapisan === 'object') {
        const cleanLayers: Partial<Record<LayerNumber, Token[]>> = {};
        for (const k of [1, 2, 3, 4] as LayerNumber[]) {
          const arr = (c.lapisan as Record<string, unknown>)[String(k)];
          if (Array.isArray(arr)) {
            cleanLayers[k] = arr.filter(isValidToken);
          }
        }
        if (Object.keys(cleanLayers).length > 0) {
          cellObj.lapisan = cleanLayers;
        }
      }
      if (typeof c.lirik === 'string') {
        cellObj.lirik = c.lirik;
      }
      if (typeof c.jariRebab === 'string') {
        cellObj.jariRebab = c.jariRebab;
      }
      if (typeof c.offsetX === 'number') {
        cellObj.offsetX = c.offsetX;
      }
      return cellObj;
    });
    const gatraObj: Gatra = {
      id: typeof g.id === 'string' ? g.id : genId('gtr'),
      sel: cells.length > 0 ? cells : createEmptyGatra().sel,
    };
    if (typeof g.namaTabuhan === 'string') {
      gatraObj.namaTabuhan = g.namaTabuhan;
    }
    if (typeof g.pemisahBaris === 'boolean') {
      gatraObj.pemisahBaris = g.pemisahBaris;
    }
    if (typeof g.pemisahHalaman === 'boolean') {
      gatraObj.pemisahHalaman = g.pemisahHalaman;
    }
    if (typeof g.teksSistem === 'string') {
      gatraObj.teksSistem = g.teksSistem;
    }
    return gatraObj;
  }

  return createEmptyGatra();
}

export function migrateAndValidateScoreJson(raw: unknown): {
  ok: true;
  score: Score;
} | {
  ok: false;
  error: string;
} {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Berkas JSON tidak valid: objek partitur tidak ditemukan.' };
  }

  const obj = raw as Record<string, unknown>;
  if (typeof obj.versi !== 'number' || obj.versi < 1 || obj.versi > CURRENT_SCORE_VERSION) {
    return {
      ok: false,
      error: `Versi berkas (${String(obj.versi ?? 'kosong')}) tidak dikenali. Versi yang didukung: 1–${CURRENT_SCORE_VERSION}.`,
    };
  }

  if (typeof obj.judul !== 'string' || !Array.isArray(obj.bagian)) {
    return {
      ok: false,
      error: 'Struktur partitur tidak lengkap: kolom "judul" atau "bagian" hilang.',
    };
  }

  const notasi: NotationMode = VALID_NOTATION.includes(obj.notasi as NotationMode)
    ? (obj.notasi as NotationMode)
    : 'kepatihan';
  const laras: Laras = VALID_LARAS.includes(obj.laras as Laras)
    ? (obj.laras as Laras)
    : 'pelog';
  let pathet: Pathet = VALID_PATHET.includes(obj.pathet as Pathet)
    ? (obj.pathet as Pathet)
    : 'nem';
  if (laras === 'slendro' && !['nem', 'sanga', 'manyura'].includes(pathet)) {
    pathet = 'nem';
  }
  if (laras === 'pelog' && !['lima', 'nem', 'barang', 'bem'].includes(pathet)) {
    pathet = 'nem';
  }

  const irama: Irama = VALID_IRAMA.includes(obj.irama as Irama)
    ? (obj.irama as Irama)
    : 'I';

  const rawBentuk = (obj.bentukGendhing ?? {}) as Record<string, unknown>;
  const bentukGendhing: BentukGendhing = {
    gatraPerKenong:
      typeof rawBentuk.gatraPerKenong === 'number' && rawBentuk.gatraPerKenong >= 1
        ? rawBentuk.gatraPerKenong
        : 4,
    gatraPerKempul:
      typeof rawBentuk.gatraPerKempul === 'number' && rawBentuk.gatraPerKempul >= 1
        ? rawBentuk.gatraPerKempul
        : 2,
    gatraPerKethuk:
      typeof rawBentuk.gatraPerKethuk === 'number' && rawBentuk.gatraPerKethuk >= 1
        ? rawBentuk.gatraPerKethuk
        : 1,
  };

  const bagian: Section[] = obj.bagian.map((rawBag, idx) => {
    const b = (rawBag ?? {}) as Record<string, unknown>;
    const rawIns = Array.isArray(b.instrumen) ? b.instrumen : [];
    const instrumen: InstrumentTrack[] = rawIns.map((ri) => {
      const ins = (ri ?? {}) as Record<string, unknown>;
      const jenis: InstrumentType = VALID_INSTRUMENTS.includes(ins.jenis as InstrumentType)
        ? (ins.jenis as InstrumentType)
        : 'balungan';
      const rawGatra = Array.isArray(ins.gatra) ? ins.gatra : [];
      const trackObj: InstrumentTrack = {
        id: typeof ins.id === 'string' ? ins.id : genId('ins'),
        jenis,
        gatra: rawGatra.length > 0 ? rawGatra.map(normalizeGatra) : [createEmptyGatra()],
      };
      if (typeof ins.label === 'string') {
        trackObj.label = ins.label;
      }
      if (VALID_NOTATION.includes(ins.notasiTampil as NotationMode)) {
        trackObj.notasiTampil = ins.notasiTampil as NotationMode;
      }
      if (typeof ins.lapisanAktif === 'number' && [1, 2, 3, 4].includes(ins.lapisanAktif)) {
        trackObj.lapisanAktif = ins.lapisanAktif as LayerNumber;
      }
      return trackObj;
    });

    const secObj: Section = {
      id: typeof b.id === 'string' ? b.id : genId('sec'),
      label: typeof b.label === 'string' && b.label.trim() ? b.label : `Bagian ${idx + 1}`,
      instrumen:
        instrumen.length > 0
          ? instrumen
          : [{ id: genId('ins'), jenis: 'balungan', gatra: [createEmptyGatra()] }],
    };
    if (VALID_IRAMA.includes(b.irama as Irama)) {
      secObj.irama = b.irama as Irama;
    }
    if (VALID_LARAS.includes(b.laras as Laras)) {
      secObj.laras = b.laras as Laras;
    }
    if (VALID_PATHET.includes(b.pathet as Pathet)) {
      secObj.pathet = b.pathet as Pathet;
    }
    return secObj;
  });

  if (bagian.length === 0) {
    return { ok: false, error: 'Partitur harus memiliki minimal satu bagian.' };
  }

  const score: Score = {
    id: typeof obj.id === 'string' ? obj.id : genId('score'),
    versi: CURRENT_SCORE_VERSION,
    judul: obj.judul,
    pengarang: typeof obj.pengarang === 'string' ? obj.pengarang : '',
    sumber: typeof obj.sumber === 'string' ? obj.sumber : '',
    notasi,
    inputAktif: obj.inputAktif === 'angka' ? 'angka' : 'kepatihan',
    laras,
    pathet,
    irama,
    nadaDasar: typeof obj.nadaDasar === 'string' ? obj.nadaDasar : 'C4',
    tempo:
      typeof obj.tempo === 'number' && obj.tempo >= 30 && obj.tempo <= 200
        ? obj.tempo
        : 60,
    birama: typeof obj.birama === 'string' ? obj.birama : '4/4',
    gatraPerBaris:
      typeof obj.gatraPerBaris === 'number' &&
      obj.gatraPerBaris >= 1 &&
      obj.gatraPerBaris <= 8
        ? obj.gatraPerBaris
        : 4,
    bentukGendhing,
    bagian,
    diperbarui: new Date().toISOString(),
  };

  if (VALID_PAPER.includes(obj.kertas as PaperSize)) score.kertas = obj.kertas as PaperSize;
  if (VALID_ORIENTATION.includes(obj.orientasi as PageOrientation)) {
    score.orientasi = obj.orientasi as PageOrientation;
  }
  if (typeof obj.marginMm === 'number') score.marginMm = obj.marginMm;
  if (VALID_BAR_NUMBER.includes(obj.nomorGatra as BarNumberMode)) {
    score.nomorGatra = obj.nomorGatra as BarNumberMode;
  }
  if (typeof obj.cetakHitamPutih === 'boolean') score.cetakHitamPutih = obj.cetakHitamPutih;
  if (typeof obj.jarakBarisPx === 'number') score.jarakBarisPx = obj.jarakBarisPx;
  if (typeof obj.jarakSistemPx === 'number') score.jarakSistemPx = obj.jarakSistemPx;
  if (typeof obj.gayaStaf === 'string') score.gayaStaf = obj.gayaStaf;
  if (obj.aturanPenulisan && typeof obj.aturanPenulisan === 'object') {
    score.aturanPenulisan = obj.aturanPenulisan as EngravingRules;
  }

  return { ok: true, score };
}
