import { Score } from '../model/types';
import { exportScoreToJsonString, importScoreFromJsonString } from '../export/exportJson';

export interface FilePickerHandle {
  name?: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

interface WindowWithFS {
  showOpenFilePicker?: (opts?: unknown) => Promise<FilePickerHandle[]>;
  showSaveFilePicker?: (opts?: unknown) => Promise<FilePickerHandle>;
}

export function isFileSystemAccessSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as WindowWithFS;
  return typeof w.showOpenFilePicker === 'function' && typeof w.showSaveFilePicker === 'function';
}

function buildSuggestedFilename(score: Score): string {
  const slug = (score.judul || 'partitur')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${slug || 'partitur'}.json`;
}

export interface OpenLocalFileResult {
  score: Score;
  handle: FilePickerHandle | null;
  fileName: string;
}

export async function openLocalScoreFile(): Promise<OpenLocalFileResult | null> {
  if (typeof window === 'undefined') return null;

  if (isFileSystemAccessSupported()) {
    try {
      const w = window as unknown as WindowWithFS;
      const handles = await w.showOpenFilePicker!({
        multiple: false,
        types: [
          {
            description: 'Partitur Laras Etam (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const handle = handles[0];
      if (!handle) return null;
      const file = await handle.getFile();
      const text = await file.text();
      const res = importScoreFromJsonString(text);
      if (!res.ok) {
        throw new Error(res.error);
      }
      return {
        score: res.score,
        handle,
        fileName: handle.name || file.name,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return null;
      }
      if (err instanceof Error && err.message && !err.message.includes('showOpenFilePicker')) {
        throw err;
      }
    }
  }

  // Fallback Safari macOS / Firefox via input file tersembunyi
  return await new Promise<OpenLocalFileResult | null>((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.style.display = 'none';

    let settled = false;
    const cleanup = () => {
      if (input.parentNode) input.parentNode.removeChild(input);
    };

    input.addEventListener('change', async () => {
      if (settled) return;
      settled = true;
      const file = input.files?.[0];
      cleanup();
      if (!file) {
        resolve(null);
        return;
      }
      try {
        const text = await file.text();
        const res = importScoreFromJsonString(text);
        if (!res.ok) {
          reject(new Error(res.error));
          return;
        }
        resolve({
          score: res.score,
          handle: null,
          fileName: file.name,
        });
      } catch {
        reject(new Error('Gagal membaca berkas JSON dari komputer.'));
      }
    });

    window.addEventListener(
      'focus',
      () => {
        window.setTimeout(() => {
          if (!settled && (!input.files || input.files.length === 0)) {
            settled = true;
            cleanup();
            resolve(null);
          }
        }, 400);
      },
      { once: true }
    );

    document.body.appendChild(input);
    input.click();
  });
}

export interface SaveLocalFileResult {
  handle: FilePickerHandle | null;
  fileName: string;
  method: 'fs-handle' | 'download';
  cancelled?: boolean;
}

export async function saveScoreToLocalFile(
  score: Score,
  existingHandle?: FilePickerHandle | null,
  forcePromptNewFile = false
): Promise<SaveLocalFileResult> {
  const jsonText = exportScoreToJsonString(score);
  const suggestedName = buildSuggestedFilename(score);

  if (typeof window === 'undefined') {
    return { handle: null, fileName: suggestedName, method: 'download' };
  }

  if (existingHandle && !forcePromptNewFile) {
    try {
      const writable = await existingHandle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      return {
        handle: existingHandle,
        fileName: existingHandle.name || suggestedName,
        method: 'fs-handle',
      };
    } catch {
      // Jika izin handle kedaluwarsa, lanjut ke dialog Simpan Sebagai atau unduhan
    }
  }

  if (isFileSystemAccessSupported()) {
    try {
      const w = window as unknown as WindowWithFS;
      const handle = await w.showSaveFilePicker!({
        suggestedName,
        types: [
          {
            description: 'Partitur Laras Etam (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      return {
        handle,
        fileName: handle.name || suggestedName,
        method: 'fs-handle',
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          handle: existingHandle ?? null,
          fileName: existingHandle?.name || suggestedName,
          method: 'fs-handle',
          cancelled: true,
        };
      }
      // Fallback ke unduhan standar jika picker gagal karena kebijakan sandbox/iframe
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

  return {
    handle: null,
    fileName: suggestedName,
    method: 'download',
  };
}
