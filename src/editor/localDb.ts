import { migrateAndValidateScoreJson } from '../model/migration';
import { Score } from '../model/types';

const DB_NAME = 'laras_etam_workspace_v1';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_KV = 'kv';

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openWorkspaceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('IndexedDB tidak tersedia pada lingkungan ini.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB.'));
  });
}

export async function idbPutProject(score: Score): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openWorkspaceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).put(score);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Tetap tangguh bila IndexedDB diblokir mode privat tertentu
  }
}

export async function idbDeleteProject(projectId: string): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openWorkspaceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).delete(projectId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Abaikan
  }
}

export async function idbClearProjects(): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openWorkspaceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Abaikan
  }
}

export async function idbLoadAllProjects(): Promise<Score[]> {
  if (!hasIndexedDb()) return [];
  try {
    const db = await openWorkspaceDb();
    const rawItems = await new Promise<unknown[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const req = tx.objectStore(STORE_PROJECTS).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
    const valid: Score[] = [];
    for (const item of rawItems) {
      const res = migrateAndValidateScoreJson(item);
      if (res.ok) valid.push(res.score);
    }
    valid.sort((a, b) => (b.diperbarui ?? '').localeCompare(a.diperbarui ?? ''));
    return valid;
  } catch {
    return [];
  }
}

export async function idbGetKv<T>(key: string): Promise<T | null> {
  if (!hasIndexedDb()) return null;
  try {
    const db = await openWorkspaceDb();
    const record = await new Promise<{ key: string; value: T } | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result as { key: string; value: T } | undefined);
      req.onerror = () => reject(req.error);
    });
    return record ? record.value : null;
  } catch {
    return null;
  }
}

export async function idbSetKv<T>(key: string, value: T): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openWorkspaceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Abaikan
  }
}
