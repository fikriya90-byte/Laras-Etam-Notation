import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Compass,
  Filter,
  History,
  Layers,
  Move,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  CellAddress,
  Degree,
  InstrumentType,
  Irama,
  Laras,
  LayerNumber,
  NotationMode,
  NoteToken,
  Octave,
  Pathet,
  Score,
  ScoreVersionSnapshot,
  SelectionFilter,
  UndoCommandEntry,
  ValidationIssue,
} from '../model/types';
import { NADA_DASAR_FREQS } from '../notasi/tuning';
import { computeSnapshotDiff } from '../notasi/wildcards';
import { getCellLayerTokens } from '../editor/reducer';
import { INSTRUMENT_LABELS } from '../render/ScoreCanvas';

export type InspectorTab =
  | 'elemen'
  | 'partitur'
  | 'penjelajah'
  | 'tinjau'
  | 'riwayat'
  | 'validasi';

interface InspectorSidebarProps {
  score: Score;
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  selectionCount: number;
  selectionFilter: SelectionFilter;
  past: UndoCommandEntry[];
  future: UndoCommandEntry[];
  issues: ValidationIssue[];
  snapshots: ScoreVersionSnapshot[];
  isOpen: boolean;
  initialTab?: InspectorTab;
  onClose: () => void;
  onUpdateScore: (patch: Partial<Score>, label?: string) => void;
  onRequestChangeLaras: (next: Laras) => void;
  onUpdateSelectedNoteProps: (
    patch: Partial<
      Pick<
        NoteToken,
        'derajat' | 'oktaf' | 'plesedan' | 'kolotomikPosisi' | 'offsetX' | 'offsetY' | 'catatan'
      >
    >
  ) => void;
  onNudgeSelection: (dx: number, dy: number) => void;
  onTransformSelection: (
    kind: 'retrograde' | 'invert' | 'doubleDuration' | 'halfDuration'
  ) => void;
  onSwapLayers12: () => void;
  onRespaceReset: () => void;
  onSetGatraComment: (
    bagianIdx: number,
    instrumenIdx: number,
    gatraIdx: number,
    komentar: string
  ) => void;
  onSaveSnapshot: (nama: string) => void;
  onRestoreSnapshot: (snap: ScoreVersionSnapshot) => void;
  onDeleteSnapshot: (snapId: string) => void;
  onSetSelectionFilter: (patch: Partial<SelectionFilter>) => void;
  onSelectSimilar: (mode: 'degree' | 'kolotomik') => void;
  onSelectAddress: (addr: CellAddress) => void;
  onJumpToHistory: (historyIndex: number) => void;
  onReorderInstrument: (bagianIdx: number, instrumenIdx: number, delta: -1 | 1) => void;
  onChangeInstrumentType: (
    bagianIdx: number,
    instrumenIdx: number,
    nextType: InstrumentType
  ) => void;
  onSetInstrumentNotation: (
    bagianIdx: number,
    instrumenIdx: number,
    mode: NotationMode | undefined
  ) => void;
  onRemoveInstrument: (bagianIdx: number, instrumenIdx: number) => void;
  onUpdateSectionMeta: (
    bagianIdx: number,
    patch: { label?: string; irama?: Irama; laras?: Laras; pathet?: Pathet }
  ) => void;
  onMoveSection: (bagianIdx: number, delta: -1 | 1) => void;
  onAutofillKolotomik: () => void;
  onRelocateSelaKolotomik: () => void;
}

