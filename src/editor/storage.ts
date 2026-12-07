import {
  EditorPreferences,
  EditorShortcutMap,
  MotifItem,
  PerangkatProfile,
  PlaybackDictionaryConfig,
  Score,
  ScoreVersionSnapshot,
  TuningMap,
} from '../model/types';
import { migrateAndValidateScoreJson } from '../model/migration';
import { DEFAULT_TUNING, TUNING_PRESETS } from '../notasi/tuning';
import {
  idbClearProjects,
  idbDeleteProject,
  idbGetKv,
  idbLoadAllProjects,
  idbPutProject,
  idbSetKv,
} from './localDb';

const GUEST_PREFIX = 'tamu:';
const PROJECTS_KEY = `${GUEST_PREFIX}laras_etam_projects_v3`;
const LEGACY_PROJECTS_KEY = 'swarakepatihan_projects_v2';
const ACTIVE_ID_KEY = `${GUEST_PREFIX}laras_etam_active_id_v3`;
const TUNING_KEY = `${GUEST_PREFIX}laras_etam_tuning_v3`;
const PREFS_KEY = `${GUEST_PREFIX}laras_etam_prefs_v3`;
const MOTIFS_KEY = `${GUEST_PREFIX}laras_etam_motifs_v3`;
const FAVORITES_KEY = `${GUEST_PREFIX}laras_etam_symbol_favs_v3`;
const PERANGKAT_KEY = `${GUEST_PREFIX}laras_etam_perangkat_v3`;
const TOUR_KEY = `${GUEST_PREFIX}laras_etam_tour_done_v3`;
const SNAPSHOTS_KEY = `${GUEST_PREFIX}laras_etam_snapshots_v3`;
const FLOATING_PAD_KEY = `${GUEST_PREFIX}laras_etam_floating_pad_v1`;

export type FloatingPadTabId =
  | 'nada'
  | 'kolotomik'
  | 'kendhang'
  | 'vokal'
  | 'penanda'
  | 'transformasi';

export interface FloatingPadState {
  x: number;
  y: number;
  minimized: boolean;
  tab: FloatingPadTabId;
  isOpen: boolean;
}

export const DEFAULT_FLOATING_PAD_STATE: FloatingPadState = {
  x: 280,
  y: 120,
  minimized: false,
  tab: 'nada',
  isOpen: false,
};

// Cache sinkron di memori agar tetap berfungsi tanpa batas 5 MB localStorage & aman di Node test
let memoryProjectsCache: Score[] | null = null;
const memoryKvFallback = new Map<string, string>();

function readLocalStorageRaw(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key) ?? memoryKvFallback.get(key) ?? null;
    }
  } catch {
    // Fallback ke memori jika localStorage diblokir
  }
  return memoryKvFallback.get(key) ?? null;
}

function writeLocalStorageRaw(key: string, value: string): boolean {
  memoryKvFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch {
    // Abaikan jika kuota localStorage penuh; IndexedDB tetap menyimpan penuh
  }
  return false;
}

export const GUEST_MAX_PROJECTS = Number.POSITIVE_INFINITY;

export const DEFAULT_PLAYBACK_DICTIONARY: PlaybackDictionaryConfig = {
  andheganPauseMs: 900,
  diperlambatFactor: 1.15,
  dipercepatFactor: 0.88,
  suwukFadeMs: 200,
  iramaIIFactor: 1.35,
  iramaIIIFactor: 1.75,
  gregelCents: 35,
};

export const DEFAULT_SHORTCUTS: EditorShortcutMap = {
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Y',
  copy: 'Ctrl+C',
  cut: 'Ctrl+X',
  paste: 'Ctrl+V',
  selectAll: 'Ctrl+A',
  playPause: 'Shift+Space',
  stop: 'Escape',
  findReplace: 'Ctrl+F',
  gotoGatra: 'Ctrl+G',
  focusMode: 'F11',
  print: 'Ctrl+P',
  save: 'Ctrl+S',
};

