import {
  Cell,
  Degree,
  Gatra,
  Laras,
  ModifierCode,
  NoteToken,
  Score,
  Token,
  ValidationIssue,
} from './types';

export const SLENDRO_DEGREES: Degree[] = [1, 2, 3, 5, 6];
export const PELOG_DEGREES: Degree[] = [1, 2, 3, 4, 5, 6, 7];

export const KOLOTOMIK_MODS: ModifierCode[] = [
  'N',
  'P',
  '=',
  '-',
  'G',
  'S0',
  'S9',
  'SG',
  'SJ',
];

export function isDegreeAllowedInLaras(derajat: Degree, laras: Laras): boolean {
  if (laras === 'slendro') {
    return derajat !== 4 && derajat !== 7;
  }
  return true;
}

export function getTokenDurationBeats(token: Token): number {
  if (token.tipe === 'penanda' || token.tipe === 'teks') {
    return 0;
  }
  const mods = token.mod ?? [];
  if (mods.includes('U2')) return 0.0625;
  if (mods.includes('L')) return 0.125;
  if (mods.includes('K')) return 0.25;
  if (mods.includes('J')) return 0.5;
  return 1;
}

export function getCellDurationBeats(cell: Cell): number {
  if (cell.token.length === 0) return 0;
  let total = 0;
  for (const t of cell.token) {
    total += getTokenDurationBeats(t);
  }
  return total;
}

export function getGatraDurationBeats(gatra: Gatra): number {
  let total = 0;
  for (const sel of gatra.sel) {
    total += getCellDurationBeats(sel);
  }
  return Math.round(total * 1000) / 1000;
}

export function hasKolotomikMod(mods: ModifierCode[]): boolean {
  return mods.some((m) => KOLOTOMIK_MODS.includes(m));
}

/**
 * Validasi wajib v3 (F17.1):
 * 1. Nada di luar laras (Sléndro tidak boleh berisi derajat 4 atau 7) -> GALAT (blokir ekspor)
 * 2. Jumlah ketukan per gatra harus 4 -> PERINGATAN
 * 3. Simbol kolotomik pada sela -> PERINGATAN
 * 4. Label bagian kosong -> PERINGATAN
 * 5. Pengulangan [ dan ] tidak berpasangan -> PERINGATAN
 * 6. Lirik vokal tidak selaras (lirik ada di sel tanpa nada) -> PERINGATAN
 */
