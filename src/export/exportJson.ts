import { Score } from '../model/types';
import { migrateAndValidateScoreJson } from '../model/migration';
import { downloadTextFile } from './exportTxt';

export function exportScoreToJsonString(score: Score): string {
  return JSON.stringify(score, null, 2);
}

export function downloadScoreJson(score: Score): void {
  const slug = (score.judul || 'partitur')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  downloadTextFile(
    exportScoreToJsonString(score),
    `${slug || 'partitur'}.json`,
    'application/json;charset=utf-8'
  );
}

export function importScoreFromJsonString(jsonText: string): {
  ok: true;
  score: Score;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    return migrateAndValidateScoreJson(parsed);
  } catch {
    return {
      ok: false,
      error: 'Berkas bukan JSON yang valid atau rusak saat dibaca.',
    };
  }
}
