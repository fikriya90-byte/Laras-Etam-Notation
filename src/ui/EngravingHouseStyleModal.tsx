import React, { useState } from 'react';
import { Download, Lock, Sliders, Upload, X } from 'lucide-react';
import { EditorPreferences, PageOrientation, PaperSize, Score } from '../model/types';
import {
  extractHouseStyleFromScore,
  HOUSE_STYLE_PRESETS,
  HouseStyleConfig,
  parseHouseStyleJson,
} from '../notasi/wildcards';
import { formatShortcutForOS } from '../notasi/platform';

interface EngravingHouseStyleModalProps {
  score: Score;
  prefs: EditorPreferences;
  onUpdateScore: (patch: Partial<Score>, label?: string) => void;
  onUpdatePrefs: (patch: Partial<EditorPreferences>) => void;
  onNotify: (type: 'info' | 'warning' | 'error', msg: string) => void;
  onClose: () => void;
}

export const EngravingHouseStyleModal: React.FC<EngravingHouseStyleModalProps> = ({
  score,
  prefs,
  onUpdateScore,
  onUpdatePrefs,
  onNotify,
  onClose,
}) => {
  const [tab, setTab] = useState<'tata' | 'aturan' | 'style'>('tata');

  const rules = score.aturanPenulisan ?? {
    jarakMinimumSimbol: true,
    cegahTabrakanLirik: true,
    kunciKolotomikDalamKotak: true,
  };

  const applyHouseStyle = (hs: HouseStyleConfig) => {
    onUpdateScore(
      {
        gayaStaf: hs.gayaStaf,
        fontSizePt: hs.fontSizePt,
        jarakBarisPx: hs.jarakBarisPx,
        jarakSistemPx: hs.jarakSistemPx,
        gatraPerBaris: hs.gatraPerBaris,
        marginMm: hs.marginMm,
        kertas: hs.kertas,
        orientasi: hs.orientasi,
        cetakHitamPutih: hs.cetakHitamPutih,
        aturanPenulisan: hs.aturanPenulisan,
      },
      `Terapkan House Style: ${hs.nama}`
    );
    onNotify('info', `House Style "${hs.nama}" diterapkan.`);
  };

  const handleExportStyle = () => {
    const styleObj = extractHouseStyleFromScore(score, `${score.judul || 'Partitur'} Style`);
    const blob = new Blob([JSON.stringify(styleObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `house-style-${(score.gayaStaf || 'kepatihan').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('info', 'House Style (.json) berhasil diekspor.');
  };

  const handleImportStyle = async (file: File) => {
    const raw = await file.text();
    const parsed = parseHouseStyleJson(raw);
    if (!parsed) {
      onNotify('error', 'Berkas House Style tidak valid.');
      return;
    }
    applyHouseStyle(parsed);
  };

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1.5 text-xs text-[#1F1B16] dark:text-[#F3EFE8]';

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden text-xs">
        <div className="px-5 py-3.5 border-b border-[#DDD5C8] dark:border-[#3A342C] bg-[#F0EBE2] dark:bg-[#27221C] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
            <h2 className="font-display text-lg font-bold">
              Aturan Ukiran (Engraving Rules) &amp; House Style · {formatShortcutForOS('Ctrl+Shift+E')}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/70">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-2.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex gap-2">
          {(
            [
              { id: 'tata', label: 'Ukuran & Tata Letak' },
              { id: 'aturan', label: 'Aturan Tata Notasi' },
              { id: 'style', label: 'House Style & Wildcards' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 font-medium rounded-t border-t border-x ${
                tab === t.id
                  ? 'bg-white dark:bg-[#1E1A16] border-[#DDD5C8] dark:border-[#3A342C] text-[#7A4A2B] dark:text-[#E2A875] font-semibold -mb-px'
                  : 'border-transparent text-[#6B6257] dark:text-[#B5AB9C]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'tata' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    Ukuran Teks Not ({score.fontSizePt ?? 18} pt)
                  </label>
                  <input
                    type="range"
                    min={14}
                    max={24}
                    value={score.fontSizePt ?? 18}
                    onChange={(e) =>
                      onUpdateScore({ fontSizePt: Number(e.target.value) }, 'Ubah ukuran not')
                    }
                    className="w-full accent-[#7A4A2B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Gatra per Baris</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={score.gatraPerBaris}
                    onChange={(e) =>
                      onUpdateScore(
                        { gatraPerBaris: Math.max(1, Math.min(8, Number(e.target.value) || 4)) },
                        'Ubah gatra per baris'
                      )
                    }
                    className={`${inputCls} font-mono-tabular`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Jarak Antarbaris Instrumen ({score.jarakBarisPx ?? 12} px)
                  </label>
                  <input
                    type="range"
                    min={6}
                    max={30}
                    value={score.jarakBarisPx ?? 12}
                    onChange={(e) =>
                      onUpdateScore({ jarakBarisPx: Number(e.target.value) }, 'Ubah jarak baris')
                    }
                    className="w-full accent-[#7A4A2B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Jarak Antarsistem Bagian ({score.jarakSistemPx ?? 24} px)
                  </label>
                  <input
                    type="range"
                    min={12}
                    max={48}
                    value={score.jarakSistemPx ?? 24}
                    onChange={(e) =>
                      onUpdateScore({ jarakSistemPx: Number(e.target.value) }, 'Ubah jarak sistem')
                    }
                    className="w-full accent-[#7A4A2B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Kertas</label>
                  <select
                    value={score.kertas ?? 'A4'}
                    onChange={(e) =>
                      onUpdateScore({ kertas: e.target.value as PaperSize }, 'Ubah ukuran kertas')
                    }
                    className={inputCls}
                  >
                    <option value="A4">A4</option>
                    <option value="F4">F4</option>
                    <option value="Letter">Letter</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Orientasi</label>
                  <select
                    value={score.orientasi ?? 'portrait'}
                    onChange={(e) =>
                      onUpdateScore(
                        { orientasi: e.target.value as PageOrientation },
                        'Ubah orientasi'
                      )
                    }
                    className={inputCls}
                  >
                    <option value="portrait">Potret</option>
                    <option value="landscape">Lanskap</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Margin Halaman (mm)</label>
                  <input
                    type="number"
                    min={8}
                    max={35}
                    value={score.marginMm ?? 15}
                    onChange={(e) =>
                      onUpdateScore(
                        { marginMm: Math.max(8, Math.min(35, Number(e.target.value) || 15)) },
                        'Ubah margin'
                      )
                    }
                    className={`${inputCls} font-mono-tabular`}
                  />
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(score.formatTerkunci)}
                      onChange={(e) =>
                        onUpdateScore(
                          { formatTerkunci: e.target.checked },
                          e.target.checked ? 'Kunci format tata letak' : 'Buka kunci format'
                        )
                      }
                      className="accent-[#7A4A2B]"
                    />
                    <Lock className="w-3.5 h-3.5 text-[#7A4A2B]" />
                    <span>Kunci Format Halaman</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {tab === 'aturan' && (
            <div className="space-y-3">
              <label className="flex items-start gap-2.5 p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.cegahTabrakanLirik}
                  onChange={(e) =>
                    onUpdateScore(
                      { aturanPenulisan: { ...rules, cegahTabrakanLirik: e.target.checked } },
                      'Aturan cegah tabrakan lirik'
                    )
                  }
                  className="mt-0.5 accent-[#7A4A2B]"
                />
                <div>
                  <div className="font-semibold">Tata Letak Magnetis Anti-Tabrakan (Magnetic Layout)</div>
                  <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Menjaga jarak aman antara tanda kolotomik atas, angka not, garis harga, dan lirik cakepan.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.jarakMinimumSimbol}
                  onChange={(e) =>
                    onUpdateScore(
                      { aturanPenulisan: { ...rules, jarakMinimumSimbol: e.target.checked } },
                      'Aturan jarak minimum simbol'
                    )
                  }
                  className="mt-0.5 accent-[#7A4A2B]"
                />
                <div>
                  <div className="font-semibold">Jarak Minimum Antarsimbol Kepatihan</div>
                  <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Menjamin plèsèdan dan simbol kempyung memiliki ruang horizontal yang terbaca jelas.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.istirahatPanjangOtomatis}
                  onChange={(e) =>
                    onUpdatePrefs({ istirahatPanjangOtomatis: e.target.checked })
                  }
                  className="mt-0.5 accent-[#7A4A2B]"
                />
                <div>
                  <div className="font-semibold">Kompres Istirahat Panjang Otomatis (Multi-rest)</div>
                  <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Merangkum 3+ gatra sela berturut-turut menjadi satu blok |━━ N gatra ━━| secara otomatis.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.pengingatLarasBaris}
                  onChange={(e) => onUpdatePrefs({ pengingatLarasBaris: e.target.checked })}
                  className="mt-0.5 accent-[#7A4A2B]"
                />
                <div>
                  <div className="font-semibold">Pengingat Laras &amp; Pathĕt per Bagian</div>
                  <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Menampilkan pengingat Laras dan Pathĕt di awal tiap bagian baru (Cautionary Reminder).
                  </div>
                </div>
              </label>
            </div>
          )}

          {tab === 'style' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HOUSE_STYLE_PRESETS.map((hs) => (
                  <button
                    key={hs.nama}
                    type="button"
                    onClick={() => applyHouseStyle(hs)}
                    className={`p-3 rounded border text-left space-y-1 transition-colors ${
                      score.gayaStaf === hs.gayaStaf
                        ? 'border-[#7A4A2B] bg-[#7A4A2B]/8 dark:border-[#E2A875] dark:bg-[#E2A875]/10'
                        : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                    }`}
                  >
                    <div className="font-semibold">{hs.nama}</div>
                    <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                      {hs.keterangan}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleExportStyle}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor House Style (.json)</span>
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Impor House Style (.json)</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleImportStyle(f);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-1.5">
                <div className="font-semibold">Dukungan Wildcards Teks Dinamis</div>
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Gunakan kode berikut pada kolom Judul, Sumber, atau Teks Sistem agar otomatis terisi:
                </p>
                <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[11px]">
                  {['$Title', '$Composer', '$Laras', '$Pathet', '$Irama', '$NadaDasar', '$PageNum', '$TotalPages', '$Date'].map((w) => (
                    <span
                      key={w}
                      className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C]"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#DDD5C8] dark:border-[#3A342C] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
