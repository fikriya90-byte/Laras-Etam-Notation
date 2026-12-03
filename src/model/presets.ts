import { Cell, Degree, Gatra, ModifierCode, Octave, Score, Token } from './types';
import { createEmptyGatra, genId } from './migration';

function n(
  derajat: Degree,
  oktaf: Octave = 0,
  mod: ModifierCode[] = [],
  plesedan: Degree | null = null
): Token {
  return { tipe: 'nada', derajat, oktaf, mod, plesedan };
}

function sela(mod: ModifierCode[] = []): Token {
  return mod.length > 0 ? { tipe: 'sela', mod } : { tipe: 'sela' };
}

function cell(tokens: Token | Token[], lirik?: string, tanganKiri?: Token[], jariRebab?: string): Cell {
  return {
    id: genId('sel'),
    token: Array.isArray(tokens) ? tokens : [tokens],
    ...(tanganKiri ? { tanganKiri } : {}),
    ...(lirik !== undefined ? { lirik } : {}),
    ...(jariRebab !== undefined ? { jariRebab } : {}),
  };
}

function gatra(cells: Cell[], namaTabuhan?: string): Gatra {
  return {
    id: genId('gtr'),
    sel: cells,
    ...(namaTabuhan ? { namaTabuhan } : {}),
  };
}

/**
 * Proyek kosong baru (Templat Kosong).
 */
export function createBlankScore(): Score {
  return {
    id: genId('score'),
    versi: 2,
    judul: 'Partitur Baru',
    pengarang: '',
    sumber: '',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 68,
    birama: '4/4',
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    nomorGatra: 'lanjut',
    cetakHitamPutih: true,
    bentukGendhing: {
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra(), createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
    ],
    diperbarui: new Date().toISOString(),
  };
}

/**
 * Templat Ladrang (F18.1): 8 gatra per gong (kenong 4, kempul 2, kethuk 1).
 */
export function createTemplateLadrang(): Score {
  return {
    ...createBlankScore(),
    id: genId('score'),
    judul: 'Templat Ladrang Baru',
    laras: 'slendro',
    pathet: 'sanga',
    tempo: 66,
    bentukGendhing: { gatraPerKenong: 4, gatraPerKempul: 2, gatraPerKethuk: 1 },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra(), createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'Umpak',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: Array.from({ length: 8 }, () => createEmptyGatra()),
          },
        ],
      },
    ],
  };
}

/**
 * Templat Ketawang (F18.1): 4 gatra per kenong/gong (kenong 2, kempul 2).
 */
export function createTemplateKetawang(): Score {
  return {
    ...createBlankScore(),
    id: genId('score'),
    judul: 'Templat Ketawang Baru',
    laras: 'pelog',
    pathet: 'nem',
    tempo: 62,
    bentukGendhing: { gatraPerKenong: 2, gatraPerKempul: 2, gatraPerKethuk: 1 },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'Dados',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra(), createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
    ],
  };
}

/**
 * Templat Lancaran (F18.1): gerak cepat, 4 gatra per gong.
 */
export function createTemplateLancaran(): Score {
  return {
    ...createBlankScore(),
    id: genId('score'),
    judul: 'Templat Lancaran Baru',
    laras: 'slendro',
    pathet: 'manyura',
    tempo: 96,
    bentukGendhing: { gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'Låmbå',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra(), createEmptyGatra(), createEmptyGatra()],
          },
        ],
      },
    ],
  };
}

