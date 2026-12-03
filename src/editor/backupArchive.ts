import { migrateAndValidateScoreJson } from '../model/migration';
import {
  EditorPreferences,
  MotifItem,
  PerangkatProfile,
  Score,
  ScoreVersionSnapshot,
  TuningMap,
} from '../model/types';
import {
  clearSavedFontsFromDb,
  loadSavedFontsFromDb,
  registerFontBufferInBrowser,
  saveFontRecordToDb,
  StoredFontRecord,
  validateFontBinary,
} from '../notasi/fontLoader';
import { SavedMacro } from './macros';
import { idbClearProjects, idbLoadAllProjects, idbPutProject, idbSetKv } from './localDb';
import {
  clearGuestProjects,
  DEFAULT_FLOATING_PAD_STATE,
  DEFAULT_PREFERENCES,
  FloatingPadState,
  getLastActiveProjectId,
  loadFloatingPadState,
  loadPerangkatProfiles,
  loadSavedMotifs,
  loadSavedPreferences,
  loadSavedProjects,
  loadSavedTuning,
  loadScoreSnapshots,
  loadSymbolFavorites,
  saveFloatingPadState,
  saveMotifs,
  savePerangkatProfiles,
  savePreferences,
  saveProjectList,
  saveSymbolFavorites,
  saveTuning,
} from './storage';

export const BACKUP_ARCHIVE_FORMAT = 'laras-etam-backup-v1' as const;
const MACROS_STORAGE_KEY = 'tamu:laras_etam_macros_v3';
const PINNED_STORAGE_KEY = 'tamu:laras_etam_pinned_v3';
const SNAPSHOTS_KEY = 'tamu:laras_etam_snapshots_v3';
const ACTIVE_ID_KEY = 'tamu:laras_etam_active_id_v3';

export interface SerializedFontBackup {
  key: 'regular' | 'bold';
  fileName: string;
  weight: '400' | '700';
  sizeBytes: number;
  updatedAt: string;
  base64: string;
}

export interface LarasEtamBackupArchive {
  format: typeof BACKUP_ARCHIVE_FORMAT;
  exportedAt: string;
  appVersion: string;
  activeProjectId: string | null;
  projects: Score[];
  preferences: EditorPreferences;
  tuning: TuningMap;
  perangkat: PerangkatProfile[];
  motifs: MotifItem[];
  snapshots: ScoreVersionSnapshot[];
  favorites: string[];
  floatingPad: FloatingPadState;
  macros: SavedMacro[];
  pinnedActions: string[];
  fonts: SerializedFontBackup[];
}

export interface BackupArchiveSummary {
  exportedAt: string;
  projectCount: number;
  motifCount: number;
  snapshotCount: number;
  perangkatCount: number;
  fontCount: number;
  invalidProjectCount: number;
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (typeof btoa === 'function') {
    const chunkSize = 0x8000;
    const chunks: string[] = [];
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const sub = bytes.subarray(i, i + chunkSize);
      chunks.push(String.fromCharCode(...sub));
    }
    return btoa(chunks.join(''));
  }
  return Buffer.from(bytes).toString('base64');
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  if (typeof atob === 'function') {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }
  const buf = Buffer.from(base64, 'base64');
  const bytes = new Uint8Array(buf.length);
  bytes.set(buf);
  return bytes.buffer;
}

function readLocalMacrosSafe(): SavedMacro[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MACROS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedMacro[]) : [];
  } catch {
    return [];
  }
}

function writeLocalMacrosSafe(macros: SavedMacro[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MACROS_STORAGE_KEY, JSON.stringify(macros));
    }
  } catch {
    // Abaikan jika kuota terbatas
  }
  void idbSetKv(MACROS_STORAGE_KEY, macros);
}

function readLocalPinnedSafe(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return ['undo', 'redo', 'gatra', 'mixer'];
    }
    const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return ['undo', 'redo', 'gatra', 'mixer'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ['undo', 'redo', 'gatra', 'mixer'];
  } catch {
    return ['undo', 'redo', 'gatra', 'mixer'];
  }
}

function writeLocalPinnedSafe(pinned: string[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinned));
    }
  } catch {
    // Abaikan
  }
  void idbSetKv(PINNED_STORAGE_KEY, pinned);
}

function writeAllSnapshots(list: ScoreVersionSnapshot[]): void {
  const capped = list.slice(0, 120);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(capped));
    }
  } catch {
    // Abaikan
  }
  void idbSetKv(SNAPSHOTS_KEY, capped);
}

