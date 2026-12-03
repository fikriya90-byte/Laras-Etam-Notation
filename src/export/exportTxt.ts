import { Score } from '../model/types';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import {
  tokenToGenericUnicode,
  tokenToKridhamardawaRaw,
} from '../notasi/conversion';

function buildHeaderLines(score: Score): string[] {
  return [
    `Judul: ${score.judul}`,
    `Pengarang: ${score.pengarang || '-'}`,
    `Sumber: ${score.sumber || '-'}`,
    `Laras: ${score.laras === 'slendro' ? 'Sléndro' : 'Pélog'}`,
    `Pathet: ${score.pathet}`,
    `Irama: ${score.irama || '-'}`,
    `Nada Dasar: 1 = ${score.nadaDasar}`,
    `Tempo: ${score.tempo} BPM | Birama: ${score.birama}`,
    '====================================================================',
    '',
  ];
}

export function generateKridhamardawaTxt(score: Score): string {
  const lines = buildHeaderLines(score);

  score.bagian.forEach((bagian) => {
    lines.push(`[${bagian.label}]${bagian.irama ? ` (Irama ${bagian.irama})` : ''}`);
    bagian.instrumen.forEach((ins) => {
      lines.push(`# ${ins.label || ins.jenis}`);
      const perBaris = Math.max(1, score.gatraPerBaris || 4);
      for (let i = 0; i < ins.gatra.length; i += perBaris) {
        const chunk = ins.gatra.slice(i, i + perBaris);
        const gatraStrings = chunk.map((g) =>
          g.sel
            .map((c) => c.token.map((t) => tokenToKridhamardawaRaw(t)).join(''))
            .join(' ')
        );
        lines.push(gatraStrings.join('   '));

        // Baris tangan kiri jika ada
        const hasKiri = chunk.some((g) => g.sel.some((c) => c.tanganKiri && c.tanganKiri.length > 0));
        if (hasKiri) {
          const kiriStrings = chunk.map((g) =>
            g.sel
              .map((c) => (c.tanganKiri ?? []).map((t) => tokenToKridhamardawaRaw(t)).join(''))
              .join(' ')
          );
          lines.push(kiriStrings.join('   '));
        }

        // Baris cakepan jika ada
        const hasLirik = chunk.some((g) => g.sel.some((c) => c.lirik));
        if (hasLirik) {
          const lirikStrings = chunk.map((g) => g.sel.map((c) => c.lirik || '·').join(' '));
          lines.push(lirikStrings.join('   '));
        }
      }
      lines.push('');
    });
  });

  lines.push('--------------------------------------------------------------------');
  lines.push('Catatan: Buka berkas ini dengan font Kridhamardawa (v1.0) agar simbol tampil semestinya.');
  lines.push(KRIDHAMARDAWA_CREDIT);

  return lines.join('\n');
}

export function generateGenericUnicodeTxt(score: Score): string {
  const lines = buildHeaderLines(score);

  score.bagian.forEach((bagian) => {
    lines.push(`[${bagian.label}]`);
    bagian.instrumen.forEach((ins) => {
      lines.push(`# ${ins.label || ins.jenis}`);
      const perBaris = Math.max(1, score.gatraPerBaris || 4);
      for (let i = 0; i < ins.gatra.length; i += perBaris) {
        const chunk = ins.gatra.slice(i, i + perBaris);
        const gatraStrings = chunk.map((g) =>
          g.sel
            .map((c) => c.token.map((t) => tokenToGenericUnicode(t)).join('') || '_')
            .join(' ')
        );
        lines.push(gatraStrings.join('  |  '));
      }
      lines.push('');
    });
  });

  lines.push('--------------------------------------------------------------------');
  lines.push('Catatan: Simbol Unicode generik (1̣, 2̇, ⌒, ⌣) mungkin tidak tampil seragam pada semua font sistem.');
  lines.push(KRIDHAMARDAWA_CREDIT);

  return lines.join('\n');
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