export function createRajaManggalaScore(): Score {
  return {
    id: 'preset-raja-manggala',
    versi: 2,
    judul: 'Ladrang RÅJÅ MANGGÅLÅ',
    pengarang: 'Karaton Ngayogyakarta Hadiningrat',
    sumber: 'Petunjuk Teknis Font Kridhamardawa hlm. 19',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 72,
    birama: '4/4',
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    nomorGatra: 'lanjut',
    cetakHitamPutih: true,
    bentukGendhing: {
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([cell(sela()), cell(n(1)), cell(n(2)), cell(n(3))]),
              gatra([cell(n(5)), cell(n(3)), cell(n(2)), cell(n(1))]),
              gatra([cell(n(6)), cell(n(5)), cell(n(3)), cell(n(2))]),
              gatra([cell(n(5)), cell(n(6)), cell(n(5)), cell(n(3, 0, ['G', 'N']))]),
            ],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'A (Umpak)',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([
                cell([{ tipe: 'penanda', kode: 'ulang_buka' }, n(6, 0, ['-'])]),
                cell(n(5, 0, ['='])),
                cell(n(6, 0, ['-'])),
                cell(n(3)),
              ]),
              gatra([cell(n(6, 0, ['-'])), cell(n(5, 0, ['='])), cell(n(6, 0, ['-'])), cell(n(1, 0, ['N']))]),
              gatra([cell(n(2, 0, ['-'])), cell(n(1, 0, ['='])), cell(n(2, 0, ['-'])), cell(n(3, 0, ['P']))]),
              gatra([cell(n(5, 0, ['-'])), cell(n(3, 0, ['='])), cell(n(2, 0, ['-'])), cell(n(1, 0, ['N']))]),
              gatra([cell(n(2, 0, ['-'])), cell(n(1, 0, ['='])), cell(n(2, 0, ['-'])), cell(n(3, 0, ['P']))]),
              gatra([
                cell(n(5, 0, ['-'])),
                cell(n(3, 0, ['='])),
                cell(n(2, 0, ['-'])),
                cell({ tipe: 'nada', derajat: 1, oktaf: 0, mod: ['N'], plesedan: null, kempyung: { derajat: 2, oktaf: 0 } }),
              ]),
              gatra([cell(n(6, 0, ['-'])), cell(n(5, 0, ['='])), cell(n(3, 0, ['-'])), cell(n(2, 0, ['P'], 6))]),
              gatra([
                cell(n(5, 0, ['-'])),
                cell(n(6, 0, ['='])),
                cell(n(5, 0, ['-'])),
                cell([n(3, 0, ['G', 'N']), { tipe: 'penanda', kode: 'ulang_tutup' }]),
              ]),
            ],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'B (Ngĕlìk) & Vokal Koor',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([cell(n(1, 0, ['-'])), cell(n(6, -1, ['='])), cell(n(1, 0, ['-'])), cell(n(2))]),
              gatra([cell(n(1, 0, ['-'])), cell(n(6, -1, ['='])), cell(n(3, -1, ['-'])), cell(n(5, -1, ['N']))]),
              gatra([cell(n(1, 0, ['-'])), cell(n(6, -1, ['='])), cell(n(1, 0, ['-'])), cell(n(2, 0, ['P'], 6))]),
              gatra([cell(n(1, 0, ['-'])), cell(n(6, -1, ['='])), cell(n(3, -1, ['-'])), cell(n(5, -1, ['N']))]),
            ],
          },
          {
            id: genId('ins'),
            jenis: 'vokal',
            label: 'Cakepan',
            gatra: [
              gatra([
                cell([sela(['J']), n(1, 0, ['J'])], 'Sa -'),
                cell(n(6, 0, ['Z']), 'li -'),
                cell([n(1, 0, ['J', 'X']), n(1, 0, ['K', 'Z']), n(2, 0, ['K', 'C'])], 'sìr'),
                cell(n(2), 'ki -'),
              ]),
              gatra([
                cell([sela(['J']), n(2, 0, ['J', 'K', 'Z']), n(3, 0, ['K', 'C'])], 'dung'),
                cell(n(1), 'ma -'),
                cell([n(1, 0, ['K', 'Z']), n(2, 0, ['K', 'X']), n(1, 0, ['K', 'X']), n(6, -1, ['K', 'C'])], 'ngung-'),
                cell(n(5, -1), 'kùng'),
              ]),
              gatra([
                cell([sela(['J']), n(1, 0, ['J'])], 'Wah -'),
                cell(n(6, -1, ['Z']), 'ya -'),
                cell([n(1, 0, ['J', 'X']), n(1, 0, ['K', 'Z']), n(2, 0, ['K', 'C'])], 'nìng'),
                cell(n(2), 'gi -'),
              ]),
              gatra([
                cell([sela(['J']), n(2, 0, ['J', 'K', 'Z']), n(3, 0, ['K', 'C'])], 'tå'),
                cell(n(1), 'mè -'),
                cell([n(1, 0, ['K', 'Z']), n(2, 0, ['K', 'X']), n(1, 0, ['K', 'X']), n(6, -1, ['K', 'C'])], 'ngĕt -'),
                cell(n(5, -1), 'i'),
              ]),
            ],
          },
        ],
      },
    ],
    diperbarui: new Date().toISOString(),
  };
}