export function validateScore(score: Score): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  score.bagian.forEach((bagian, bagianIdx) => {
    const activeLaras = bagian.laras ?? score.laras;
    if (!bagian.label || !bagian.label.trim()) {
      issues.push({
        id: `label-kosong-${bagianIdx}`,
        tingkat: 'peringatan',
        pesan: `Bagian ke-${bagianIdx + 1} belum memiliki label bagian.`,
        lokasi: { bagianIdx, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan' },
      });
    }

    bagian.instrumen.forEach((instrumen, instrumenIdx) => {
      let repeatBalance = 0;
      const firstUnmatchedOpen: { loc: { gatraIdx: number; selIdx: number } | null } = {
        loc: null,
      };

      instrumen.gatra.forEach((gatra, gatraIdx) => {
        let hasAnyContent = false;
        gatra.sel.forEach((sel, selIdx) => {
          const checkTokens = (tokens: Token[], barisTangan: 'kanan' | 'kiri') => {
            tokens.forEach((tok) => {
              if (tok.tipe !== 'penanda' && tok.tipe !== 'teks') {
                hasAnyContent = true;
              }
              if (tok.tipe === 'penanda') {
                if (tok.kode === 'ulang_buka') {
                  if (repeatBalance === 0) {
                    firstUnmatchedOpen.loc = { gatraIdx, selIdx };
                  }
                  repeatBalance += 1;
                } else if (tok.kode === 'ulang_tutup') {
                  if (repeatBalance <= 0) {
                    issues.push({
                      id: `ulang-tutup-${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}`,
                      tingkat: 'peringatan',
                      pesan: `Tanda pengulangan tutup (]) di ${bagian.label} gatra ${gatraIdx + 1} tidak memiliki pasangan buka ([).`,
                      lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx, barisTangan },
                    });
                  } else {
                    repeatBalance -= 1;
                    if (repeatBalance === 0) firstUnmatchedOpen.loc = null;
                  }
                }
              } else if (tok.tipe === 'nada') {
                if (
                  activeLaras === 'slendro' &&
                  !isDegreeAllowedInLaras(tok.derajat, 'slendro')
                ) {
                  issues.push({
                    id: `slendro-${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}-${barisTangan}`,
                    tingkat: 'galat',
                    pesan: `Nada ${tok.derajat} tidak tersedia pada laras sléndro (${bagian.label}, gatra ${gatraIdx + 1}, ketukan ${selIdx + 1}).`,
                    lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx, barisTangan },
                  });
                }
                if (
                  tok.plesedan !== null &&
                  !tok.mod.includes('N') &&
                  !tok.mod.includes('P')
                ) {
                  issues.push({
                    id: `plesedan-${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}-${barisTangan}`,
                    tingkat: 'peringatan',
                    pesan: `Plèsèdan hanya berlaku pada kĕnòng (N) atau kĕmpùl (P).`,
                    lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx, barisTangan },
                  });
                }
              } else if (tok.tipe === 'sela' && tok.mod && hasKolotomikMod(tok.mod)) {
                issues.push({
                  id: `kolotomik-sela-${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}-${barisTangan}`,
                  tingkat: 'peringatan',
                  pesan: `Simbol kolotomik hanya boleh menempel pada nada, bukan pada sela (•) (${bagian.label} gatra ${gatraIdx + 1}).`,
                  lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx, barisTangan },
                });
              }
            });
          };

          checkTokens(sel.token, 'kanan');
          if (sel.tanganKiri) {
            checkTokens(sel.tanganKiri, 'kiri');
          }

          // F17.1: Cek keselarasan lirik vokal
          if (instrumen.jenis === 'vokal' && sel.lirik && sel.lirik.trim().length > 0) {
            const hasNote = sel.token.some((t) => t.tipe === 'nada');
            if (!hasNote) {
              issues.push({
                id: `lirik-tanpa-nada-${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}`,
                tingkat: 'peringatan',
                pesan: `Cakepan "${sel.lirik.trim()}" di ${bagian.label} gatra ${gatraIdx + 1} belum menempel pada nada.`,
                lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx, barisTangan: 'kanan' },
              });
            }
          }
        });

        if (hasAnyContent && instrumen.jenis !== 'kendhangan') {
          const beats = getGatraDurationBeats(gatra);
          if (beats > 0 && Math.abs(beats - 4) > 0.01) {
            issues.push({
              id: `ketukan-${bagianIdx}-${instrumenIdx}-${gatraIdx}`,
              tingkat: 'peringatan',
              pesan: `${bagian.label} (${instrumen.jenis}) gatra ${gatraIdx + 1}: jumlah ketukan ${beats} (seharusnya 4 ketukan).`,
              lokasi: { bagianIdx, instrumenIdx, gatraIdx, selIdx: 0, barisTangan: 'kanan' },
            });
          }
        }
      });

      if (repeatBalance > 0 && firstUnmatchedOpen.loc) {
        const openLoc = firstUnmatchedOpen.loc;
        issues.push({
          id: `ulang-buka-${bagianIdx}-${instrumenIdx}-${openLoc.gatraIdx}`,
          tingkat: 'peringatan',
          pesan: `Tanda pengulangan buka ([) di ${bagian.label} gatra ${openLoc.gatraIdx + 1} belum ditutup (]).`,
          lokasi: {
            bagianIdx,
            instrumenIdx,
            gatraIdx: openLoc.gatraIdx,
            selIdx: openLoc.selIdx,
            barisTangan: 'kanan',
          },
        });
      }
    });
  });

  return issues;
}

/**
 * Memindahkan simbol kolotomik yang menempel pada sela ke nada berikutnya dalam trek instrumen.
 */
export function relocateKolotomikFromSela(gatraList: Gatra[]): {
  gatra: Gatra[];
  relocatedCount: number;
} {
  let relocatedCount = 0;
  let pendingKolotomik: ModifierCode[] = [];

  const nextGatra = gatraList.map((g) => ({
    ...g,
    sel: g.sel.map((cell) => {
      const nextTokens = cell.token.map((tok): Token => {
        if (tok.tipe === 'sela' && tok.mod && hasKolotomikMod(tok.mod)) {
          const kolMods = tok.mod.filter((m) => KOLOTOMIK_MODS.includes(m));
          const otherMods = tok.mod.filter((m) => !KOLOTOMIK_MODS.includes(m));
          pendingKolotomik = [...pendingKolotomik, ...kolMods];
          relocatedCount += kolMods.length;
          return { ...tok, mod: otherMods };
        }
        if (tok.tipe === 'nada' && pendingKolotomik.length > 0) {
          const merged = Array.from(new Set([...pendingKolotomik, ...tok.mod]));
          pendingKolotomik = [];
          return { ...tok, mod: merged } as NoteToken;
        }
        return tok;
      });
      return { ...cell, token: nextTokens };
    }),
  }));

  return { gatra: nextGatra, relocatedCount };
}

