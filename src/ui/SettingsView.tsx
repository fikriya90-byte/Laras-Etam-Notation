import React, { useState } from 'react';
import { CheckCircle2, Trash2, Upload } from 'lucide-react';
import {
  EditorPreferences,
  Laras,
  NotationMode,
  PaperSize,
  Pathet,
  Score,
} from '../model/types';
import {
  clearSavedFontsFromDb,
  installAndPersistKridhamardawaFile,
  StoredFontRecord,
} from '../notasi/fontLoader';

interface SettingsViewProps {
  prefs: EditorPreferences;
  score: Score;
  installedFonts: StoredFontRecord[];
  useNativeFont: boolean;
  onUpdatePrefs: (patch: Partial<EditorPreferences>) => void;
  onUpdateScoreLayout: (patch: Partial<Score>) => void;
  onToggleNativeFont: (val: boolean) => void;
  onFontsChanged: (fonts: StoredFontRecord[], enableNative: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  prefs,
  score,
  installedFonts,
  useNativeFont,
  onUpdatePrefs,
  onUpdateScoreLayout,
  onToggleNativeFont,
  onFontsChanged,
}) => {
  const [fontMsg, setFontMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyFont, setBusyFont] = useState(false);

  const handleUploadFont = async (file: File) => {
    setBusyFont(true);
    setFontMsg(null);
    try {
      const rec = await installAndPersistKridhamardawaFile(file);
      const nextList = [...installedFonts.filter((f) => f.key !== rec.key), rec];
      onFontsChanged(nextList, true);
      setFontMsg({
        type: 'ok',
        text: `Font "${rec.fileName}" (${(rec.sizeBytes / 1024).toFixed(1)} KB, bobot ${
          rec.weight
        }) terpasang di peramban dan tersimpan permanen di IndexedDB.`,
      });
    } catch (err) {
      setFontMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memasang berkas font.',
      });
    } finally {
      setBusyFont(false);
    }
  };

  const handleClearFonts = async () => {
    await clearSavedFontsFromDb();
    onFontsChanged([], false);
    setFontMsg({
      type: 'ok',
      text: 'Font Kridhamardawa tersimpan telah dihapus dari IndexedDB. Renderer memakai vektor presisi.',
    });
  };

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-3 py-1.5 text-xs';

  const rules = score.aturanPenulisan ?? {
    jarakMinimumSimbol: true,
    cegahTabrakanLirik: true,
    kunciKolotomikDalamKotak: false,
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="border-b border-[#DDD5C8] dark:border-[#3A342C] pb-4">
          <h1 className="font-display text-3xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
            Pengaturan Aplikasi &amp; Font Kridhamardawa
          </h1>
          <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] mt-1">
            Pasang berkas font .TTF Kridhamardawa resmi secara lokal (tersimpan di IndexedDB),
            atur bawaan partitur, aturan penulisan, dan jarak tata letak.
          </p>
        </div>

        {/* Bagian 1: Pengunggah & Penyimpanan Font Kridhamardawa (.ttf) */}
        <section className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                Berkas Font Resmi Kridhamardawa (.ttf)
              </h2>
              <p className="text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                Unggah <code>Kridhamardawa-Regular.ttf</code> atau{' '}
                <code>Kridhamardawa-Bold.ttf</code>. Aplikasi otomatis menolak file metadata{' '}
                <code>._*</code> dan berkas WOFF rusak.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold cursor-pointer shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>{busyFont ? 'Memasang...' : 'Unggah File .TTF'}</span>
              <input
                type="file"
                accept=".ttf,.otf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadFont(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {fontMsg && (
            <div
              className={`p-3 rounded border ${
                fontMsg.type === 'ok'
                  ? 'border-[#2F6F4A]/40 bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#7CC79A]'
                  : 'border-[#A3271B]/40 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]'
              }`}
            >
              {fontMsg.text}
            </div>
          )}

          {installedFonts.length > 0 ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {installedFonts.map((f) => (
                  <div
                    key={f.key}
                    className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6F4A]" />
                        <span>{f.fileName}</span>
                      </div>
                      <span className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                        Bobot {f.weight} · {(f.sizeBytes / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-col gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useNativeFont}
                      onChange={(e) => onToggleNativeFont(e.target.checked)}
                      className="accent-[#7A4A2B]"
                    />
                    <span>Gunakan font Kridhamardawa asli di kanvas partitur</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.aktifkanSs01}
                      onChange={(e) => onUpdatePrefs({ aktifkanSs01: e.target.checked })}
                      className="accent-[#7A4A2B]"
                    />
                    <span>
                      Aktifkan varian simbol alternatif Stylistic Set 1 (<code>ss01</code> — mis.
                      kĕthùk plus/caping)
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => void handleClearFonts()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#A3271B]/40 text-[#A3271B] hover:bg-[#A3271B]/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Font Tersimpan</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Belum ada berkas .TTF Kridhamardawa di IndexedDB. Saat ini kanvas menggunakan
              renderer vektor presisi (kompatibel 100% tanpa berkas font eksternal).
            </p>
          )}
        </section>

        {/* Bagian 2: Preferensi Bawaan Partitur Baru (F22.1) */}
        <section className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4 text-xs">
          <h2 className="font-display text-xl font-bold">Preferensi Bawaan Editor (F22.1)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold mb-1">Notasi Bawaan</label>
              <select
                value={prefs.notasiDefault}
                onChange={(e) => onUpdatePrefs({ notasiDefault: e.target.value as NotationMode })}
                className={inputCls}
              >
                <option value="kepatihan">Kepatihan</option>
                <option value="angka">Not Angka</option>
                <option value="ganda">Ganda</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Laras Bawaan</label>
              <select
                value={prefs.larasDefault}
                onChange={(e) => onUpdatePrefs({ larasDefault: e.target.value as Laras })}
                className={inputCls}
              >
                <option value="pelog">Pélog</option>
                <option value="slendro">Sléndro</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Pathĕt Bawaan</label>
              <select
                value={prefs.pathetDefault}
                onChange={(e) => onUpdatePrefs({ pathetDefault: e.target.value as Pathet })}
                className={inputCls}
              >
                <option value="nem">Nem / Ěněm</option>
                <option value="sanga">Sångå</option>
                <option value="manyura">Manyurå</option>
                <option value="lima">Limå</option>
                <option value="barang">Barang</option>
                <option value="bem">Bĕm</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Tempo Bawaan (BPM)</label>
              <input
                type="number"
                min={30}
                max={200}
                value={prefs.tempoDefault}
                onChange={(e) =>
                  onUpdatePrefs({ tempoDefault: Math.max(30, Math.min(200, Number(e.target.value) || 68)) })
                }
                className={`${inputCls} font-mono-tabular`}
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Ukuran Kertas Bawaan</label>
              <select
                value={prefs.kertasDefault}
                onChange={(e) => onUpdatePrefs({ kertasDefault: e.target.value as PaperSize })}
                className={inputCls}
              >
                <option value="A4">A4</option>
                <option value="F4">F4</option>
                <option value="Letter">Letter</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Kualitas Audio</label>
              <select
                value={prefs.kualitasAudio}
                onChange={(e) =>
                  onUpdatePrefs({ kualitasAudio: e.target.value as 'standar' | 'tinggi' })
                }
                className={inputCls}
              >
                <option value="tinggi">Tinggi (48 kHz + Konvolusi)</option>
                <option value="standar">Standar (44,1 kHz)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Saat Aplikasi Dibuka</label>
              <select
                value={prefs.saatMulai}
                onChange={(e) =>
                  onUpdatePrefs({
                    saatMulai: e.target.value as 'partiturTerakhir' | 'beranda' | 'partiturKosong',
                  })
                }
                className={inputCls}
              >
                <option value="partiturTerakhir">Buka Partitur Terakhir</option>
                <option value="beranda">Tampilkan Beranda Proyek</option>
                <option value="partiturKosong">Mulai Partitur Kosong Baru</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Mode Input Tanda Harga</label>
              <select
                value={prefs.modeInputDurasi}
                onChange={(e) =>
                  onUpdatePrefs({
                    modeInputDurasi: e.target.value as 'durasiSebelumNada' | 'nadaSebelumDurasi',
                  })
                }
                className={inputCls}
              >
                <option value="durasiSebelumNada">Durasi sebelum Nada (J/K/L → 1–7)</option>
                <option value="nadaSebelumDurasi">Nada sebelum Durasi (1–7 → J/K/L)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.istirahatPanjangOtomatis}
                onChange={(e) =>
                  onUpdatePrefs({ istirahatPanjangOtomatis: e.target.checked })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Kompres istirahat panjang otomatis (≥ 3 gatra sela berturut-turut) (F07.5)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.tampilkanStatusBar}
                onChange={(e) =>
                  onUpdatePrefs({ tampilkanStatusBar: e.target.checked })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Tampilkan bilah status bawah pada ruang kerja editor</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.pengingatLarasBaris}
                onChange={(e) =>
                  onUpdatePrefs({ pengingatLarasBaris: e.target.checked })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Tampilkan pengingat laras &amp; pathĕt otomatis pada pergantian baris sistem</span>
            </label>
          </div>
        </section>

        {/* Bagian 3: Aturan Penulisan & Jarak Tata Letak Partitur Aktif (F10.2 & F10.5) */}
        <section className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4 text-xs">
          <h2 className="font-display text-xl font-bold">
            Aturan Penulisan &amp; Jarak Tata Letak Partitur (F10.2 &amp; F10.5)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold">Jarak Antarbaris Instrumen (px)</span>
                <span className="font-mono-tabular">{score.jarakBarisPx ?? 12} px</span>
              </div>
              <input
                type="range"
                min={4}
                max={32}
                value={score.jarakBarisPx ?? 12}
                onChange={(e) => onUpdateScoreLayout({ jarakBarisPx: Number(e.target.value) })}
                className="w-full accent-[#7A4A2B]"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold">Jarak Antarsistem Bagian (px)</span>
                <span className="font-mono-tabular">{score.jarakSistemPx ?? 24} px</span>
              </div>
              <input
                type="range"
                min={10}
                max={60}
                value={score.jarakSistemPx ?? 24}
                onChange={(e) => onUpdateScoreLayout({ jarakSistemPx: Number(e.target.value) })}
                className="w-full accent-[#7A4A2B]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.jarakMinimumSimbol}
                onChange={(e) =>
                  onUpdateScoreLayout({
                    aturanPenulisan: { ...rules, jarakMinimumSimbol: e.target.checked },
                  })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Jaga jarak minimum antarsimbol dalam gatra</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.cegahTabrakanLirik}
                onChange={(e) =>
                  onUpdateScoreLayout({
                    aturanPenulisan: { ...rules, cegahTabrakanLirik: e.target.checked },
                  })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Cegah tabrakan teks cakepan vokal antarketukan</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.kunciKolotomikDalamKotak}
                onChange={(e) =>
                  onUpdateScoreLayout({
                    aturanPenulisan: { ...rules, kunciKolotomikDalamKotak: e.target.checked },
                  })
                }
                className="accent-[#7A4A2B]"
              />
              <span>Kunci letak simbol kolotomik di dalam bingkai gatra</span>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
};
