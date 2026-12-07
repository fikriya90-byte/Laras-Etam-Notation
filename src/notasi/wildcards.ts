import { EngravingRules, PageOrientation, PaperSize, Score } from '../model/types';

export interface HouseStyleConfig {
  schema: 'laras-etam-house-style-v1';
  nama: string;
  keterangan: string;
  gayaStaf: string;
  fontSizePt: number;
  jarakBarisPx: number;
  jarakSistemPx: number;
  gatraPerBaris: number;
  marginMm: number;
  kertas: PaperSize;
  orientasi: PageOrientation;
  cetakHitamPutih: boolean;
  aturanPenulisan: EngravingRules;
}

export const HOUSE_STYLE_PRESETS: HouseStyleConfig[] = [
  {
    schema: 'laras-etam-house-style-v1',
    nama: 'Standar Karaton',
    keterangan: 'Proporsi seimbang sesuai Petunjuk Teknis Kridhamardawa (4 gatra/baris, A4).',
    gayaStaf: 'standar',
    fontSizePt: 18,
    jarakBarisPx: 12,
    jarakSistemPx: 24,
    gatraPerBaris: 4,
    marginMm: 15,
    kertas: 'A4',
    orientasi: 'portrait',
    cetakHitamPutih: true,
    aturanPenulisan: {
      jarakMinimumSimbol: true,
      cegahTabrakanLirik: true,
      kunciKolotomikDalamKotak: true,
    },
  },
  {
    schema: 'laras-etam-house-style-v1',
    nama: 'Ringkas Padat (Buku Saku)',
    keterangan: 'Muat hingga 6 gatra per baris dengan jarak rapat untuk himpunan gĕndhìng.',
    gayaStaf: 'ringkas',
    fontSizePt: 15,
    jarakBarisPx: 8,
    jarakSistemPx: 16,
    gatraPerBaris: 6,
    marginMm: 11,
    kertas: 'A4',
    orientasi: 'portrait',
    cetakHitamPutih: true,
    aturanPenulisan: {
      jarakMinimumSimbol: true,
      cegahTabrakanLirik: true,
      kunciKolotomikDalamKotak: true,
    },
  },
  {
    schema: 'laras-etam-house-style-v1',
    nama: 'Cetak Panggung / Lanskap',
    keterangan: 'Teks not besar 21pt dan spasi lega untuk baca jarak jauh di panggung gamelan.',
    gayaStaf: 'cetak-besar',
    fontSizePt: 21,
    jarakBarisPx: 18,
    jarakSistemPx: 30,
    gatraPerBaris: 4,
    marginMm: 16,
    kertas: 'A4',
    orientasi: 'landscape',
    cetakHitamPutih: true,
    aturanPenulisan: {
      jarakMinimumSimbol: true,
      cegahTabrakanLirik: true,
      kunciKolotomikDalamKotak: true,
    },
  },
  {
    schema: 'laras-etam-house-style-v1',
    nama: 'Naskah Latihan Lebar',
    keterangan: 'Ruang lega antarbaris untuk catatan cakepan, jari rĕbab, dan koreksi guru.',
    gayaStaf: 'latihan',
    fontSizePt: 17,
    jarakBarisPx: 20,
    jarakSistemPx: 32,
    gatraPerBaris: 4,
    marginMm: 18,
    kertas: 'F4',
    orientasi: 'portrait',
    cetakHitamPutih: true,
    aturanPenulisan: {
      jarakMinimumSimbol: true,
      cegahTabrakanLirik: true,
      kunciKolotomikDalamKotak: true,
    },
  },
];

const PATHET_TEXT: Record<string, string> = {
  nem: 'Ěněm',
  sanga: 'Sångå',
  manyura: 'Manyurå',
  lima: 'Limå',
  barang: 'Barang',
  bem: 'Bĕm',
};

/**
 * Menyelesaikan wildcard metadata Sibelius-style ($Title, $Composer, $Laras, $Pathet, dll.).
 */
export function resolveScoreWildcards(
  input: string,
  score: Score,
  pageNum = 1,
  totalPages = 1
): string {
  if (!input || !input.includes('$')) return input;
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return input
    .replace(/\$Title/g, score.judul || 'Tanpa Judul')
    .replace(/\$Composer/g, score.pengarang || '-')
    .replace(/\$Source/g, score.sumber || '-')
    .replace(/\$Laras/g, score.laras === 'slendro' ? 'Sléndro' : 'Pélog')
    .replace(/\$Pathet/g, PATHET_TEXT[score.pathet] ?? score.pathet)
    .replace(/\$Irama/g, score.irama ? `Irama ${score.irama}` : 'Irama -')
    .replace(/\$NadaDasar/g, score.nadaDasar || 'C4')
    .replace(/\$PageNum/g, String(pageNum))
    .replace(/\$TotalPages/g, String(totalPages))
    .replace(/\$Date/g, dateStr);
}

export function extractHouseStyleFromScore(score: Score, nama = 'Gaya Kustom'): HouseStyleConfig {
  return {
    schema: 'laras-etam-house-style-v1',
    nama,
    keterangan: `Diekspor dari "${score.judul}"`,
    gayaStaf: score.gayaStaf ?? 'standar',
    fontSizePt: score.fontSizePt ?? 18,
    jarakBarisPx: score.jarakBarisPx ?? 12,
    jarakSistemPx: score.jarakSistemPx ?? 24,
    gatraPerBaris: score.gatraPerBaris ?? 4,
    marginMm: score.marginMm ?? 15,
    kertas: score.kertas ?? 'A4',
    orientasi: score.orientasi ?? 'portrait',
    cetakHitamPutih: score.cetakHitamPutih !== false,
    aturanPenulisan: {
      jarakMinimumSimbol: score.aturanPenulisan?.jarakMinimumSimbol !== false,
      cegahTabrakanLirik: score.aturanPenulisan?.cegahTabrakanLirik !== false,
      kunciKolotomikDalamKotak: score.aturanPenulisan?.kunciKolotomikDalamKotak !== false,
    },
  };
}