export async function collectFullWorkspaceBackup(): Promise<LarasEtamBackupArchive> {
  const [idbProjects, fontRecords] = await Promise.all([
    idbLoadAllProjects(),
    loadSavedFontsFromDb(),
  ]);
  const syncProjects = loadSavedProjects();

  const mergedMap = new Map<string, Score>();
  for (const p of syncProjects) mergedMap.set(p.id, p);
  for (const p of idbProjects) mergedMap.set(p.id, p);
  const allProjects = Array.from(mergedMap.values()).sort((a, b) =>
    (b.diperbarui ?? '').localeCompare(a.diperbarui ?? '')
  );

  const serializedFonts: SerializedFontBackup[] = fontRecords.map((f) => ({
    key: f.key,
    fileName: f.fileName,
    weight: f.weight,
    sizeBytes: f.sizeBytes,
    updatedAt: f.updatedAt,
    base64: arrayBufferToBase64(f.buffer),
  }));

  return {
    format: BACKUP_ARCHIVE_FORMAT,
    exportedAt: new Date().toISOString(),
    appVersion: '3.0',
    activeProjectId: getLastActiveProjectId(),
    projects: allProjects,
    preferences: loadSavedPreferences(),
    tuning: loadSavedTuning(),
    perangkat: loadPerangkatProfiles(),
    motifs: loadSavedMotifs(),
    snapshots: loadScoreSnapshots(),
    favorites: loadSymbolFavorites(),
    floatingPad: loadFloatingPadState(),
    macros: readLocalMacrosSafe(),
    pinnedActions: readLocalPinnedSafe(),
    fonts: serializedFonts,
  };
}

export async function saveBackupArchiveToComputer(
  archive: LarasEtamBackupArchive
): Promise<{ fileName: string; cancelled?: boolean }> {
  const dateTag = archive.exportedAt.slice(0, 10) || 'terbaru';
  const suggestedName = `laras-etam-cadangan-${dateTag}.json`;
  const jsonText = JSON.stringify(archive, null, 2);

  if (typeof window === 'undefined') {
    return { fileName: suggestedName };
  }

  const win = window as unknown as {
    showSaveFilePicker?: (opts: unknown) => Promise<{
      name?: string;
      createWritable: () => Promise<{ write: (s: string) => Promise<void>; close: () => Promise<void> }>;
    }>;
  };

  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: 'Arsip Cadangan Lengkap Laras Etam (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      return { fileName: handle.name || suggestedName };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return { fileName: suggestedName, cancelled: true };
      }
      // Fallback ke unduhan standar
    }
  }

  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fileName: suggestedName };
}

