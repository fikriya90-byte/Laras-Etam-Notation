import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardPaste,
  Download,
  FilePlus2,
  FolderInput,
  GraduationCap,
  Music,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Laras, NotationMode, PageOrientation, PaperSize, Pathet, Score } from '../model/types';
import { createEmptyGatra, genId } from '../model/migration';
import { BUILTIN_PRESETS } from '../model/presets';
import { NADA_DASAR_FREQS } from '../notasi/tuning';
import { HOUSE_STYLE_PRESETS } from '../notasi/wildcards';
import { formatShortcutForOS } from '../notasi/platform';

interface QuickStartModalProps {
  recentScores: Score[];
  defaultNotasi: NotationMode;
  defaultLaras: Laras;
  defaultPathet: Pathet;
  defaultTempo: number;
  defaultPaper: PaperSize;
  onCreateScore: (score: Score) => void;
  onOpenScore: (score: Score) => void;
  onOpenLocalFile: () => void;
  onImportJsonFile: (f: File) => void;
  onImportMidiFile: (f: File) => void;
  onOpenClipboardImport: () => void;
  onOpenDownloadCenter: () => void;
  onOpenWorksheetCreator: () => void;
  onClose: () => void;
}

type QuickTab = 'pelajari' | 'baru' | 'terbaru' | 'impor';