export function parseHouseStyleJson(raw: string): HouseStyleConfig | null {
  try {
    const parsed = JSON.parse(raw) as Partial<HouseStyleConfig>;
    if (!parsed || parsed.schema !== 'laras-etam-house-style-v1') return null;
    return {
      schema: 'laras-etam-house-style-v1',
      nama: typeof parsed.nama === 'string' ? parsed.nama : 'Gaya Impor',
      keterangan: typeof parsed.keterangan === 'string' ? parsed.keterangan : '',
      gayaStaf: typeof parsed.gayaStaf === 'string' ? parsed.gayaStaf : 'standar',
      fontSizePt: typeof parsed.fontSizePt === 'number' ? Math.max(12, Math.min(26, parsed.fontSizePt)) : 18,
      jarakBarisPx: typeof parsed.jarakBarisPx === 'number' ? Math.max(4, Math.min(40, parsed.jarakBarisPx)) : 12,
      jarakSistemPx: typeof parsed.jarakSistemPx === 'number' ? Math.max(8, Math.min(60, parsed.jarakSistemPx)) : 24,
      gatraPerBaris: typeof parsed.gatraPerBaris === 'number' ? Math.max(1, Math.min(8, parsed.gatraPerBaris)) : 4,
      marginMm: typeof parsed.marginMm === 'number' ? Math.max(5, Math.min(35, parsed.marginMm)) : 15,
      kertas: parsed.kertas === 'F4' || parsed.kertas === 'Letter' ? parsed.kertas : 'A4',
      orientasi: parsed.orientasi === 'landscape' ? 'landscape' : 'portrait',
      cetakHitamPutih: parsed.cetakHitamPutih !== false,
      aturanPenulisan: {
        jarakMinimumSimbol: parsed.aturanPenulisan?.jarakMinimumSimbol !== false,
        cegahTabrakanLirik: parsed.aturanPenulisan?.cegahTabrakanLirik !== false,
        kunciKolotomikDalamKotak: parsed.aturanPenulisan?.kunciKolotomikDalamKotak !== false,
      },
    };
  } catch {
    return null;
  }
}

export interface SnapshotDiffSummary {
  metadataChanges: string[];
  gatraDelta: number;
  changedCellCount: number;
  sectionDiffs: Array<{
    label: string;
    gatraNow: number;
    gatraSnap: number;
    changedCells: number;
  }>;
}

export function computeSnapshotDiff(current: Score, snapshot: Score): SnapshotDiffSummary {
  const metadataChanges: string[] = [];
  if (current.judul !== snapshot.judul) {
    metadataChanges.push(`Judul: "${snapshot.judul}" → "${current.judul}"`);
  }
  if (current.laras !== snapshot.laras || current.pathet !== snapshot.pathet) {
    metadataChanges.push(
      `Laras/Pathĕt: ${snapshot.laras} ${snapshot.pathet} → ${current.laras} ${current.pathet}`
    );
  }
  if (current.tempo !== snapshot.tempo) {
    metadataChanges.push(`Tempo: ${snapshot.tempo} → ${current.tempo} BPM`);
  }
  if (current.notasi !== snapshot.notasi) {
    metadataChanges.push(`Mode Notasi: ${snapshot.notasi} → ${current.notasi}`);
  }

  const maxSections = Math.max(current.bagian.length, snapshot.bagian.length);
  const sectionDiffs: SnapshotDiffSummary['sectionDiffs'] = [];
  let gatraDelta = 0;
  let changedCellCount = 0;

  for (let b = 0; b < maxSections; b += 1) {
    const curB = current.bagian[b];
    const snapB = snapshot.bagian[b];
    const gNow = curB?.instrumen[0]?.gatra.length ?? 0;
    const gSnap = snapB?.instrumen[0]?.gatra.length ?? 0;
    gatraDelta += gNow - gSnap;

    let secChanged = 0;
    const maxIns = Math.max(curB?.instrumen.length ?? 0, snapB?.instrumen.length ?? 0);
    for (let i = 0; i < maxIns; i += 1) {
      const curG = curB?.instrumen[i]?.gatra ?? [];
      const snapG = snapB?.instrumen[i]?.gatra ?? [];
      const maxG = Math.max(curG.length, snapG.length);
      for (let g = 0; g < maxG; g += 1) {
        const cCells = curG[g]?.sel ?? [];
        const sCells = snapG[g]?.sel ?? [];
        const maxS = Math.max(cCells.length, sCells.length);
        for (let s = 0; s < maxS; s += 1) {
          const left = cCells[s] ? JSON.stringify({ t: cCells[s].token, k: cCells[s].tanganKiri, l: cCells[s].lirik }) : '';
          const right = sCells[s] ? JSON.stringify({ t: sCells[s].token, k: sCells[s].tanganKiri, l: sCells[s].lirik }) : '';
          if (left !== right) {
            secChanged += 1;
          }
        }
      }
    }
    changedCellCount += secChanged;
    sectionDiffs.push({
      label: curB?.label ?? snapB?.label ?? `Bagian ${b + 1}`,
      gatraNow: gNow,
      gatraSnap: gSnap,
      changedCells: secChanged,
    });
  }

  return { metadataChanges, gatraDelta, changedCellCount, sectionDiffs };
}
