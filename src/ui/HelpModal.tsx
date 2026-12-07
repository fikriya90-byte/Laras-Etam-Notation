import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  KENDHANG_META,
  KRIDHAMARDAWA_CREDIT,
  MODIFIER_META,
  PENANDA_META,
} from '../notasi/kridhamardawa';
import { KendhangCode, ModifierCode, PenandaCode } from '../model/types';
import { formatShortcutForOS } from '../notasi/platform';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'panduan' | 'tombol' | 'simbol' | 'credit'>('panduan');

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDD5C8] dark:border-[#3A342C] shrink-0">
          <h2 className="font-display text-2xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
            Bantuan, Daftar Simbol Kridhamardawa &amp; Credit
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bantuan"
            className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#6B6257]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-[#DDD5C8] dark:border-[#3A342C] flex gap-4 text-xs font-medium shrink-0 overflow-x-auto">
          {(
            [
              { id: 'panduan', label: 'Cara Penulisan' },
              { id: 'tombol', label: 'Tombol Keyboard' },
              { id: 'simbol', label: 'Daftar Simbol Lampiran A' },
              { id: 'credit', label: 'Credit & Lisensi Font' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`pb-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875] font-semibold'
                  : 'border-transparent text-[#6B6257] hover:text-[#1F1B16] dark:text-[#B5AB9C]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto text-xs leading-relaxed space-y-6 text-[#1F1B16] dark:text-[#F3EFE8]">
          {tab === 'panduan' && (
            <div className="space-y-5">
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold">
                  1. Urutan Penulisan Kolotomik &amp; Plèsèdan (hlm. 4–6)
                </h3>
                <p>
                  Simbol kolotomik selalu ditekan <strong>sebelum</strong> nada yang ditandai.
                  Contoh: tekan <kbd className="px-1.5 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">N</kbd> lalu{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">6</kbd> menghasilkan nada 6 dengan kĕnòng (⌒).
                  Untuk <strong>plèsèdan</strong>: tekan N/P lalu{' '}
                  <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">Shift+Q..U</kbd> lalu nada utama.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold">
                  2. Tanda Harga (½, ¼, ⅛ Ketukan, hlm. 7–8)
                </h3>
                <p>
                  Tekan <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">J</kbd> (½),{' '}
                  <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">K</kbd> (¼), atau{' '}
                  <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">L</kbd> (⅛) sebelum mengetik nada-nada dalam satu ketukan.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold">
                  3. Kempyùng &amp; Gĕmbyùng (hlm. 10–11)
                </h3>
                <p>
                  Ketik nada pertama (mis. <code className="font-mono-tabular">2</code>), tekan garis miring{' '}
                  <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">/</kbd>, lalu ketik nada kedua (mis.{' '}
                  <code className="font-mono-tabular">5</code>).
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold">
                  4. Mengubah Derajat Nada &amp; Navigasi Cepat (F01.3)
                </h3>
                <p>
                  Tekan <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">Panah Atas / Bawah</kbd> pada sel nada untuk
                  menaikkan/menurunkan nada mengikuti laras aktif. Gunakan{' '}
                  <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular">Alt+Panah Atas/Bawah</kbd> untuk berpindah baris.
                </p>
              </section>
            </div>
          )}

          {tab === 'tombol' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold mb-2">Mode Kepatihan Jawa</h3>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#DDD5C8] dark:border-[#3A342C] text-left">
                      <th className="py-1.5">Tombol</th>
                      <th className="py-1.5">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD5C8]/60 dark:divide-[#3A342C]/60">
                    <tr><td className="py-1.5 font-mono-tabular">1 – 7</td><td>Nada oktaf tengah (sesuai laras)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Shift+1 – Shift+7</td><td>Nada oktaf tinggi (titik atas)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Q, W, E, R, T, Y, U</td><td>Nada oktaf rendah 1–7 (titik bawah)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">8 lalu 7 / 9 lalu 7</td><td>Nada 7 alternatif rendah / tinggi</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">. (titik)</td><td>Sela (•)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">N, P, =, -, G</td><td>Kĕnòng, Kĕmpùl, Kĕthùk, Kĕmpyang, Gòng</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Shift+Q..U</td><td>Plèsèdan 1–7 setelah N/P</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">J, K, L</td><td>Tanda harga ½, ¼, ⅛ ketukan</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">/</td><td>Kempyung/gembyung</td></tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2">Mode Not Angka &amp; Editor Umum</h3>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#DDD5C8] dark:border-[#3A342C] text-left">
                      <th className="py-1.5">Tombol</th>
                      <th className="py-1.5">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD5C8]/60 dark:divide-[#3A342C]/60">
                    <tr><td className="py-1.5 font-mono-tabular">1 – 7</td><td>Nada derajat 1–7 (Not Angka)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">&apos; / ,</td><td>Naik / turun satu oktaf (Not Angka)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">- / 0</td><td>Perpanjangan (-) / Istirahat (0)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Panah Atas/Bawah</td><td>Ubah derajat nada dalam laras</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Alt+Panah')} Atas/Bawah</td><td>Pindah baris gatra</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Shift+Panah</td><td>Perluas seleksi</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Tab / {formatShortcutForOS('Ctrl+Enter')}</td><td>Sisipkan gatra baru</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Z')} / {formatShortcutForOS('Ctrl+Y')}</td><td>Undo / Redo (hingga 200 langkah)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+F')} / {formatShortcutForOS('Ctrl+G')}</td><td>Cari &amp; Ganti / Pergi ke Gatra</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+N')}</td><td>Quick Start / Partitur Baru</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+O')} / {formatShortcutForOS('Ctrl+S')} / {formatShortcutForOS('Ctrl+Shift+S')}</td><td>Buka / Simpan File Komputer (.json)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+B')} / {formatShortcutForOS('Ctrl+Shift+B')}</td><td>Tambah Gatra di Akhir / Setelah Aktif</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">Shift+P</td><td>Tampilan Panorama Mendatar</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Alt+K')} / {formatShortcutForOS('Ctrl+Alt+K')}</td><td>Buka / Tutup Papan Nada Floating (F7–F12)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Alt+N')}</td><td>Buka / Tutup Navigator Mini-Map</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Shift+I')}</td><td>Buka / Tutup Panel Inspektor</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Shift+E')}</td><td>Engraving Rules &amp; House Style</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Shift+H')}</td><td>Tampilkan / Sembunyikan Penanda Jangkar</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">{formatShortcutForOS('Ctrl+Shift+N')} / {formatShortcutForOS('Ctrl+0')}</td><td>Reset Spasi Manual / Zoom 100%</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">F7 – F12</td><td>Pindah Tab Papan Nada Floating (Nada..Transformasi)</td></tr>
                    <tr><td className="py-1.5 font-mono-tabular">F11</td><td>Mode Fokus Layar Penuh</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'simbol' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-2">
                  Kolotomik, Tanda Harga, Vokal &amp; Rĕbab (Lampiran A.2, A.4, A.5)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {(Object.keys(MODIFIER_META) as ModifierCode[]).map((code) => {
                    const m = MODIFIER_META[code];
                    return (
                      <div
                        key={code}
                        className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold mr-1.5">{m.simbolTeks}</span>
                          <span>{m.nama}</span>
                          <span className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                            hlm. {m.halaman} · {m.keterangan}
                          </span>
                        </div>
                        <kbd className="px-1.5 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular text-[10px] shrink-0">
                          {m.tombol}
                        </kbd>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2">
                  Penanda Struktur &amp; Lain-lain (Lampiran A.7, hlm. 13–14)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {(Object.keys(PENANDA_META) as PenandaCode[]).map((kode) => {
                    const p = PENANDA_META[kode];
                    return (
                      <div
                        key={kode}
                        className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold mr-1.5">{p.simbolTeks}</span>
                          <span>{p.nama}</span>
                        </div>
                        <kbd className="px-1.5 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular text-[10px] shrink-0">
                          {p.tombol}
                        </kbd>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2">
                  28 Simbol Kĕndhang (Lampiran A.6, hlm. 12–13)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(KENDHANG_META) as KendhangCode[]).map((kode) => {
                    const k = KENDHANG_META[kode];
                    return (
                      <div
                        key={kode}
                        className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-1"
                      >
                        <span className="truncate">{k.nama}</span>
                        <kbd className="px-1 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] font-mono-tabular text-[10px] shrink-0">
                          {k.tombol}
                        </kbd>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'credit' && (
            <div className="space-y-4">
              <div className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]">
                <h3 className="text-sm font-semibold mb-1.5">
                  Credit Wajib Font Kridhamardawa
                </h3>
                <p>{KRIDHAMARDAWA_CREDIT}</p>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[#6B6257] dark:text-[#B5AB9C]">
                <li>
                  Credit wajib ini tercantum di footer aplikasi, halaman Tentang, setiap halaman
                  cetak PDF, gambar PNG, berkas ekspor TXT, dan README.
                </li>
                <li>
                  Nilai tabel tuning sen bawaan dan konvensi garis bawah Not Angka (1/8, 1/16) dapat
                  disesuaikan di Mixer &amp; Perangkat (F14).
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