/**
 * F07.7: Isi otomatis kolotomik pada instrumen balungan sesuai bentukGendhing
 * (gatraPerKenong, gatraPerKempul, gatraPerKethuk).
 */
export function autofillKolotomikByBentuk(score: Score): { score: Score; appliedCount: number } {
  const { gatraPerKenong, gatraPerKempul, gatraPerKethuk } = score.bentukGendhing;
  let appliedCount = 0;

  const nextBagian = score.bagian.map((bag) => ({
    ...bag,
    instrumen: bag.instrumen.map((ins) => {
      if (ins.jenis !== 'balungan') return ins;
      const totalGatra = ins.gatra.length;
      return {
        ...ins,
        gatra: ins.gatra.map((gtr, gIdx) => {
          const gNum = gIdx + 1;
          return {
            ...gtr,
            sel: gtr.sel.map((sel, sIdx) => {
              const nextTokens = sel.token.map((tok) => {
                if (tok.tipe !== 'nada') return tok;
                const mods = [...tok.mod];
                const addMod = (m: ModifierCode) => {
                  if (!mods.includes(m)) {
                    mods.push(m);
                    appliedCount += 1;
                  }
                };
                // Ketukan ke-2 (index 1) -> Kethuk tiap gatraPerKethuk
                if (sIdx === 1 && gatraPerKethuk > 0 && gNum % gatraPerKethuk === 0) {
                  addMod('=');
                }
                // Ketukan ke-1 / ke-3 (index 0 / 2) -> Kempyang ringan jika ketukan ke-4 kenong/kempul
                if ((sIdx === 0 || sIdx === 2) && gatraPerKethuk === 1) {
                  addMod('-');
                }
                // Ketukan ke-4 (index 3) -> Kenong / Kempul / Gong
                if (sIdx === gtr.sel.length - 1) {
                  if (gatraPerKenong > 0 && gNum % gatraPerKenong === 0) {
                    addMod('N');
                    if (gNum === totalGatra) {
                      addMod('G');
                    }
                  } else if (gatraPerKempul > 0 && gNum % gatraPerKempul === 0) {
                    addMod('P');
                  }
                }
                return { ...tok, mod: mods };
              });
              return { ...sel, token: nextTokens };
            }),
          };
        }),
      };
    }),
  }));

  return {
    score: { ...score, bagian: nextBagian },
    appliedCount,
  };
}

export function findDisallowedSlendroNotes(score: Score): Array<{
  bagianIdx: number;
  instrumenIdx: number;
  gatraIdx: number;
  selIdx: number;
  barisTangan: 'kanan' | 'kiri';
  derajat: 4 | 7;
}> {
  const found: Array<{
    bagianIdx: number;
    instrumenIdx: number;
    gatraIdx: number;
    selIdx: number;
    barisTangan: 'kanan' | 'kiri';
    derajat: 4 | 7;
  }> = [];

  score.bagian.forEach((b, bIdx) => {
    b.instrumen.forEach((ins, iIdx) => {
      ins.gatra.forEach((g, gIdx) => {
        g.sel.forEach((c, cIdx) => {
          c.token.forEach((t) => {
            if (t.tipe === 'nada' && (t.derajat === 4 || t.derajat === 7)) {
              found.push({
                bagianIdx: bIdx,
                instrumenIdx: iIdx,
                gatraIdx: gIdx,
                selIdx: cIdx,
                barisTangan: 'kanan',
                derajat: t.derajat,
              });
            }
          });
          c.tanganKiri?.forEach((t) => {
            if (t.tipe === 'nada' && (t.derajat === 4 || t.derajat === 7)) {
              found.push({
                bagianIdx: bIdx,
                instrumenIdx: iIdx,
                gatraIdx: gIdx,
                selIdx: cIdx,
                barisTangan: 'kiri',
                derajat: t.derajat,
              });
            }
          });
        });
      });
    });
  });

  return found;
}