export const DEFAULT_PREFERENCES: EditorPreferences = {
  notasiDefault: 'kepatihan',
  larasDefault: 'pelog',
  pathetDefault: 'nem',
  tempoDefault: 68,
  kertasDefault: 'A4',
  zoomDefault: 100,
  tema: 'light',
  layoutKeyboard: 'US',
  kualitasAudio: 'tinggi',
  aktifkanSs01: false,
  istirahatPanjangOtomatis: true,
  saatMulai: 'partiturTerakhir',
  tampilkanStatusBar: true,
  modeInputDurasi: 'durasiSebelumNada',
  pengingatLarasBaris: true,
  deskTexture: 'klasik',
  tampilkanPenandaTersembunyi: false,
  kamusPemutaran: DEFAULT_PLAYBACK_DICTIONARY,
  pintasan: DEFAULT_SHORTCUTS,
};

export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  quotaExceeded?: boolean;
  guestLimitReached?: boolean;
  error?: string;
}

export function loadSavedProjects(): Score[] {
  if (memoryProjectsCache !== null) {
    return memoryProjectsCache;
  }
  try {
    const raw =
      readLocalStorageRaw(PROJECTS_KEY) ?? readLocalStorageRaw(LEGACY_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: Score[] = [];
    for (const item of parsed) {
      const res = migrateAndValidateScoreJson(item);
      if (res.ok) {
        valid.push(res.score);
      }
    }
    memoryProjectsCache = valid;
    return valid;
  } catch {
    return [];
  }
}

export function saveProjectList(projects: Score[]): StorageResult<void> {
  memoryProjectsCache = projects;
  writeLocalStorageRaw(PROJECTS_KEY, JSON.stringify(projects));
  return { ok: true };
}

export function upsertProject(
  score: Score,
  _enforceGuestLimit = false
): StorageResult<Score[]> {
  const list = loadSavedProjects();
  const idx = list.findIndex((p) => p.id === score.id);
  const nextList =
    idx >= 0 ? list.map((p, i) => (i === idx ? score : p)) : [score, ...list];
  memoryProjectsCache = nextList;
  writeLocalStorageRaw(PROJECTS_KEY, JSON.stringify(nextList));
  writeLocalStorageRaw(ACTIVE_ID_KEY, score.id);

  // Simpan asinkron ke IndexedDB tanpa batas 5 MB
  void idbPutProject(score);
  void idbSetKv(ACTIVE_ID_KEY, score.id);

  return { ok: true, data: nextList };
}

export function deleteSavedProject(projectId: string): Score[] {
  const list = loadSavedProjects().filter((p) => p.id !== projectId);
  memoryProjectsCache = list;
  writeLocalStorageRaw(PROJECTS_KEY, JSON.stringify(list));
  void idbDeleteProject(projectId);
  return list;
}

export function clearGuestProjects(): void {
  memoryProjectsCache = [];
  memoryKvFallback.delete(PROJECTS_KEY);
  memoryKvFallback.delete(LEGACY_PROJECTS_KEY);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(PROJECTS_KEY);
      window.localStorage.removeItem(LEGACY_PROJECTS_KEY);
    }
  } catch {
    // Abaikan
  }
  void idbClearProjects();
}

export function getLastActiveProjectId(): string | null {
  return readLocalStorageRaw(ACTIVE_ID_KEY);
}

export function loadSavedTuning(): TuningMap {
  try {
    const raw = readLocalStorageRaw(TUNING_KEY);
    if (!raw) return DEFAULT_TUNING;
    const parsed = JSON.parse(raw) as TuningMap;
    if (parsed && parsed.slendro && parsed.pelog) {
      return parsed;
    }
    return DEFAULT_TUNING;
  } catch {
    return DEFAULT_TUNING;
  }
}

export function saveTuning(tuning: TuningMap): void {
  writeLocalStorageRaw(TUNING_KEY, JSON.stringify(tuning));
  void idbSetKv(TUNING_KEY, tuning);
}