export function parseAndValidateBackupArchive(
  jsonText: string
):
  | { ok: true; archive: LarasEtamBackupArchive; summary: BackupArchiveSummary }
  | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: 'Berkas bukan JSON yang valid atau rusak saat diunduh.',
    };
  }

  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Struktur berkas cadangan tidak dikenali.' };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.format !== BACKUP_ARCHIVE_FORMAT) {
    return {
      ok: false,
      error:
        'Berkas ini bukan arsip cadangan lengkap Laras Etam (format laras-etam-backup-v1). Untuk membuka satu partitur saja, gunakan "Buka File Komputer (.json)".',
    };
  }

  if (!Array.isArray(obj.projects)) {
    return { ok: false, error: 'Daftar partitur di dalam berkas cadangan tidak valid.' };
  }

  const validProjects: Score[] = [];
  let invalidProjectCount = 0;
  for (const item of obj.projects) {
    const check = migrateAndValidateScoreJson(item);
    if (check.ok) {
      validProjects.push(check.score);
    } else {
      invalidProjectCount += 1;
    }
  }

  if (obj.projects.length > 0 && validProjects.length === 0) {
    return {
      ok: false,
      error: 'Seluruh data partitur di dalam berkas cadangan gagal melewati validasi skema.',
    };
  }

  const validFonts: SerializedFontBackup[] = [];
  if (Array.isArray(obj.fonts)) {
    for (const fItem of obj.fonts) {
      if (!fItem || typeof fItem !== 'object') continue;
      const f = fItem as Partial<SerializedFontBackup>;
      if (
        (f.key === 'regular' || f.key === 'bold') &&
        (f.weight === '400' || f.weight === '700') &&
        typeof f.fileName === 'string' &&
        typeof f.base64 === 'string' &&
        f.base64.length > 0
      ) {
        try {
          const buf = base64ToArrayBuffer(f.base64);
          const fontCheck = validateFontBinary(f.fileName, buf);
          if (fontCheck.ok) {
            validFonts.push({
              key: f.key,
              fileName: f.fileName,
              weight: f.weight,
              sizeBytes: buf.byteLength,
              updatedAt: typeof f.updatedAt === 'string' ? f.updatedAt : new Date().toISOString(),
              base64: f.base64,
            });
          }
        } catch {
          // Abaikan font base64 yang korup
        }
      }
    }
  }

  const prefsRaw = (obj.preferences && typeof obj.preferences === 'object'
    ? obj.preferences
    : {}) as Partial<EditorPreferences>;

  const prefs: EditorPreferences = {
    ...DEFAULT_PREFERENCES,
    ...prefsRaw,
    kamusPemutaran: {
      ...DEFAULT_PREFERENCES.kamusPemutaran,
      ...(prefsRaw.kamusPemutaran ?? {}),
    },
    pintasan: {
      ...DEFAULT_PREFERENCES.pintasan,
      ...(prefsRaw.pintasan ?? {}),
    },
  };

  const tuning =
    obj.tuning &&
    typeof obj.tuning === 'object' &&
    'slendro' in obj.tuning &&
    'pelog' in obj.tuning
      ? (obj.tuning as TuningMap)
      : loadSavedTuning();

  const perangkat = Array.isArray(obj.perangkat)
    ? (obj.perangkat as PerangkatProfile[])
    : loadPerangkatProfiles();

  const motifs = Array.isArray(obj.motifs) ? (obj.motifs as MotifItem[]) : [];
  const snapshots = Array.isArray(obj.snapshots)
    ? (obj.snapshots as ScoreVersionSnapshot[])
    : [];
  const favorites = Array.isArray(obj.favorites)
    ? (obj.favorites.filter((x): x is string => typeof x === 'string'))
    : loadSymbolFavorites();

  const fpRaw = (obj.floatingPad && typeof obj.floatingPad === 'object'
    ? obj.floatingPad
    : {}) as Partial<FloatingPadState>;
  const floatingPad: FloatingPadState = {
    x: typeof fpRaw.x === 'number' ? fpRaw.x : DEFAULT_FLOATING_PAD_STATE.x,
    y: typeof fpRaw.y === 'number' ? fpRaw.y : DEFAULT_FLOATING_PAD_STATE.y,
    minimized: Boolean(fpRaw.minimized),
    tab: fpRaw.tab ?? DEFAULT_FLOATING_PAD_STATE.tab,
    isOpen: Boolean(fpRaw.isOpen),
  };

  const macros = Array.isArray(obj.macros) ? (obj.macros as SavedMacro[]) : [];
  const pinnedActions = Array.isArray(obj.pinnedActions)
    ? (obj.pinnedActions.filter((x): x is string => typeof x === 'string'))
    : ['undo', 'redo', 'gatra', 'mixer'];

  const exportedAt =
    typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString();

  const archive: LarasEtamBackupArchive = {
    format: BACKUP_ARCHIVE_FORMAT,
    exportedAt,
    appVersion: typeof obj.appVersion === 'string' ? obj.appVersion : '3.0',
    activeProjectId: typeof obj.activeProjectId === 'string' ? obj.activeProjectId : null,
    projects: validProjects,
    preferences: prefs,
    tuning,
    perangkat,
    motifs,
    snapshots,
    favorites,
    floatingPad,
    macros,
    pinnedActions,
    fonts: validFonts,
  };

  return {
    ok: true,
    archive,
    summary: {
      exportedAt,
      projectCount: validProjects.length,
      motifCount: motifs.length,
      snapshotCount: snapshots.length,
      perangkatCount: perangkat.length,
      fontCount: validFonts.length,
      invalidProjectCount,
    },
  };
}

export interface RestoreWorkspaceResult {
  projects: Score[];
  activeScore: Score | null;
  preferences: EditorPreferences;
  tuning: TuningMap;
  perangkat: PerangkatProfile[];
  motifs: MotifItem[];
  snapshots: ScoreVersionSnapshot[];
  favorites: string[];
  floatingPad: FloatingPadState;
  macros: SavedMacro[];
  pinnedActions: string[];
  fonts: StoredFontRecord[];
}

