export interface StoredFontRecord {
  key: 'regular' | 'bold';
  fileName: string;
  weight: '400' | '700';
  sizeBytes: number;
  updatedAt: string;
  buffer: ArrayBuffer;
}

const DB_NAME = 'laras_etam_fonts_v1';
const STORE_NAME = 'fonts';

function openFontDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia pada lingkungan ini.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB font.'));
  });
}

export function validateFontBinary(
  fileName: string,
  buffer: ArrayBuffer
): { ok: true; weight: '400' | '700'; warning?: string } | { ok: false; error: string } {
  const baseName = fileName.split('/').pop() ?? fileName;
  if (baseName.startsWith('._')) {
    return {
      ok: false,
      error: `Berkas "${baseName}" adalah metadata AppleDouble macOS (biasanya ~214 byte), bukan berkas font asli. Pilih berkas .ttf asli (sekitar 40–120 KB) tanpa awalan "._".`,
    };
  }

  if (buffer.byteLength < 4096) {
    return {
      ok: false,
      error: `Ukuran berkas "${baseName}" terlalu kecil (${buffer.byteLength} byte). Pastikan Anda memilih berkas TTF resmi Kridhamardawa, bukan file rusak atau metadata sistem.`,
    };
  }

  const bytes = new Uint8Array(buffer.slice(0, 4));
  const sigHex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const sigAscii = String.fromCharCode(...bytes);

  const isTtf = sigHex === '00010000' || sigAscii === 'true' || sigAscii === 'typ1';
  const isOtf = sigAscii === 'OTTO';
  const isWoff = sigAscii === 'wOFF' || sigAscii === 'wOF2';

  if (isWoff) {
    return {
      ok: false,
      error: `Berkas WOFF hasil konversi (${baseName}) memiliki tabel OS/2 tidak valid di Chromium (lihat catatan fontVerification). Gunakan berkas .TTF resmi Kridhamardawa.`,
    };
  }

  if (!isTtf && !isOtf) {
    return {
      ok: false,
      error: `Format berkas "${baseName}" tidak dikenali sebagai font TrueType/OpenType (.ttf / .otf).`,
    };
  }

  const weight: '400' | '700' = baseName.toLowerCase().includes('bold') ? '700' : '400';
  return { ok: true, weight };
}

export async function registerFontBufferInBrowser(
  buffer: ArrayBuffer,
  weight: '400' | '700'
): Promise<void> {
  const face = new FontFace('Kridhamardawa', buffer, { weight, style: 'normal' });
  const loaded = await face.load();
  document.fonts.add(loaded);
}

export async function saveFontRecordToDb(record: StoredFontRecord): Promise<void> {
  const db = await openFontDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Gagal menyimpan font ke IndexedDB.'));
  });
}

export async function loadSavedFontsFromDb(): Promise<StoredFontRecord[]> {
  try {
    const db = await openFontDb();
    return await new Promise<StoredFontRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredFontRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Gagal membaca font dari IndexedDB.'));
    });
  } catch {
    return [];
  }
}

export async function clearSavedFontsFromDb(): Promise<void> {
  const db = await openFontDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Gagal menghapus font dari IndexedDB.'));
  });
}

export async function installAndPersistKridhamardawaFile(file: File): Promise<StoredFontRecord> {
  const buffer = await file.arrayBuffer();
  const check = validateFontBinary(file.name, buffer);
  if (!check.ok) {
    throw new Error(check.error);
  }
  await registerFontBufferInBrowser(buffer.slice(0), check.weight);
  const key: 'regular' | 'bold' = check.weight === '700' ? 'bold' : 'regular';
  const record: StoredFontRecord = {
    key,
    fileName: file.name,
    weight: check.weight,
    sizeBytes: buffer.byteLength,
    updatedAt: new Date().toISOString(),
    buffer,
  };
  await saveFontRecordToDb(record);
  return record;
}