export function createPrabuMataramScore(): Score {
  return {
    id: 'preset-prabu-mataram',
    versi: 2,
    judul: 'Ladrang PRABU MATARAM',
    pengarang: 'Karaton Ngayogyakarta Hadiningrat',
    sumber: 'Petunjuk Teknis Font Kridhamardawa hlm. 21',
    notasi: 'ganda',
    inputAktif: 'kepatihan',
    laras: 'slendro',
    pathet: 'sanga',
    irama: 'I',
    nadaDasar: 'D4',
    tempo: 66,
    birama: '4/4',
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    nomorGatra: 'lanjut',
    cetakHitamPutih: true,
    bentukGendhing: {
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    bagian: [
      {
        id: genId('sec'),
        label: 'Buka',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([cell(n(1)), cell(n(2)), cell(n(1)), cell(n(6))]),
              gatra([cell(n(1)), cell(n(2)), cell(n(1)), cell(n(5))]),
              gatra([cell(n(1)), cell(n(2)), cell(n(1)), cell(n(6))]),
              gatra([cell(n(5)), cell(n(5)), cell(n(5)), cell(n(5, 0, ['G', 'N']))]),
            ],
          },
        ],
      },
      {
        id: genId('sec'),
        label: 'Dados',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([
                cell([{ tipe: 'penanda', kode: 'ulang_buka' }, n(1)]),
                cell(n(2, 0, ['='])),
                cell(n(1)),
                cell(n(6)),
              ]),
              gatra([cell(n(1)), cell(n(2, 0, ['='])), cell(n(1)), cell(n(5, 0, ['N']))]),
              gatra([cell(n(1)), cell(n(2, 0, ['='])), cell(n(1)), cell(n(6, 0, ['P']))]),
              gatra([cell(n(1)), cell(n(2, 0, ['='])), cell(n(1)), cell(n(5, 0, ['N']))]),
              gatra([cell(n(1)), cell(n(2, 0, ['='])), cell(n(1)), cell(n(6, 0, ['P']))]),
              gatra([cell(n(1)), cell(n(2, 0, ['='])), cell(n(1)), cell(n(5, 0, ['N']))]),
              gatra([
                cell(n(1)),
                cell(n(2, 0, ['='])),
                cell(n(1)),
                cell({ tipe: 'nada', derajat: 6, oktaf: 0, mod: ['P'], plesedan: null, kempyung: { derajat: 5, oktaf: 0 } }),
              ]),
              gatra([
                cell(n(1)),
                cell(n(2, 0, ['='])),
                cell(n(1)),
                cell([n(5, 0, ['G', 'N']), { tipe: 'penanda', kode: 'ulang_tutup' }]),
              ]),
            ],
          },
        ],
      },
    ],
    diperbarui: new Date().toISOString(),
  };
}