export async function restoreWorkspaceBackup(
  archive: LarasEtamBackupArchive,
  mode: 'merge' | 'replace'
): Promise<RestoreWorkspaceResult> {
  let finalProjects: Score[];
  let finalPerangkat: PerangkatProfile[];
  let finalMotifs: MotifItem[];
  let finalSnapshots: ScoreVersionSnapshot[];
  let finalFavorites: string[];
  let finalMacros: SavedMacro[];
  let finalPinned: string[];
  let finalPrefs: EditorPreferences;
  let finalTuning: TuningMap;
  let finalFloatingPad: FloatingPadState;

  if (mode === 'replace') {
    clearGuestProjects();
    await idbClearProjects();
    await clearSavedFontsFromDb().catch(() => undefined);

    finalProjects = archive.projects;
    finalPerangkat = archive.perangkat;
    finalMotifs = archive.motifs;
    finalSnapshots = archive.snapshots;
    finalFavorites = archive.favorites;
    finalMacros = archive.macros;
    finalPinned = archive.pinnedActions;
    finalPrefs = archive.preferences;
    finalTuning = archive.tuning;
    finalFloatingPad = archive.floatingPad;
  } else {
    const existingIdb = await idbLoadAllProjects();
    const existingSync = loadSavedProjects();
    const projMap = new Map<string, Score>();
    for (const p of existingSync) projMap.set(p.id, p);
    for (const p of existingIdb) projMap.set(p.id, p);
    for (const p of archive.projects) {
      const prev = projMap.get(p.id);
      if (!prev || (p.diperbarui ?? '') >= (prev.diperbarui ?? '')) {
        projMap.set(p.id, p);
      }
    }
    finalProjects = Array.from(projMap.values()).sort((a, b) =>
      (b.diperbarui ?? '').localeCompare(a.diperbarui ?? '')
    );

    const perangkatMap = new Map<string, PerangkatProfile>();
    for (const item of loadPerangkatProfiles()) perangkatMap.set(item.id, item);
    for (const item of archive.perangkat) perangkatMap.set(item.id, item);
    finalPerangkat = Array.from(perangkatMap.values());

    const motifMap = new Map<string, MotifItem>();
    for (const m of loadSavedMotifs()) motifMap.set(m.id, m);
    for (const m of archive.motifs) motifMap.set(m.id, m);
    finalMotifs = Array.from(motifMap.values());

    const snapMap = new Map<string, ScoreVersionSnapshot>();
    for (const s of loadScoreSnapshots()) snapMap.set(s.id, s);
    for (const s of archive.snapshots) snapMap.set(s.id, s);
    finalSnapshots = Array.from(snapMap.values());

    finalFavorites = Array.from(new Set([...loadSymbolFavorites(), ...archive.favorites]));

    const macroMap = new Map<string, SavedMacro>();
    for (const m of readLocalMacrosSafe()) macroMap.set(m.id, m);
    for (const m of archive.macros) macroMap.set(m.id, m);
    finalMacros = Array.from(macroMap.values());

    finalPinned = Array.from(new Set([...readLocalPinnedSafe(), ...archive.pinnedActions]));
    finalPrefs = loadSavedPreferences();
    finalTuning = loadSavedTuning();
    finalFloatingPad = loadFloatingPadState();
  }

  saveProjectList(finalProjects);
  for (const proj of finalProjects) {
    await idbPutProject(proj);
  }

  savePreferences(finalPrefs);
  saveTuning(finalTuning);
  savePerangkatProfiles(finalPerangkat);
  saveMotifs(finalMotifs);
  writeAllSnapshots(finalSnapshots);
  saveSymbolFavorites(finalFavorites);
  saveFloatingPadState(finalFloatingPad);
  writeLocalMacrosSafe(finalMacros);
  writeLocalPinnedSafe(finalPinned);

  const activeTarget: Score | null =
    (archive.activeProjectId
      ? finalProjects.find((p) => p.id === archive.activeProjectId)
      : undefined) ??
    finalProjects[0] ??
    null;
  if (activeTarget) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(ACTIVE_ID_KEY, activeTarget.id);
      }
    } catch {
      // Abaikan
    }
    void idbSetKv(ACTIVE_ID_KEY, activeTarget.id);
  }

  // Pulihkan font Kridhamardawa dari cadangan
  const existingFonts = await loadSavedFontsFromDb();
  const existingKeys = new Set(existingFonts.map((f) => f.key));
  for (const sf of archive.fonts) {
    if (mode === 'merge' && existingKeys.has(sf.key)) {
      continue;
    }
    try {
      const buf = base64ToArrayBuffer(sf.base64);
      const record: StoredFontRecord = {
        key: sf.key,
        fileName: sf.fileName,
        weight: sf.weight,
        sizeBytes: buf.byteLength,
        updatedAt: sf.updatedAt,
        buffer: buf,
      };
      await saveFontRecordToDb(record);
      if (typeof FontFace !== 'undefined' && typeof document !== 'undefined') {
        await registerFontBufferInBrowser(buf.slice(0), sf.weight);
      }
    } catch {
      // Abaikan jika IndexedDB / FontFace tidak tersedia pada lingkungan uji
    }
  }

  const finalFonts = await loadSavedFontsFromDb();

  return {
    projects: finalProjects,
    activeScore: activeTarget,
    preferences: finalPrefs,
    tuning: finalTuning,
    perangkat: finalPerangkat,
    motifs: finalMotifs,
    snapshots: finalSnapshots,
    favorites: finalFavorites,
    floatingPad: finalFloatingPad,
    macros: finalMacros,
    pinnedActions: finalPinned,
    fonts: finalFonts,
  };
}