export const QuickStartModal: React.FC<QuickStartModalProps> = ({
  recentScores,
  defaultNotasi,
  defaultLaras,
  defaultPathet,
  defaultTempo,
  defaultPaper,
  onCreateScore,
  onOpenScore,
  onOpenLocalFile,
  onImportJsonFile,
  onImportMidiFile,
  onOpenClipboardImport,
  onOpenDownloadCenter,
  onOpenWorksheetCreator,
  onClose,
}) => {
  const [tab, setTab] = useState<QuickTab>('baru');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('template-ladrang');

  // Setup Dokumen di sebelah kanan
  const [judul, setJudul] = useState('Gěndhìng Baru');
  const [pengarang, setPengarang] = useState('');
  const [notasi, setNotasi] = useState<NotationMode>(defaultNotasi);
  const [laras, setLaras] = useState<Laras>(defaultLaras);
  const [pathet, setPathet] = useState<Pathet>(defaultPathet);
  const [nadaDasar, setNadaDasar] = useState('C4');
  const [tempo, setTempo] = useState(defaultTempo || 68);
  const [kertas, setKertas] = useState<PaperSize>(defaultPaper || 'A4');
  const [orientasi, setOrientasi] = useState<PageOrientation>('portrait');
  const [houseStyleName, setHouseStyleName] = useState(HOUSE_STYLE_PRESETS[0].nama);
  const [includeAnsambel, setIncludeAnsambel] = useState(false);

  const templates = useMemo(() => BUILTIN_PRESETS.filter((p) => p.kategori === 'templat'), []);
  const examples = useMemo(() => BUILTIN_PRESETS.filter((p) => p.kategori === 'contoh'), []);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const p = BUILTIN_PRESETS.find((x) => x.id === id);
    if (p) {
      const sample = p.create();
      setJudul(sample.judul);
      setLaras(sample.laras);
      setPathet(sample.pathet);
      setTempo(sample.tempo);
      setNadaDasar(sample.nadaDasar);
    }
  };

  const handleBuildNewScore = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = BUILTIN_PRESETS.find((p) => p.id === selectedPresetId) ?? BUILTIN_PRESETS[0];
    const base = preset.create();
    const hs = HOUSE_STYLE_PRESETS.find((h) => h.nama === houseStyleName) ?? HOUSE_STYLE_PRESETS[0];

    const score: Score = {
      ...base,
      id: genId('score'),
      judul: judul.trim() || 'Partitur Baru',
      pengarang: pengarang.trim(),
      notasi,
      inputAktif: notasi === 'angka' ? 'angka' : 'kepatihan',
      laras,
      pathet,
      nadaDasar,
      tempo: Math.max(30, Math.min(240, Number(tempo) || 68)),
      kertas,
      orientasi,
      marginMm: hs.marginMm,
      gatraPerBaris: hs.gatraPerBaris,
      fontSizePt: hs.fontSizePt,
      jarakBarisPx: hs.jarakBarisPx,
      jarakSistemPx: hs.jarakSistemPx,
      gayaStaf: hs.gayaStaf,
      cetakHitamPutih: hs.cetakHitamPutih,
      aturanPenulisan: hs.aturanPenulisan,
      diperbarui: new Date().toISOString(),
    };

    if (includeAnsambel) {
      score.bagian = score.bagian.map((b) => {
        const gLen = b.instrumen[0]?.gatra.length ?? 4;
        const makeG = () => Array.from({ length: gLen }, () => createEmptyGatra());
        const existingTypes = new Set(b.instrumen.map((i) => i.jenis));
        const extra = (['bonangan', 'gendheran', 'kendhangan', 'vokal'] as const)
          .filter((t) => !existingTypes.has(t))
          .map((t) => ({
            id: genId('ins'),
            jenis: t,
            gatra: makeG(),
          }));
        return { ...b, instrumen: [...b.instrumen, ...extra] };
      });
    }

    onCreateScore(score);
    onClose();
  };

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1.5 text-xs text-[#1F1B16] dark:text-[#F3EFE8]';

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#DDD5C8] dark:border-[#3A342C] bg-[#F0EBE2] dark:bg-[#27221C] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
              Mulai Cepat Partitur (Quick Start · {formatShortcutForOS('Ctrl+N')})
            </h2>
            <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Pilih kertas manuskrip gĕndhìng, atur tata letak &amp; House Style, atau buka partitur terbaru Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup mulai cepat"
            className="p-1.5 rounded hover:bg-white/60 dark:hover:bg-[#1E1A16] text-[#6B6257]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Tab Utama (seperti Sibelius Quick Start) */}
        <div className="px-5 pt-2.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center gap-2 overflow-x-auto shrink-0 bg-[#F7F4EE]/60 dark:bg-[#15120F]/50">
          {(
            [
              { id: 'pelajari', label: 'Pelajari & Contoh' },
              { id: 'baru', label: 'Partitur Baru & Setup Dokumen' },
              { id: 'terbaru', label: `Terbaru (${recentScores.length})` },
              { id: 'impor', label: 'Impor & Cadangan' },
            ] as Array<{ id: QuickTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 text-xs font-medium rounded-t border-t border-x whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? 'bg-white dark:bg-[#1E1A16] border-[#DDD5C8] dark:border-[#3A342C] text-[#7A4A2B] dark:text-[#E2A875] font-semibold -mb-px'
                  : 'border-transparent text-[#6B6257] dark:text-[#B5AB9C] hover:text-[#1F1B16]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Isi */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'pelajari' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-1.5">
                  <div className="font-semibold flex items-center gap-1.5 text-[#7A4A2B] dark:text-[#E2A875]">
                    <BookOpen className="w-4 h-4" />
                    <span>Input Kolotomik &amp; Keypad</span>
                  </div>
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Ketik simbol kolotomik (<code className="font-mono-tabular">N</code>,{' '}
                    <code className="font-mono-tabular">P</code>,{' '}
                    <code className="font-mono-tabular">G</code>) sebelum nada, atau buka Papan Nada Floating dengan{' '}
                    <kbd className="font-mono-tabular">{formatShortcutForOS('Alt+K')}</kbd> (tab F7–F12).
                  </p>
                </div>

                <div className="p-3.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-1.5">
                  <div className="font-semibold flex items-center gap-1.5 text-[#7A4A2B] dark:text-[#E2A875]">
                    <Sparkles className="w-4 h-4" />
                    <span>Navigator, Panorama &amp; Parts</span>
                  </div>
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Tekan <kbd className="font-mono-tabular">Shift+P</kbd> untuk Panorama mendatar, atau{' '}
                    <kbd className="font-mono-tabular">{formatShortcutForOS('Ctrl+Alt+N')}</kbd> untuk membuka peta Navigator mengambang.
                  </p>
                </div>

                <div className="p-3.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-2">
                  <div className="font-semibold flex items-center gap-1.5 text-[#7A4A2B] dark:text-[#E2A875]">
                    <GraduationCap className="w-4 h-4" />
                    <span>Lembar Latihan Karawitan</span>
                  </div>
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Buat soal latihan membaca Kepatihan, nilai ketukan, atau kolotomik untuk murid karawitan.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenWorksheetCreator();
                    }}
                    className="px-3 py-1 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
                  >
                    Buat Lembar Latihan
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-2">Partitur Contoh Karaton Ngayogyakarta</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {examples.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        const sc = ex.create();
                        sc.id = genId('score');
                        onCreateScore(sc);
                        onClose();
                      }}
                      className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1 transition-colors"
                    >
                      <div className="font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                        {ex.nama}
                      </div>
                      <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                        {ex.subjudul}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'baru' && (
            <form onSubmit={handleBuildNewScore} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Kiri: Daftar Kertas Manuskrip (Manuscript Paper) */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="font-semibold text-xs text-[#6B6257] dark:text-[#B5AB9C]">
                  Pilih Kertas Manuskrip / Bĕntùk Gĕndhìng
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {templates.map((tpl) => {
                    const active = selectedPresetId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectPreset(tpl.id)}
                        className={`p-3 rounded border text-left space-y-1 transition-colors ${
                          active
                            ? 'border-[#7A4A2B] bg-[#7A4A2B]/8 dark:border-[#E2A875] dark:bg-[#E2A875]/10'
                            : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]/60'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <FilePlus2 className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875] shrink-0" />
                          <span>{tpl.nama}</span>
                        </div>
                        <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                          {tpl.subjudul}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <label className="mt-3 p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAnsambel}
                    onChange={(e) => setIncludeAnsambel(e.target.checked)}
                    className="mt-0.5 accent-[#7A4A2B]"
                  />
                  <div>
                    <div className="font-semibold">Sertakan Staf Ansambel Karawitan</div>
                    <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                      Menambahkan baris Balungan, Bonangan, Gĕndèran, Kĕndhangan, dan Vokal secara otomatis.
                    </div>
                  </div>
                </label>
              </div>

              {/* Kanan: Document Setup Panel */}
              <div className="lg:col-span-6 p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#15120F]/40 space-y-3">
                <div className="font-semibold text-sm border-b border-[#DDD5C8] dark:border-[#3A342C] pb-2">
                  Pengaturan Dokumen (Document Setup)
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold mb-1">Judul Gĕndhìng</label>
                    <input
                      type="text"
                      value={judul}
                      onChange={(e) => setJudul(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold mb-1">
                      Pengarang / Karaton (opsional)
                    </label>
                    <input
                      type="text"
                      value={pengarang}
                      onChange={(e) => setPengarang(e.target.value)}
                      placeholder="Mis. Karaton Ngayogyakarta / Nama Pengrawit"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Mode Notasi</label>
                    <select
                      value={notasi}
                      onChange={(e) => setNotasi(e.target.value as NotationMode)}
                      className={inputCls}
                    >
                      <option value="kepatihan">Kepatihan Jawa</option>
                      <option value="angka">Not Angka</option>
                      <option value="ganda">Ganda (Keduanya)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">House Style</label>
                    <select
                      value={houseStyleName}
                      onChange={(e) => setHouseStyleName(e.target.value)}
                      className={inputCls}
                    >
                      {HOUSE_STYLE_PRESETS.map((hs) => (
                        <option key={hs.nama} value={hs.nama}>
                          {hs.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Laras</label>
                    <select
                      value={laras}
                      onChange={(e) => {
                        const nl = e.target.value as Laras;
                        setLaras(nl);
                        setPathet(nl === 'slendro' ? 'sanga' : 'nem');
                      }}
                      className={inputCls}
                    >
                      <option value="slendro">Sléndro (1 2 3 5 6)</option>
                      <option value="pelog">Pélog (1 2 3 4 5 6 7)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Pathĕt</label>
                    <select
                      value={pathet}
                      onChange={(e) => setPathet(e.target.value as Pathet)}
                      className={inputCls}
                    >
                      {laras === 'slendro' ? (
                        <>
                          <option value="nem">Nem</option>
                          <option value="sanga">Sångå</option>
                          <option value="manyura">Manyurå</option>
                        </>
                      ) : (
                        <>
                          <option value="lima">Limå</option>
                          <option value="nem">Ěněm</option>
                          <option value="barang">Barang</option>
                          <option value="bem">Bĕm</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Nada Dasar (1=)</label>
                    <select
                      value={nadaDasar}
                      onChange={(e) => setNadaDasar(e.target.value)}
                      className={inputCls}
                    >
                      {Object.keys(NADA_DASAR_FREQS).map((nd) => (
                        <option key={nd} value={nd}>
                          {nd}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Tempo (BPM)</label>
                    <input
                      type="number"
                      min={30}
                      max={240}
                      value={tempo}
                      onChange={(e) => setTempo(Number(e.target.value) || 68)}
                      className={`${inputCls} font-mono-tabular`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Ukuran Kertas</label>
                    <select
                      value={kertas}
                      onChange={(e) => setKertas(e.target.value as PaperSize)}
                      className={inputCls}
                    >
                      <option value="A4">A4</option>
                      <option value="F4">F4</option>
                      <option value="Letter">Letter</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Orientasi</label>
                    <select
                      value={orientasi}
                      onChange={(e) => setOrientasi(e.target.value as PageOrientation)}
                      className={inputCls}
                    >
                      <option value="portrait">Potret</option>
                      <option value="landscape">Lanskap</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Buat Partitur</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {tab === 'terbaru' && (
            <div className="space-y-2.5">
              {recentScores.length === 0 ? (
                <p className="text-[#6B6257] dark:text-[#B5AB9C]">
                  Belum ada partitur tersimpan lokal. Buat partitur baru di tab &quot;Partitur Baru&quot;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {recentScores.slice(0, 12).map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        onOpenScore(sc);
                        onClose();
                      }}
                      className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1 transition-colors"
                    >
                      <div className="font-semibold truncate">{sc.judul || 'Tanpa Judul'}</div>
                      <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C] font-mono-tabular">
                        {sc.laras === 'slendro' ? 'Sléndro' : 'Pélog'} · {sc.notasi} · {sc.tempo} BPM
                      </div>
                      <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                        {sc.bagian.length} bagian
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'impor' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLocalFile();
                }}
                className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1"
              >
                <div className="font-semibold flex items-center gap-2">
                  <FolderInput className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                  <span>Buka File Komputer (.json)</span>
                </div>
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Membuka berkas partitur langsung dari harddisk Windows/Mac dengan tautan simpan-balik.
                </p>
              </button>

              <label className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1 cursor-pointer">
                <div className="font-semibold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                  <span>Impor JSON Partitur</span>
                </div>
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Muat berkas JSON hasil ekspor Laras Etam atau partitur bersama.
                </p>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      onImportJsonFile(f);
                      onClose();
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              <label className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1 cursor-pointer">
                <div className="font-semibold flex items-center gap-2">
                  <Music className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                  <span>Impor File MIDI (.mid)</span>
                </div>
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Memetakan not MIDI ke derajat nada Sléndro/Pélog secara otomatis.
                </p>
                <input
                  type="file"
                  accept=".mid,.midi"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      onImportMidiFile(f);
                      onClose();
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClipboardImport();
                }}
                className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left space-y-1"
              >
                <div className="font-semibold flex items-center gap-2">
                  <ClipboardPaste className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                  <span>Tempel Teks Notasi</span>
                </div>
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Ubah teks not angka/Kepatihan biasa (mis. 5 6 5 3 · 2 1 2 6) langsung menjadi gatra.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDownloadCenter();
                }}
                className="sm:col-span-2 p-3.5 rounded border border-[#7A4A2B]/40 bg-[#7A4A2B]/5 hover:bg-[#7A4A2B]/10 text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-2 font-semibold text-[#7A4A2B] dark:text-[#E2A875]">
                  <Download className="w-4 h-4" />
                  <span>Pusat Unduhan Offline (.html), PWA &amp; Pulihkan Paket Cadangan Lengkap</span>
                </div>
                <span className="text-[11px] font-mono-tabular">Buka →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