export function createSigramangsahScore(): Score {
  return {
    id: 'preset-sigramangsah',
    versi: 2,
    judul: 'Gěndhìng SIGRÅMANGSAH',
    pengarang: 'Kěndhangan Ladrang',
    sumber: 'Petunjuk Teknis Font Kridhamardawa hlm. 27',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'slendro',
    pathet: 'manyura',
    irama: 'I',
    nadaDasar: 'E4',
    tempo: 74,
    birama: '4/4',
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    nomorGatra: 'lanjut',
    cetakHitamPutih: true,
    bentukGendhing: {
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    bagian: [
      {
        id: genId('sec'),
        label: 'Låmbå',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([cell(sela()), cell(n(6, 0, ['='])), cell(sela()), cell(n(3))]),
              gatra([cell(sela()), cell(n(6, 0, ['='])), cell(sela()), cell(n(2, 0, ['N']))]),
              gatra([cell(sela()), cell(n(6, 0, ['='])), cell(sela()), cell(n(3, 0, ['P']))]),
              gatra([cell(sela()), cell(n(6, 0, ['='])), cell(sela()), cell(n(2, 0, ['N']))]),
            ],
          },
          {
            id: genId('ins'),
            jenis: 'bonangan',
            label: 'Bonangan',
            gatra: [
              gatra(
                [
                  cell([sela(), n(6, -1)], undefined, [sela(), sela()]),
                  cell([sela(), n(6, -1)], undefined, [sela(), n(6, 1)]),
                  cell([sela(), sela()], undefined, [sela(), n(3, -1)]),
                  cell([sela(), n(3, 1)], undefined, [sela(), n(3, -1)]),
                ],
                'Gĕmbyang Midak'
              ),
              gatra(
                [
                  cell([sela(), n(6, -1)], undefined, [sela(), sela()]),
                  cell([sela(), n(6, -1)], undefined, [sela(), n(6, 1)]),
                  cell([sela(), sela()], undefined, [sela(), n(2, -1)]),
                  cell([sela(), n(2, 1)], undefined, [sela(), n(2, -1)]),
                ],
                'Gĕmbyang Midak'
              ),
              gatra(
                [
                  cell([sela(), n(6, -1)], undefined, [sela(), sela()]),
                  cell([sela(), n(6, -1)], undefined, [sela(), n(6, 1)]),
                  cell([sela(), sela()], undefined, [sela(), n(3, -1)]),
                  cell([sela(), n(3, 1)], undefined, [sela(), n(3, -1)]),
                ],
                'Gĕmbyang Midak'
              ),
              gatra(
                [
                  cell([sela(), n(6, -1)], undefined, [sela(), sela()]),
                  cell([sela(), n(6, -1)], undefined, [sela(), n(6, 1)]),
                  cell([sela(), sela()], undefined, [sela(), n(2, -1)]),
                  cell([sela(), n(2, 1)], undefined, [sela(), n(2, -1)]),
                ],
                'Gĕmbyang Midak'
              ),
            ],
          },
        ],
      },
    ],
    diperbarui: new Date().toISOString(),
  };
}