export function loadSavedPreferences(): EditorPreferences {
  try {
    const raw = readLocalStorageRaw(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<EditorPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      kamusPemutaran: {
        ...DEFAULT_PLAYBACK_DICTIONARY,
        ...(parsed.kamusPemutaran ?? {}),
      },
      pintasan: { ...DEFAULT_SHORTCUTS, ...(parsed.pintasan ?? {}) },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function loadScoreSnapshots(scoreId?: string): ScoreVersionSnapshot[] {
  try {
    const raw = readLocalStorageRaw(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const all = parsed as ScoreVersionSnapshot[];
    return scoreId ? all.filter((s) => s.scoreId === scoreId) : all;
  } catch {
    return [];
  }
}

export function saveScoreSnapshot(snapshot: ScoreVersionSnapshot): ScoreVersionSnapshot[] {
  const existing = loadScoreSnapshots();
  const next = [snapshot, ...existing].slice(0, 60);
  writeLocalStorageRaw(SNAPSHOTS_KEY, JSON.stringify(next));
  void idbSetKv(SNAPSHOTS_KEY, next);
  return next.filter((s) => s.scoreId === snapshot.scoreId);
}

export function deleteScoreSnapshot(snapshotId: string, scoreId: string): ScoreVersionSnapshot[] {
  const next = loadScoreSnapshots().filter((s) => s.id !== snapshotId);
  writeLocalStorageRaw(SNAPSHOTS_KEY, JSON.stringify(next));
  void idbSetKv(SNAPSHOTS_KEY, next);
  return next.filter((s) => s.scoreId === scoreId);
}

export function savePreferences(prefs: EditorPreferences): void {
  writeLocalStorageRaw(PREFS_KEY, JSON.stringify(prefs));
  void idbSetKv(PREFS_KEY, prefs);
}

export function loadSavedTheme(): 'light' | 'dark' {
  return loadSavedPreferences().tema;
}

export function saveTheme(theme: 'light' | 'dark'): void {
  const prefs = loadSavedPreferences();
  savePreferences({ ...prefs, tema: theme });
}

export function loadSavedMotifs(): MotifItem[] {
  try {
    const raw = readLocalStorageRaw(MOTIFS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MotifItem[]) : [];
  } catch {
    return [];
  }
}

export function saveMotifs(motifs: MotifItem[]): void {
  writeLocalStorageRaw(MOTIFS_KEY, JSON.stringify(motifs));
  void idbSetKv(MOTIFS_KEY, motifs);
}

export function loadSymbolFavorites(): string[] {
  try {
    const raw = readLocalStorageRaw(FAVORITES_KEY);
    if (!raw) return ['N', 'P', 'G', 'J', 'K'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ['N', 'P', 'G'];
  } catch {
    return ['N', 'P', 'G'];
  }
}

export function saveSymbolFavorites(favs: string[]): void {
  writeLocalStorageRaw(FAVORITES_KEY, JSON.stringify(favs));
  void idbSetKv(FAVORITES_KEY, favs);
}

export function loadPerangkatProfiles(): PerangkatProfile[] {
  try {
    const raw = readLocalStorageRaw(PERANGKAT_KEY);
    if (!raw) {
      return TUNING_PRESETS.map((p) => ({
        id: p.id,
        nama: p.nama,
        keterangan: p.keterangan,
        tuning: p.tuning,
        soundMode: 'sintesis',
      }));
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as PerangkatProfile[])
      : TUNING_PRESETS.map((p) => ({ ...p, soundMode: 'sintesis' }));
  } catch {
    return TUNING_PRESETS.map((p) => ({ ...p, soundMode: 'sintesis' }));
  }
}

export function savePerangkatProfiles(list: PerangkatProfile[]): void {
  writeLocalStorageRaw(PERANGKAT_KEY, JSON.stringify(list));
  void idbSetKv(PERANGKAT_KEY, list);
}

export function loadFloatingPadState(): FloatingPadState {
  try {
    const raw = readLocalStorageRaw(FLOATING_PAD_KEY);
    if (!raw) return DEFAULT_FLOATING_PAD_STATE;
    const parsed = JSON.parse(raw) as Partial<FloatingPadState>;
    return {
      x: typeof parsed.x === 'number' ? parsed.x : DEFAULT_FLOATING_PAD_STATE.x,
      y: typeof parsed.y === 'number' ? parsed.y : DEFAULT_FLOATING_PAD_STATE.y,
      minimized: Boolean(parsed.minimized),
      tab: parsed.tab ?? 'nada',
      isOpen: Boolean(parsed.isOpen),
    };
  } catch {
    return DEFAULT_FLOATING_PAD_STATE;
  }
}

export function saveFloatingPadState(padState: FloatingPadState): void {
  writeLocalStorageRaw(FLOATING_PAD_KEY, JSON.stringify(padState));
  void idbSetKv(FLOATING_PAD_KEY, padState);
}

export function hasCompletedTour(): boolean {
  return readLocalStorageRaw(TOUR_KEY) === '1';
}

export function markTourCompleted(done = true): void {
  writeLocalStorageRaw(TOUR_KEY, done ? '1' : '0');
  void idbSetKv(TOUR_KEY, done ? '1' : '0');
}

export interface HydratedWorkspaceData {
  projects: Score[];
  prefs: EditorPreferences | null;
  tuning: TuningMap | null;
  motifs: MotifItem[] | null;
  favorites: string[] | null;
  perangkat: PerangkatProfile[] | null;
  snapshots: ScoreVersionSnapshot[] | null;
  floatingPad: FloatingPadState | null;
  activeId: string | null;
}

/**
 * Menghidrasi cache memori dan localStorage dari IndexedDB, sekaligus memigrasikan
 * data lama dari localStorage ke IndexedDB bila IndexedDB masih kosong.
 */
export async function hydrateWorkspaceFromIdb(): Promise<HydratedWorkspaceData> {
  const idbProjects = await idbLoadAllProjects();
  const lsProjects = loadSavedProjects();

  let mergedProjects = idbProjects;
  if (idbProjects.length === 0 && lsProjects.length > 0) {
    mergedProjects = lsProjects;
    for (const p of lsProjects) {
      await idbPutProject(p);
    }
  } else if (idbProjects.length > 0) {
    // Gabungkan jika ada proyek di localStorage yang belum sempat masuk ke IDB
    const byId = new Map<string, Score>();
    idbProjects.forEach((p) => byId.set(p.id, p));
    for (const lp of lsProjects) {
      if (!byId.has(lp.id)) {
        byId.set(lp.id, lp);
        await idbPutProject(lp);
      }
    }
    mergedProjects = Array.from(byId.values()).sort((a, b) =>
      (b.diperbarui ?? '').localeCompare(a.diperbarui ?? '')
    );
    memoryProjectsCache = mergedProjects;
    writeLocalStorageRaw(PROJECTS_KEY, JSON.stringify(mergedProjects));
  }

  const [prefs, tuning, motifs, favorites, perangkat, snapshots, floatingPad, activeId] =
    await Promise.all([
      idbGetKv<EditorPreferences>(PREFS_KEY),
      idbGetKv<TuningMap>(TUNING_KEY),
      idbGetKv<MotifItem[]>(MOTIFS_KEY),
      idbGetKv<string[]>(FAVORITES_KEY),
      idbGetKv<PerangkatProfile[]>(PERANGKAT_KEY),
      idbGetKv<ScoreVersionSnapshot[]>(SNAPSHOTS_KEY),
      idbGetKv<FloatingPadState>(FLOATING_PAD_KEY),
      idbGetKv<string>(ACTIVE_ID_KEY),
    ]);

  if (prefs) writeLocalStorageRaw(PREFS_KEY, JSON.stringify(prefs));
  else void idbSetKv(PREFS_KEY, loadSavedPreferences());

  if (tuning) writeLocalStorageRaw(TUNING_KEY, JSON.stringify(tuning));
  else void idbSetKv(TUNING_KEY, loadSavedTuning());

  if (motifs) writeLocalStorageRaw(MOTIFS_KEY, JSON.stringify(motifs));
  else if (loadSavedMotifs().length > 0) void idbSetKv(MOTIFS_KEY, loadSavedMotifs());

  if (favorites) writeLocalStorageRaw(FAVORITES_KEY, JSON.stringify(favorites));
  if (perangkat) writeLocalStorageRaw(PERANGKAT_KEY, JSON.stringify(perangkat));
  if (snapshots) writeLocalStorageRaw(SNAPSHOTS_KEY, JSON.stringify(snapshots));
  if (floatingPad) writeLocalStorageRaw(FLOATING_PAD_KEY, JSON.stringify(floatingPad));
  if (activeId) writeLocalStorageRaw(ACTIVE_ID_KEY, activeId);

  return {
    projects: mergedProjects,
    prefs,
    tuning,
    motifs,
    favorites,
    perangkat,
    snapshots,
    floatingPad,
    activeId,
  };
}
