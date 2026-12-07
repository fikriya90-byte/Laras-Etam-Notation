import React, { useState } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { Cell, Degree, Gatra, Laras, Score, Token } from '../model/types';
import { genId } from '../model/migration';
import { createBlankScore } from '../model/presets';

interface WorksheetModalProps {
  defaultLaras: Laras;
  onCreateWorksheet: (score: Score) => void;
  onClose: () => void;
}

type WorksheetKind = 'kolotomik' | 'baca_nada' | 'harga' | 'kendhang';

export const WorksheetModal: React.FC<WorksheetModalProps> = ({
  defaultLaras,
  onCreateWorksheet,
  onClose,
}) => {
  const [kind, setKind] = useState<WorksheetKind>('kolotomik');
  const [laras, setLaras] = useState<Laras>(defaultLaras);
  const [judul, setJudul] = useState('Lembar Latihan Karawitan');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);

  const makeCell = (tokens: Token[], lirik?: string): Cell => ({
    id: genId('sel'),
    token: tokens,
    ...(lirik ? { lirik } : {}),
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const base = createBlankScore();
    const scaleDegrees: Degree[] = laras === 'slendro' ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6, 7];

    const makePatternGatra = (idx: number, withKolotomik: boolean, withHarga: boolean): Gatra => {
      const pick = (offset: number): Degree => scaleDegrees[(idx + offset) % scaleDegrees.length];
      const d1 = pick(0);
      const d2 = pick(1);
      const d3 = pick(2);
      const d4 = pick(3);
      const modLast =
        !withKolotomik
          ? []
          : idx % 4 === 3
          ? (['G', 'N'] as const)
          : idx % 2 === 1
          ? (['N'] as const)
          : (['P'] as const);

      const sel: Cell[] = withHarga
        ? [
            makeCell([
              { tipe: 'nada', derajat: d1, oktaf: 0, mod: ['J'], plesedan: null },
              { tipe: 'nada', derajat: d2, oktaf: 0, mod: ['J'], plesedan: null },
            ]),
            makeCell([{ tipe: 'nada', derajat: d3, oktaf: 0, mod: [], plesedan: null }]),
            makeCell([
              { tipe: 'nada', derajat: d4, oktaf: 0, mod: ['K'], plesedan: null },
              { tipe: 'nada', derajat: d3, oktaf: 0, mod: ['K'], plesedan: null },
              { tipe: 'nada', derajat: d2, oktaf: 0, mod: ['K'], plesedan: null },
              { tipe: 'nada', derajat: d1, oktaf: 0, mod: ['K'], plesedan: null },
            ]),
            makeCell([{ tipe: 'nada', derajat: d2, oktaf: 0, mod: [...modLast], plesedan: null }]),
          ]
        : [
            makeCell([{ tipe: 'nada', derajat: d1, oktaf: 0, mod: [], plesedan: null }]),
            makeCell([{ tipe: 'nada', derajat: d2, oktaf: 0, mod: withKolotomik ? ['-'] : [], plesedan: null }]),
            makeCell([{ tipe: 'nada', derajat: d3, oktaf: 0, mod: [], plesedan: null }]),
            makeCell([{ tipe: 'nada', derajat: d4, oktaf: 0, mod: [...modLast], plesedan: null }]),
          ];

      return {
        id: genId('gtr'),
        sel,
        ...(idx === 0 ? { teksSistem: `Latihan ${kind === 'kolotomik' ? 'Tandai Kĕthùk, Kĕmpùl, Kĕnòng & Gòng' : kind === 'harga' ? 'Hitung Nilai Ketukan ½ & ¼' : 'Baca Notasi Kepatihan'}` } : {}),
      };
    };

    const questionGatras: Gatra[] =
      kind === 'kendhang'
        ? [
            {
              id: genId('gtr'),
              teksSistem: 'Isi ketukan kĕndhangan Ladrang (Dhah, Thùng, Tak, Lung)',
              sel: [
                makeCell([{ tipe: 'kendhang', kode: 'dhah_ageng' }]),
                makeCell([{ tipe: 'sela' }]),
                makeCell([{ tipe: 'kendhang', kode: 'tak' }]),
                makeCell([{ tipe: 'sela' }]),
              ],
            },
            {
              id: genId('gtr'),
              sel: [
                makeCell([{ tipe: 'kendhang', kode: 'thung' }]),
                makeCell([{ tipe: 'sela' }]),
                makeCell([{ tipe: 'kendhang', kode: 'lung' }]),
                makeCell([{ tipe: 'sela' }]),
              ],
            },
          ]
        : [0, 1, 2, 3].map((i) =>
            makePatternGatra(i, kind === 'baca_nada', kind === 'harga')
          );

    const sections: Score['bagian'] = [
      {
        id: genId('sec'),
        label: 'Soal Latihan',
        instrumen: [
          {
            id: genId('ins'),
            jenis: kind === 'kendhang' ? 'kendhangan' : 'balungan',
            gatra: questionGatras,
          },
        ],
      },
    ];

    if (includeAnswerKey && kind !== 'kendhang') {
      sections.push({
        id: genId('sec'),
        label: 'Kunci Jawaban (Guru)',
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [0, 1, 2, 3].map((i) => makePatternGatra(i, true, kind === 'harga')),
          },
        ],
      });
    }

    const finalScore: Score = {
      ...base,
      id: genId('score'),
      judul: judul.trim() || 'Lembar Latihan Karawitan',
      pengarang: 'Lembar Kerja Karawitan ($Laras · $Date)',
      sumber: 'Dibuat dengan Pembuat Lembar Latihan Laras Etam',
      laras,
      pathet: laras === 'slendro' ? 'sanga' : 'nem',
      bagian: sections,
      diperbarui: new Date().toISOString(),
    };

    onCreateWorksheet(finalScore);
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <form
        onSubmit={handleGenerate}
        className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-2xl w-full max-w-md p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
            <h2 className="font-display text-lg font-bold">Pembuat Lembar Latihan (Worksheet)</h2>
          </div>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block font-semibold mb-1">Judul Lembar Kerja</label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1.5"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Jenis Latihan</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as WorksheetKind)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1.5"
            >
              <option value="kolotomik">Menentukan Kolotomik (Ladrang)</option>
              <option value="baca_nada">Membaca Notasi Kepatihan</option>
              <option value="harga">Menghitung Nilai Ketukan (½ &amp; ¼)</option>
              <option value="kendhang">Pola Dasar Kĕndhangan Ladrang</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Laras</label>
            <select
              value={laras}
              onChange={(e) => setLaras(e.target.value as Laras)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1.5"
            >
              <option value="slendro">Sléndro</option>
              <option value="pelog">Pélog</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAnswerKey}
              onChange={(e) => setIncludeAnswerKey(e.target.checked)}
              className="accent-[#7A4A2B]"
            />
            <span>Sertakan bagian Kunci Jawaban di halaman akhir</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
          >
            Buat Lembar Latihan
          </button>
        </div>
      </form>
    </div>
  );
};