export function createSriKatonScore(): Score {
  return {
    id: 'preset-sri-katon',
    versi: 2,
    judul: 'Ladrang SRI KATON MATARAM',
    pengarang: 'Rĕbaban Irama II',
    sumber: 'Petunjuk Teknis Font Kridhamardawa hlm. 26',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    pathet: 'barang',
    irama: 'II',
    nadaDasar: 'C4',
    tempo: 56,
    birama: '4/4',
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    nomorGatra: 'lanjut',
    cetakHitamPutih: true,
    bentukGendhing: {
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    bagian: [
      {
        id: genId('sec'),
        label: 'Irama II',
        irama: 'II',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [
              gatra([cell(n(5)), cell(n(6, 0, ['-'])), cell(n(5)), cell(n(3, 0, ['=']))]),
              gatra([cell(n(2)), cell(n(7, 0, ['-'])), cell(n(6)), cell(n(7))]),
              gatra([cell(n(3)), cell(n(5, 0, ['-'])), cell(n(6)), cell(n(5, 0, ['=']))]),
              gatra([cell(n(3)), cell(n(2, 0, ['-'])), cell(n(3)), cell(n(2, 0, ['N']))]),
            ],
          },
          {
            id: genId('ins'),
            jenis: 'rebaban',
            label: 'Rĕbaban',
            gatra: [
              gatra([
                cell(sela(), undefined, undefined, ''),
                cell([n(2, 0, ['KM', 'J']), n(3, 0, ['J'])], undefined, undefined, 'b'),
                cell(n(3, 0, ['KR']), undefined, undefined, 'c'),
                cell(n(2, 0, ['J']), undefined, undefined, 'c'),
              ]),
              gatra([
                cell([n(7, -1, ['KM', 'J']), n(2, 0, ['J'])], undefined, undefined, 'b'),
                cell(n(7, -1, ['KR']), undefined, undefined, 'a'),
                cell(n(2, 0, ['KM']), undefined, undefined, 'b'),
                cell(n(7, -1), undefined, undefined, 'a'),
              ]),
              gatra([
                cell(n(2, 0, ['KM']), undefined, undefined, 'b'),
                cell(n(7, -1, ['KR']), undefined, undefined, 'a'),
                cell([n(2, 0, ['KM', 'K']), n(3, 0, ['K'])], undefined, undefined, 'b'),
                cell(n(3, 0, ['KR']), undefined, undefined, 'c'),
              ]),
              gatra([
                cell(n(2), undefined, undefined, 'b'),
                cell([n(2, 0, ['KM', 'K']), n(3, 0, ['K']), n(2, 0, ['J'])], undefined, undefined, 'b c a'),
                cell(n(2, 0, ['KR']), undefined, undefined, 'a'),
                cell(sela(), undefined, undefined, ''),
              ]),
            ],
          },
        ],
      },
    ],
    diperbarui: new Date().toISOString(),
  };
}

export const BUILTIN_PRESETS: Array<{
  id: string;
  nama: string;
  subjudul: string;
  kategori: 'templat' | 'contoh';
  laras?: 'slendro' | 'pelog';
  create: () => Score;
}> = [
  {
    id: 'template-kosong',
    nama: 'Partitur Kosong',
    subjudul: 'Buka 4 gatra siap ketik · Kepatihan',
    kategori: 'templat',
    create: createBlankScore,
  },
  {
    id: 'template-ladrang',
    nama: 'Templat Ladrang',
    subjudul: 'Struktur Buka + Umpak 8 gatra · Sléndro Sångå',
    kategori: 'templat',
    laras: 'slendro',
    create: createTemplateLadrang,
  },
  {
    id: 'template-ketawang',
    nama: 'Templat Ketawang',
    subjudul: 'Struktur Buka + Dados 4 gatra · Pélog Ěněm',
    kategori: 'templat',
    laras: 'pelog',
    create: createTemplateKetawang,
  },
  {
    id: 'template-lancaran',
    nama: 'Templat Lancaran',
    subjudul: 'Struktur Buka + Låmbå gerak cepat · Sléndro Manyurå',
    kategori: 'templat',
    laras: 'slendro',
    create: createTemplateLancaran,
  },
  {
    id: 'preset-raja-manggala',
    nama: 'Ladrang Råjå Manggålå',
    subjudul: 'Contoh Pélog Pathet Ěněm · Balungan & Vokal Koor (hlm. 19)',
    kategori: 'contoh',
    laras: 'pelog',
    create: createRajaManggalaScore,
  },
  {
    id: 'preset-prabu-mataram',
    nama: 'Ladrang Prabu Mataram',
    subjudul: 'Contoh Sléndro Pathet Sångå · Mode Ganda (hlm. 21)',
    kategori: 'contoh',
    laras: 'slendro',
    create: createPrabuMataramScore,
  },
  {
    id: 'preset-sigramangsah',
    nama: 'Gěndhìng Sigråmangsah',
    subjudul: 'Contoh Sléndro Pathet Manyurå · Balungan & Bonangan (hlm. 27)',
    kategori: 'contoh',
    laras: 'slendro',
    create: createSigramangsahScore,
  },
  {
    id: 'preset-sri-katon',
    nama: 'Ladrang Sri Katon Mataram',
    subjudul: 'Contoh Pélog Pathet Barang · Balungan & Rĕbaban (hlm. 26)',
    kategori: 'contoh',
    laras: 'pelog',
    create: createSriKatonScore,
  },
];
