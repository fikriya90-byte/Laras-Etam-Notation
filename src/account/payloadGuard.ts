import { Laras, NotationMode, Pathet, Score, Section } from '../model/types';

export const FIRESTORE_SAFE_DOC_BYTES = 700 * 1024; // 700 KB sesuai aturan pemecahan bagian

export interface SanitizedProjectPayload {
  judul: string;
  versi: number;
  notasi: NotationMode;
  laras: Laras;
  pathet: Pathet;
  isi: Score;
  chunkedBagian?: boolean;
  bagianIds?: string[];
}

const ALLOWED_NOTASI: NotationMode[] = ['angka', 'kepatihan', 'ganda'];
const ALLOWED_LARAS: Laras[] = ['slendro', 'pelog'];
const ALLOWED_PATHET: Pathet[] = ['nem', 'sanga', 'manyura', 'lima', 'barang', 'bem'];

/**
 * Menjaga ID dokumen sesuai aturan `isValidId` di firestore.rules (`^[a-zA-Z0-9_\-]+$`, max 128).
 */
export function sanitizeFirestoreId(rawId: string, fallbackPrefix = 'doc'): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

/**
 * Menghapus field `undefined` secara rekursif agar payload Firestore tidak ditolak SDK/Rules.
 */
export function stripUndefinedDeep<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return val;
}

/**
 * Memvalidasi & membatasi panjang judul, enum laras/pathet/notasi, serta mempersiapkan
 * pemecahan subkoleksi `bagian/` jika ukuran JSON melebihi 700 KB.
 */
export function sanitizeProjectForFirestore(input: {
  judul: string;
  versi: number;
  notasi: NotationMode | string;
  laras: Laras | string;
  pathet: Pathet | string;
  isi: Score;
}): SanitizedProjectPayload {
  const judul = (typeof input.judul === 'string' ? input.judul.trim() : '')
    .slice(0, 200) || 'Partitur Tanpa Judul';
  const versi =
    typeof input.versi === 'number' && Number.isFinite(input.versi)
      ? Math.max(1, Math.min(10, Math.round(input.versi)))
      : 2;
  const notasi: NotationMode = ALLOWED_NOTASI.includes(input.notasi as NotationMode)
    ? (input.notasi as NotationMode)
    : 'kepatihan';
  const laras: Laras = ALLOWED_LARAS.includes(input.laras as Laras)
    ? (input.laras as Laras)
    : 'pelog';
  let pathet: Pathet = ALLOWED_PATHET.includes(input.pathet as Pathet)
    ? (input.pathet as Pathet)
    : 'nem';

  if (laras === 'slendro' && !['nem', 'sanga', 'manyura'].includes(pathet)) {
    pathet = 'nem';
  }
  if (laras === 'pelog' && !['lima', 'nem', 'barang', 'bem'].includes(pathet)) {
    pathet = 'nem';
  }

  const cleanScore = stripUndefinedDeep<Score>({
    ...input.isi,
    judul,
    versi,
    notasi,
    laras,
    pathet,
  });

  const serializedBytes = new TextEncoder().encode(JSON.stringify(cleanScore)).byteLength;

  if (serializedBytes > FIRESTORE_SAFE_DOC_BYTES && Array.isArray(cleanScore.bagian) && cleanScore.bagian.length > 0) {
    const bagianIds = cleanScore.bagian.map((b, idx) =>
      sanitizeFirestoreId(b.id || `bagian-${idx}`, 'bag')
    );
    const trimmedScore: Score = {
      ...cleanScore,
      bagian: [],
    };
    return {
      judul,
      versi,
      notasi,
      laras,
      pathet,
      isi: trimmedScore,
      chunkedBagian: true,
      bagianIds: bagianIds.slice(0, 100),
    };
  }

  return {
    judul,
    versi,
    notasi,
    laras,
    pathet,
    isi: cleanScore,
    chunkedBagian: false,
  };
}

export function extractBagianChunksForFirestore(score: Score): Array<{
  bagianId: string;
  urutan: number;
  data: Section;
}> {
  return score.bagian.map((b, idx) => ({
    bagianId: sanitizeFirestoreId(b.id || `bagian-${idx}`, 'bag'),
    urutan: idx,
    data: stripUndefinedDeep(b),
  }));
}
