import { Score, Section } from '../model/types';
import { tokenToGenericUnicode } from '../notasi/conversion';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

function renderSectionPageToCanvas(
  score: Score,
  sections: Section[],
  pageNumber: number,
  totalPages: number
): HTMLCanvasElement {
  const isF4 = score.kertas === 'F4';
  const isLandscape = score.orientasi === 'landscape';
  const baseW = 1240;
  const baseH = isF4 ? 1900 : 1754;
  const width = isLandscape ? baseH : baseW;
  const height = isLandscape ? baseW : baseH;
  const paddingX = 76;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#1F1B16';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(score.judul || 'Partitur Kepatihan', width / 2, 82);

  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#6B6257';
  ctx.fillText(
    `Laras ${score.laras === 'slendro' ? 'Sléndro' : 'Pélog'} · Pathet ${score.pathet} · 1 = ${score.nadaDasar} · ${score.tempo} BPM`,
    width / 2,
    118
  );

  ctx.strokeStyle = '#DDD5C8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(paddingX, 140);
  ctx.lineTo(width - paddingX, 140);
  ctx.stroke();

  let y = 188;
  ctx.textAlign = 'left';

  for (const bagian of sections) {
    ctx.fillStyle = '#1F1B16';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(bagian.label, paddingX, y);
    y += 34;

    for (const ins of bagian.instrumen) {
      ctx.fillStyle = '#6B6257';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(ins.label || ins.jenis.toUpperCase(), paddingX, y);
      y += 30;

      const perRow = Math.max(1, score.gatraPerBaris || 4);
      const colW = (width - paddingX * 2) / perRow;

      for (let i = 0; i < ins.gatra.length; i += perRow) {
        const chunk = ins.gatra.slice(i, i + perRow);
        chunk.forEach((gtr, cIdx) => {
          const xStart = paddingX + cIdx * colW;
          const cellW = colW / Math.max(4, gtr.sel.length);
          ctx.fillStyle = '#1F1B16';
          ctx.font = '24px serif';
          gtr.sel.forEach((c, sIdx) => {
            const text = c.token.map((t) => tokenToGenericUnicode(t)).join('') || '•';
            ctx.fillText(text, xStart + sIdx * cellW + 8, y);
          });
        });
        y += 52;
      }
      y += 16;
    }
  }

  ctx.strokeStyle = '#DDD5C8';
  ctx.beginPath();
  ctx.moveTo(paddingX, height - 68);
  ctx.lineTo(width - paddingX, height - 68);
  ctx.stroke();

  ctx.fillStyle = '#6B6257';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(KRIDHAMARDAWA_CREDIT.slice(0, 125), paddingX, height - 42);
  ctx.textAlign = 'right';
  ctx.fillText(`Halaman ${pageNumber} / ${totalPages}`, width - paddingX, height - 42);

  return canvas;
}

/**
 * F15.1: Ekspor gambar PNG satu halaman per berkas dengan header, notasi, dan credit font.
 */
export function downloadScorePngPages(score: Score): number {
  const pages = score.bagian.length > 0 ? score.bagian : [];
  const slug = (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  pages.forEach((bagian, idx) => {
    const canvas = renderSectionPageToCanvas(score, [bagian], idx + 1, pages.length);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug || 'partitur'}-hal-${idx + 1}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  });

  return pages.length;
}

export function downloadScorePng(score: Score): void {
  downloadScorePngPages(score);
}