export const InspectorSidebar: React.FC<InspectorSidebarProps> = ({
  score,
  activeCell,
  activeLayer,
  selectionCount,
  selectionFilter,
  past,
  future,
  issues,
  snapshots,
  isOpen,
  initialTab,
  onClose,
  onUpdateScore,
  onRequestChangeLaras,
  onUpdateSelectedNoteProps,
  onNudgeSelection,
  onTransformSelection,
  onSwapLayers12,
  onRespaceReset,
  onSetGatraComment,
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onSetSelectionFilter,
  onSelectSimilar,
  onSelectAddress,
  onJumpToHistory,
  onReorderInstrument,
  onChangeInstrumentType,
  onSetInstrumentNotation,
  onRemoveInstrument,
  onUpdateSectionMeta,
  onMoveSection,
  onAutofillKolotomik,
  onRelocateSelaKolotomik,
}) => {
  const [tab, setTab] = useState<InspectorTab>(initialTab ?? 'elemen');
  const [navQuery, setNavQuery] = useState('');
  const [snapshotName, setSnapshotName] = useState('');
  const [compareSnapId, setCompareSnapId] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  const activeBagian = score.bagian[activeCell.bagianIdx];
  const activeIns = activeBagian?.instrumen[activeCell.instrumenIdx];
  const activeGatra = activeIns?.gatra[activeCell.gatraIdx];
  const activeCellObj = activeGatra?.sel[activeCell.selIdx];
  const activeTokens = activeCellObj
    ? getCellLayerTokens(activeCellObj, {
        barisTangan: activeCell.barisTangan,
        lapisan: activeLayer,
      })
    : [];
  const activeNote = activeTokens.find((t) => t.tipe === 'nada') as NoteToken | undefined;

  const totalGatraAll = useMemo(
    () => score.bagian.reduce((sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0), 0),
    [score.bagian]
  );

  if (!isOpen) return null;

  const tabs: Array<{ id: InspectorTab; label: string; badge?: number }> = [
    { id: 'elemen', label: 'Elemen' },
    { id: 'partitur', label: 'Partitur' },
    { id: 'penjelajah', label: 'Peta' },
    { id: 'tinjau', label: 'Tinjau', badge: snapshots.length },
    { id: 'riwayat', label: 'Riwayat', badge: past.length },
    { id: 'validasi', label: 'Validasi', badge: issues.length },
  ];

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2 py-1 text-xs text-[#1F1B16] dark:text-[#F3EFE8]';

  return (
    <aside
      aria-label="Inspektor dan penjelajah partitur"
      className="no-print w-[280px] border-l border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] flex flex-col shrink-0 overflow-hidden text-xs"
    >
      {/* Header + Tabs */}
      <div className="px-3 pt-2.5 pb-2 border-b border-[#DDD5C8] dark:border-[#3A342C] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
            <Sliders className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875]" />
            <span>Inspektor</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup inspektor"
            className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#6B6257] dark:text-[#B5AB9C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto pb-0.5" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                  : 'text-[#6B6257] dark:text-[#B5AB9C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
              }`}
            >
              {t.label}
              {t.badge !== undefined && t.badge > 0 ? ` (${t.badge})` : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* TAB 1: ELEMEN (F03.1, F03.2, F02.2, F02.3, F02.5) */}
        {tab === 'elemen' && (
          <>
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                  Sel Aktif ({selectionCount} dipilih)
                </span>
                <span className="font-mono-tabular text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  B{activeCell.bagianIdx + 1} · G{activeCell.gatraIdx + 1} · K{activeCell.selIdx + 1}
                </span>
              </div>

              {activeNote ? (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                        Derajat Nada
                      </label>
                      <select
                        value={activeNote.derajat}
                        onChange={(e) =>
                          onUpdateSelectedNoteProps({
                            derajat: Number(e.target.value) as Degree,
                          })
                        }
                        className={inputCls}
                      >
                        {([1, 2, 3, 4, 5, 6, 7] as Degree[]).map((d) => (
                          <option key={d} value={d}>
                            Nada {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                        Oktaf
                      </label>
                      <select
                        value={activeNote.oktaf}
                        onChange={(e) =>
                          onUpdateSelectedNoteProps({
                            oktaf: Number(e.target.value) as Octave,
                          })
                        }
                        className={inputCls}
                      >
                        <option value={-2}>Rendah Ganda (-2)</option>
                        <option value={-1}>Rendah (-1)</option>
                        <option value={0}>Tengah (0)</option>
                        <option value={1}>Tinggi (+1)</option>
                        <option value={2}>Tinggi Ganda (+2)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                      Posisi Kolotomik (F03.1)
                    </label>
                    <select
                      value={activeNote.kolotomikPosisi ?? 'atas'}
                      onChange={(e) =>
                        onUpdateSelectedNoteProps({
                          kolotomikPosisi: e.target.value as 'atas' | 'bawah' | 'lane',
                        })
                      }
                      className={inputCls}
                    >
                      <option value="atas">Menempel di Atas Nada</option>
                      <option value="bawah">Menempel di Bawah Nada</option>
                      <option value="lane">Jalur Khusus</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                      Catatan Anotasi Sel
                    </label>
                    <input
                      type="text"
                      value={activeNote.catatan ?? ''}
                      onChange={(e) => onUpdateSelectedNoteProps({ catatan: e.target.value })}
                      placeholder="Catatan tafsir / dinamika..."
                      className={inputCls}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Sel ini berisi sela/kosong atau penanda. Ketik angka 1–7 untuk mengisi nada.
                </p>
              )}
            </div>

            {/* Geser Posisi Manual (F02.5) */}
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <div className="flex items-center gap-1.5 font-semibold">
                <Move className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875]" />
                <span>Geser Posisi Halus (F02.5)</span>
              </div>
              <div className="grid grid-cols-5 gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => onNudgeSelection(-2, 0)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  ←2px
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(2, 0)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  2px→
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(0, -2)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  ↑2px
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(0, 2)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  ↓2px
                </button>
                <button
                  type="button"
                  onClick={onRespaceReset}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Transformasi Cepat Gatra / Seleksi */}
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <span className="font-semibold block">Transformasi Nada &amp; Durasi</span>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onTransformSelection('retrograde')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Balik Urutan
                </button>
                <button
                  type="button"
                  onClick={() => onTransformSelection('invert')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Inversi Melodi
                </button>
                <button
                  type="button"
                  onClick={() => onTransformSelection('doubleDuration')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Gandakan Durasi
                </button>
                <button
                  type="button"
                  onClick={() => onTransformSelection('halfDuration')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Bagi Dua Durasi
                </button>
                <button
                  type="button"
                  onClick={onSwapLayers12}
                  className="col-span-2 py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Tukar Lapisan 1 ↔ 2 (Shift+V)
                </button>
              </div>
            </div>

            {/* Pilih Serupa (F02.3) */}
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <div className="flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875]" />
                <span>Pilih Serupa (F02.3)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectSimilar('degree')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[11px]"
                >
                  Nada Sama
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSimilar('kolotomik')}
                  className="py-1.5 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[11px]"
                >
                  Kolotomik Sama
                </button>
              </div>
            </div>

            {/* Filter Seleksi (F02.2) */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-semibold">
                <Filter className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875]" />
                <span>Filter Hapus/Ubah Seleksi (F02.2)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {(
                  [
                    ['nada', 'Nada'],
                    ['kolotomik', 'Kolotomik'],
                    ['harga', 'Tanda Harga'],
                    ['vokal', 'Ornamen Vokal'],
                    ['rebab', 'Tanda Rebab'],
                    ['kendhang', 'Kendhang'],
                    ['penanda', 'Penanda'],
                    ['lirik', 'Cakepan'],
                  ] as Array<[keyof SelectionFilter, string]>
                ).map(([k, lbl]) => (
                  <label key={k} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectionFilter[k]}
                      onChange={(e) => onSetSelectionFilter({ [k]: e.target.checked })}
                      className="accent-[#7A4A2B]"
                    />
                    <span>{lbl}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: PARTITUR & INSTRUMEN (F03.3, F07.2, F08.1, F08.3) */}
        {tab === 'partitur' && (
          <>
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5">
              <span className="font-semibold block">Properti Partitur</span>
              <div>
                <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                  Judul Gendhing
                </label>
                <input
                  type="text"
                  value={score.judul}
                  onChange={(e) => onUpdateScore({ judul: e.target.value }, 'Ubah judul')}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                    Laras
                  </label>
                  <select
                    value={score.laras}
                    onChange={(e) => onRequestChangeLaras(e.target.value as Laras)}
                    className={inputCls}
                  >
                    <option value="slendro">Sléndro</option>
                    <option value="pelog">Pélog</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                    Pathĕt
                  </label>
                  <select
                    value={score.pathet}
                    onChange={(e) =>
                      onUpdateScore({ pathet: e.target.value as Pathet }, 'Ubah pathet')
                    }
                    className={inputCls}
                  >
                    {score.laras === 'slendro' ? (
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
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                    Nada Dasar (1 =)
                  </label>
                  <select
                    value={score.nadaDasar}
                    onChange={(e) =>
                      onUpdateScore({ nadaDasar: e.target.value }, 'Ubah nada dasar')
                    }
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
                  <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
                    Gaya Staf (F10.3)
                  </label>
                  <select
                    value={score.gayaStaf ?? 'standar'}
                    onChange={(e) =>
                      onUpdateScore({ gayaStaf: e.target.value }, 'Ubah gaya staf')
                    }
                    className={inputCls}
                  >
                    <option value="standar">Standar Kepatihan</option>
                    <option value="ringkas">Ringkas (Banyak Gatra)</option>
                    <option value="cetak-besar">Cetak Besar</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bagian Aktif (F07.2) */}
            {activeBagian && (
              <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    Bagian ke-{activeCell.bagianIdx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onMoveSection(activeCell.bagianIdx, -1)}
                      disabled={activeCell.bagianIdx === 0}
                      title="Pindah bagian ke atas"
                      className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] disabled:opacity-30"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveSection(activeCell.bagianIdx, 1)}
                      disabled={activeCell.bagianIdx >= score.bagian.length - 1}
                      title="Pindah bagian ke bawah"
                      className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] disabled:opacity-30"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={activeBagian.label}
                  onChange={(e) =>
                    onUpdateSectionMeta(activeCell.bagianIdx, { label: e.target.value })
                  }
                  placeholder="Label bagian (mis. Buka, Umpak)"
                  className={inputCls}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={activeBagian.irama ?? ''}
                    onChange={(e) =>
                      onUpdateSectionMeta(activeCell.bagianIdx, {
                        irama: e.target.value as Irama,
                      })
                    }
                    className={inputCls}
                  >
                    <option value="">Ikuti Partitur</option>
                    <option value="I">Irama I</option>
                    <option value="II">Irama II</option>
                    <option value="III">Irama III</option>
                  </select>
                  <select
                    value={activeBagian.laras ?? ''}
                    onChange={(e) =>
                      onUpdateSectionMeta(activeCell.bagianIdx, {
                        laras: e.target.value ? (e.target.value as Laras) : undefined,
                      })
                    }
                    className={inputCls}
                  >
                    <option value="">Laras Partitur</option>
                    <option value="slendro">Sléndro</option>
                    <option value="pelog">Pélog</option>
                  </select>
                </div>
              </div>
            )}

            {/* Manajemen Instrumen (F08.1 & F08.3) */}
            {activeBagian && (
              <div className="space-y-2">
                <span className="font-semibold block">
                  Instrumen di {activeBagian.label} (F08)
                </span>
                <div className="space-y-2">
                  {activeBagian.instrumen.map((ins, iIdx) => (
                    <div
                      key={ins.id}
                      className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold truncate">
                          {ins.label || INSTRUMENT_LABELS[ins.jenis]}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onReorderInstrument(activeCell.bagianIdx, iIdx, -1)}
                            disabled={iIdx === 0}
                            className="p-1 rounded hover:bg-[#F0EBE2] disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onReorderInstrument(activeCell.bagianIdx, iIdx, 1)}
                            disabled={iIdx >= activeBagian.instrumen.length - 1}
                            className="p-1 rounded hover:bg-[#F0EBE2] disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          {activeBagian.instrumen.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRemoveInstrument(activeCell.bagianIdx, iIdx)}
                              className="p-1 rounded hover:text-[#A3271B]"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <select
                          value={ins.jenis}
                          onChange={(e) =>
                            onChangeInstrumentType(
                              activeCell.bagianIdx,
                              iIdx,
                              e.target.value as InstrumentType
                            )
                          }
                          title="Ubah jenis instrumen dengan mempertahankan nada (F08.3)"
                          className={inputCls}
                        >
                          {(Object.keys(INSTRUMENT_LABELS) as InstrumentType[]).map((t) => (
                            <option key={t} value={t}>
                              {INSTRUMENT_LABELS[t]}
                            </option>
                          ))}
                        </select>
                        <select
                          value={ins.notasiTampil ?? ''}
                          onChange={(e) =>
                            onSetInstrumentNotation(
                              activeCell.bagianIdx,
                              iIdx,
                              e.target.value ? (e.target.value as NotationMode) : undefined
                            )
                          }
                          title="Notasi per instrumen (F08.1)"
                          className={inputCls}
                        >
                          <option value="">Ikut Partitur</option>
                          <option value="kepatihan">Kepatihan</option>
                          <option value="angka">Not Angka</option>
                          <option value="ganda">Ganda</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 3: PENJELAJAH & LINIMASA GENDHING (F04.1 & F04.2) */}
        {tab === 'penjelajah' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                <Compass className="w-3.5 h-3.5 text-[#7A4A2B]" />
                Linimasa &amp; Struktur
              </span>
              <span className="font-mono-tabular">
                {score.bagian.length} bag · {totalGatraAll} gtr
              </span>
            </div>

            {/* Linimasa Visual Gatra */}
            <div className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-1.5">
              <span className="block text-[10px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                Peta Linimasa Gatra (klik untuk lompat):
              </span>
              <div className="space-y-1.5">
                {score.bagian.map((bag, bIdx) => {
                  const primaryGatra = bag.instrumen[0]?.gatra ?? [];
                  return (
                    <div key={bag.id} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold truncate">{bag.label}</span>
                        <span className="font-mono-tabular text-[#6B6257]">
                          {bag.irama ? `Ir.${bag.irama}` : ''}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-0.5">
                        {primaryGatra.map((gtr, gIdx) => {
                          const hasGong = gtr.sel.some((c) =>
                            c.token.some((t) => t.tipe === 'nada' && t.mod.includes('G'))
                          );
                          const hasKenong = gtr.sel.some((c) =>
                            c.token.some((t) => t.tipe === 'nada' && t.mod.includes('N'))
                          );
                          const isHere =
                            activeCell.bagianIdx === bIdx && activeCell.gatraIdx === gIdx;
                          return (
                            <button
                              key={gtr.id}
                              type="button"
                              onClick={() =>
                                onSelectAddress({
                                  bagianIdx: bIdx,
                                  instrumenIdx: 0,
                                  gatraIdx: gIdx,
                                  selIdx: 0,
                                })
                              }
                              title={`${bag.label} · Gatra ${gIdx + 1}${hasGong ? ' (Gòng)' : hasKenong ? ' (Kĕnòng)' : ''}`}
                              className={`h-4 min-w-[16px] px-1 rounded-[2px] text-[9px] font-mono-tabular border ${
                                isHere
                                  ? 'bg-[#7A4A2B] text-white border-[#7A4A2B]'
                                  : hasGong
                                  ? 'bg-[#9A6B1F]/25 border-[#9A6B1F] text-[#8A5A00] dark:text-[#F0C070]'
                                  : hasKenong
                                  ? 'bg-[#2F6F4A]/15 border-[#2F6F4A]/50'
                                  : 'bg-white dark:bg-[#1E1A16] border-[#DDD5C8] dark:border-[#3A342C]'
                              }`}
                            >
                              {gIdx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              value={navQuery}
              onChange={(e) => setNavQuery(e.target.value)}
              placeholder="Cari bagian atau instrumen..."
              className={inputCls}
            />

            <div className="space-y-2">
              {score.bagian
                .map((bag, bIdx) => ({ bag, bIdx }))
                .filter(
                  ({ bag }) =>
                    !navQuery.trim() ||
                    bag.label.toLowerCase().includes(navQuery.toLowerCase()) ||
                    bag.instrumen.some((i) =>
                      (i.label || INSTRUMENT_LABELS[i.jenis])
                        .toLowerCase()
                        .includes(navQuery.toLowerCase())
                    )
                )
                .map(({ bag, bIdx }) => (
                  <div
                    key={bag.id}
                    className="rounded border border-[#DDD5C8] dark:border-[#3A342C] p-2 space-y-1.5"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onSelectAddress({
                          bagianIdx: bIdx,
                          instrumenIdx: 0,
                          gatraIdx: 0,
                          selIdx: 0,
                        })
                      }
                      className="w-full text-left font-semibold text-xs hover:text-[#7A4A2B] dark:hover:text-[#E2A875] flex items-center justify-between"
                    >
                      <span>{bag.label || `Bagian ${bIdx + 1}`}</span>
                      <span className="text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                        {bag.instrumen[0]?.gatra.length ?? 0} gtr
                      </span>
                    </button>
                    <div className="pl-2 space-y-1">
                      {bag.instrumen.map((ins, iIdx) => (
                        <button
                          key={ins.id}
                          type="button"
                          onClick={() =>
                            onSelectAddress({
                              bagianIdx: bIdx,
                              instrumenIdx: iIdx,
                              gatraIdx: 0,
                              selIdx: 0,
                            })
                          }
                          className={`w-full text-left px-1.5 py-0.5 rounded text-[11px] flex items-center justify-between ${
                            activeCell.bagianIdx === bIdx && activeCell.instrumenIdx === iIdx
                              ? 'bg-[#7A4A2B]/12 text-[#7A4A2B] dark:text-[#E2A875] font-semibold'
                              : 'text-[#6B6257] dark:text-[#B5AB9C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            {ins.label || INSTRUMENT_LABELS[ins.jenis]}
                          </span>
                          <span className="font-mono-tabular">{ins.gatra.length}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3B: TINJAUAN, KOMENTAR GATRA & SNAPSHOT VERSI */}
        {tab === 'tinjau' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <span className="font-semibold block">
                Catatan Tinjauan (Gatra {activeCell.gatraIdx + 1})
              </span>
              <textarea
                rows={2}
                value={activeGatra?.komentar ?? ''}
                onChange={(e) =>
                  onSetGatraComment(
                    activeCell.bagianIdx,
                    activeCell.instrumenIdx,
                    activeCell.gatraIdx,
                    e.target.value
                  )
                }
                placeholder="Tambahkan catatan revisi atau cengkòk gatra ini..."
                className={inputCls}
              />
            </div>

            <div className="pb-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
              <span className="font-semibold block">Simpan Snapshot Versi</span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const lbl = snapshotName.trim() || `Revisi ${snapshots.length + 1}`;
                  onSaveSnapshot(lbl);
                  setSnapshotName('');
                }}
                className="flex gap-1"
              >
                <input
                  type="text"
                  value={snapshotName}
                  onChange={(e) => setSnapshotName(e.target.value)}
                  placeholder="Nama versi (mis. Garap Ladrang)"
                  className={inputCls}
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded bg-[#7A4A2B] text-white font-semibold shrink-0"
                >
                  Simpan
                </button>
              </form>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold block">
                Daftar Versi Tersimpan ({snapshots.length})
              </span>
              {snapshots.length === 0 ? (
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Belum ada snapshot versi untuk partitur ini.
                </p>
              ) : (
                snapshots.map((snap) => {
                  const snapGatra = snap.score.bagian.reduce(
                    (s, b) => s + (b.instrumen[0]?.gatra.length ?? 0),
                    0
                  );
                  const diffGatra = totalGatraAll - snapGatra;
                  return (
                    <div
                      key={snap.id}
                      className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold truncate">{snap.nama}</span>
                        <span className="text-[10px] font-mono-tabular text-[#6B6257]">
                          {snapGatra} gtr ({diffGatra >= 0 ? `+${diffGatra}` : diffGatra} skrg)
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#6B6257]">
                        <span>
                          {new Date(snap.dibuatPada).toLocaleString('id-ID', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setCompareSnapId((cur) => (cur === snap.id ? null : snap.id))
                            }
                            className="text-[#2F6F4A] dark:text-[#7CC79A] font-semibold hover:underline"
                          >
                            {compareSnapId === snap.id ? 'Tutup Banding' : 'Bandingkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRestoreSnapshot(snap)}
                            className="text-[#7A4A2B] dark:text-[#E2A875] font-semibold hover:underline"
                          >
                            Pulihkan
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="text-[#A3271B] hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                      {compareSnapId === snap.id && (() => {
                        const diff = computeSnapshotDiff(score, snap.score);
                        return (
                          <div className="mt-1.5 pt-1.5 border-t border-dashed border-[#DDD5C8] dark:border-[#3A342C] text-[10px] space-y-1 bg-[#F7F4EE]/70 dark:bg-[#27221C]/60 p-1.5 rounded">
                            <div className="font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                              Perbandingan vs Versi Aktif: {diff.changedCellCount} ketukan berubah ·{' '}
                              {diff.gatraDelta >= 0 ? `+${diff.gatraDelta}` : diff.gatraDelta} gatra
                            </div>
                            {diff.metadataChanges.map((m, idx) => (
                              <div key={idx} className="text-[#8A5A00] dark:text-[#F0C070]">
                                • {m}
                              </div>
                            ))}
                            {diff.sectionDiffs.map((sd, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between text-[#6B6257] dark:text-[#B5AB9C]"
                              >
                                <span className="truncate">{sd.label}</span>
                                <span className="font-mono-tabular">
                                  {sd.gatraSnap}→{sd.gatraNow} gtr ({sd.changedCells} ubah)
                                </span>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 4: RIWAYAT UNDO 200 LANGKAH (F02.6) */}
        {tab === 'riwayat' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <History className="w-3.5 h-3.5 text-[#7A4A2B]" />
                Riwayat Perintah (maks. 200)
              </span>
              <span className="font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                {past.length} aksi
              </span>
            </div>

            {past.length === 0 && future.length === 0 ? (
              <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                Belum ada riwayat perubahan pada sesi ini.
              </p>
            ) : (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onJumpToHistory(-1)}
                  className={`w-full text-left px-2 py-1 rounded text-[11px] border ${
                    past.length === 0
                      ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 font-semibold'
                      : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2]'
                  }`}
                >
                  Keadaan Awal Sesi
                </button>
                {past.map((entry, idx) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onJumpToHistory(idx)}
                    className={`w-full text-left px-2 py-1 rounded text-[11px] border flex items-center justify-between gap-2 ${
                      idx === past.length - 1
                        ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 font-semibold text-[#7A4A2B] dark:text-[#E2A875]'
                        : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {entry.label}
                    </span>
                    <span className="text-[10px] font-mono-tabular text-[#6B6257] shrink-0">
                      {new Date(entry.timestamp).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </button>
                ))}
                {future.map((entry, idx) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onJumpToHistory(past.length + idx)}
                    className="w-full text-left px-2 py-1 rounded text-[11px] border border-dashed border-[#DDD5C8] dark:border-[#3A342C] text-[#6B6257] opacity-65 hover:opacity-100"
                  >
                    ↪ (Redo) {entry.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: VALIDASI (F17.1 & F07.7) */}
        {tab === 'validasi' && (
          <div className="space-y-3">
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={onAutofillKolotomik}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold text-xs"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Isi Otomatis Kolotomik (F07.7)</span>
              </button>
              <button
                type="button"
                onClick={onRelocateSelaKolotomik}
                className="w-full py-1.5 px-2.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-xs"
              >
                Pindahkan Kolotomik dari Sela
              </button>
            </div>

            {issues.length === 0 ? (
              <div className="p-3 rounded border border-[#2F6F4A]/30 bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#7CC79A] text-xs">
                Tidak ada galat atau peringatan validasi. Partitur siap ekspor dan cetak.
              </div>
            ) : (
              <div className="space-y-1.5">
                {issues.map((issue) => (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => onSelectAddress(issue.lokasi)}
                    className={`w-full text-left p-2 rounded border text-[11px] space-y-0.5 ${
                      issue.tingkat === 'galat'
                        ? 'border-[#A3271B]/50 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]'
                        : 'border-[#8A5A00]/40 bg-[#8A5A00]/10 text-[#8A5A00] dark:text-[#F0C070]'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-semibold">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>{issue.tingkat === 'galat' ? 'Galat (Blokir Ekspor)' : 'Peringatan'}</span>
                    </div>
                    <p>{issue.pesan}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
