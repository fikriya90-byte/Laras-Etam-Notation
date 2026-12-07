import React, { useState } from 'react';
import {
  ArrowDownUp,
  CheckCircle2,
  ClipboardPaste,
  Compass,
  Copy,
  Eye,
  FilePlus2,
  GraduationCap,
  HelpCircle,
  Keyboard,
  Layers,
  Lock,
  Maximize2,
  Music,
  Play,
  Plus,
  Redo2,
  Scissors,
  Search,
  Sliders,
  Sparkles,
  Square,
  Type,
  Undo2,
  Wand2,
} from 'lucide-react';
import {
  BarNumberMode,
  LayerNumber,
  NotationMode,
  PageOrientation,
  PaperSize,
  Score,
} from '../model/types';
import { CanvasViewMode } from '../render/ScoreCanvas';
import { formatShortcutForOS } from '../notasi/platform';

export type RibbonTabId =
  | 'beranda'
  | 'nada'
  | 'gatra'
  | 'kolotomik'
  | 'tataletak'
  | 'tampilan'
  | 'putar'
  | 'alat';

interface RibbonTabBarProps {
  score: Score;
  activeInputMode: 'angka' | 'kepatihan';
  activeLayer: LayerNumber;
  canUndo: boolean;
  canRedo: boolean;
  pasteMode: 'overwrite' | 'insert';
  viewMode: CanvasViewMode;
  zoomPercent: number;
  focusMode: boolean;
  inspectorOpen: boolean;
  isPlaying: boolean;
  midiConnected: boolean;
  macroRecording: boolean;
  hasMacros: boolean;
  layerFilter: 'all' | LayerNumber;
  hideEmptyTracks: boolean;
  showVirtualKeyboard: boolean;
  navigatorOpen: boolean;
  showHandles: boolean;
  deskTexture: 'klasik' | 'jati' | 'slate';
  pinnedActions: string[];
  onTogglePinAction: (id: string) => void;
  onOpenQuickStart: () => void;
  onOpenEngraving: () => void;
  onToggleNavigator: () => void;
  onToggleShowHandles: () => void;
  onChangeDeskTexture: (d: 'klasik' | 'jati' | 'slate') => void;
  onOpenWorksheet: () => void;
  onChangeNotasi: (m: NotationMode) => void;
  onChangeInputAktif: (m: 'angka' | 'kepatihan') => void;
  onChangeLayer: (l: LayerNumber) => void;
  onChangeLayerFilter: (lf: 'all' | LayerNumber) => void;
  onToggleHideEmptyTracks: () => void;
  onToggleVirtualKeyboard: () => void;
  onSwapLayers12: () => void;
  onTransformSelection: (kind: 'retrograde' | 'invert') => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onTogglePasteMode: () => void;
  onShiftOctave: (delta: 1 | -1) => void;
  onTranspose: (step: 1 | -1) => void;
  onToggleWebMidi: () => void;
  onInsertGatraAfter: () => void;
  onInsertGatraBefore: () => void;
  onDuplicateGatra: () => void;
  onToggleBreak: (kind: 'baris' | 'halaman') => void;
  onAddSection: () => void;
  onAutofillKolotomik: () => void;
  onRelocateSelaKolotomik: () => void;
  onOpenInsertText: (jenis: 'staf' | 'sistem') => void;
  onUpdateScore: (patch: Partial<Score>, label?: string) => void;
  onChangeViewMode: (v: CanvasViewMode) => void;
  onChangeZoom: (z: number) => void;
  onToggleFocusMode: () => void;
  onToggleInspector: () => void;
  onOpenGotoGatra: () => void;
  onPlayFromStart: () => void;
  onPlayFromActiveGatra: () => void;
  onPlaySelection: () => void;
  onStop: () => void;
  onOpenMixer: () => void;
  onOpenPerangkat: () => void;
  onOpenPlaybackDictionary: () => void;
  onOpenFindReplace: () => void;
  onOpenCommandSearch: () => void;
  onOpenMotifLibrary: () => void;
  onOpenClipboardImport: () => void;
  onImportMidiFile: (f: File) => void;
  onToggleMacroRecord: () => void;
  onOpenMacros: () => void;
  onOpenShortcuts: () => void;
  onOpenHelp: () => void;
  onStartTour: () => void;
}

export const RibbonTabBar: React.FC<RibbonTabBarProps> = ({
  score,
  activeInputMode,
  activeLayer,
  canUndo,
  canRedo,
  pasteMode,
  viewMode,
  zoomPercent,
  focusMode,
  inspectorOpen,
  isPlaying,
  midiConnected,
  macroRecording,
  layerFilter,
  hideEmptyTracks,
  showVirtualKeyboard,
  navigatorOpen,
  showHandles,
  deskTexture,
  pinnedActions,
  onTogglePinAction,
  onOpenQuickStart,
  onOpenEngraving,
  onToggleNavigator,
  onToggleShowHandles,
  onChangeDeskTexture,
  onOpenWorksheet,
  onChangeNotasi,
  onChangeInputAktif,
  onChangeLayer,
  onChangeLayerFilter,
  onToggleHideEmptyTracks,
  onToggleVirtualKeyboard,
  onSwapLayers12,
  onTransformSelection,
  onUndo,
  onRedo,
  onCopy,
  onCut,
  onPaste,
  onTogglePasteMode,
  onShiftOctave,
  onTranspose,
  onToggleWebMidi,
  onInsertGatraAfter,
  onInsertGatraBefore,
  onDuplicateGatra,
  onToggleBreak,
  onAddSection,
  onAutofillKolotomik,
  onRelocateSelaKolotomik,
  onOpenInsertText,
  onUpdateScore,
  onChangeViewMode,
  onChangeZoom,
  onToggleFocusMode,
  onToggleInspector,
  onOpenGotoGatra,
  onPlayFromStart,
  onPlayFromActiveGatra,
  onPlaySelection,
  onStop,
  onOpenMixer,
  onOpenPerangkat,
  onOpenPlaybackDictionary,
  onOpenFindReplace,
  onOpenCommandSearch,
  onOpenMotifLibrary,
  onOpenClipboardImport,
  onImportMidiFile,
  onToggleMacroRecord,
  onOpenMacros,
  onOpenShortcuts,
  onOpenHelp,
  onStartTour,
}) => {
  const [tab, setTab] = useState<RibbonTabId>('beranda');
  const [customizingQuick, setCustomizingQuick] = useState(false);

  const tabs: Array<{ id: RibbonTabId; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'nada', label: 'Nada' },
    { id: 'gatra', label: 'Gatra' },
    { id: 'kolotomik', label: 'Kolotomik & Vokal' },
    { id: 'tataletak', label: 'Tata Letak' },
    { id: 'tampilan', label: 'Tampilan' },
    { id: 'putar', label: 'Putar' },
    { id: 'alat', label: 'Alat' },
  ];

  const btnCls =
    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#1F1B16] dark:text-[#F3EFE8] disabled:opacity-40 whitespace-nowrap shrink-0 transition-colors';

  const quickCatalog: Array<{ id: string; label: string; run: () => void }> = [
    { id: 'undo', label: 'Undo', run: onUndo },
    { id: 'redo', label: 'Redo', run: onRedo },
    { id: 'gatra', label: '+Gatra', run: onInsertGatraAfter },
    { id: 'autofill', label: 'Isi Kolotomik', run: onAutofillKolotomik },
    { id: 'find', label: 'Cari/Ganti', run: onOpenFindReplace },
    { id: 'mixer', label: 'Mixer', run: onOpenMixer },
  ];

  return (
    <div className="no-print bg-[#F0EBE2] dark:bg-[#27221C] border-b border-[#DDD5C8] dark:border-[#3A342C] shrink-0">
      {/* Strip Tab Ribbon (F24.1) + Bilah Cepat yang Dapat Disesuaikan (F24.3) */}
      <div className="px-3 md:px-5 flex items-center justify-between gap-4 border-b border-[#DDD5C8]/70 dark:border-[#3A342C]/80 overflow-x-auto">
        <div className="flex items-center gap-1 pt-1" role="tablist" aria-label="Tab alat editor">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-t transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-white dark:bg-[#1E1A16] text-[#7A4A2B] dark:text-[#E2A875] border-t border-x border-[#DDD5C8] dark:border-[#3A342C] font-semibold'
                  : 'text-[#6B6257] dark:text-[#B5AB9C] hover:text-[#1F1B16] dark:hover:text-[#F3EFE8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Bilah Cepat Kustom (F24.3) + Cari Perintah */}
        <div className="hidden md:flex items-center gap-1.5 py-1 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandSearch}
            title={`Cari perintah cepat (${formatShortcutForOS('Ctrl+/')})`}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] rounded bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-[#6B6257] dark:text-[#B5AB9C] whitespace-nowrap shrink-0"
          >
            <Search className="w-3 h-3" />
            <span>Cari Perintah</span>
            <span className="font-mono-tabular text-[10px] opacity-75">
              {formatShortcutForOS('Ctrl+/')}
            </span>
          </button>
          <div className="hidden xl:flex items-center gap-1.5">
            {quickCatalog
              .filter((q) => pinnedActions.includes(q.id))
              .map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={q.run}
                  className="px-2 py-0.5 text-[11px] rounded bg-white/80 dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] whitespace-nowrap shrink-0"
                >
                  {q.label}
                </button>
              ))}
            <button
              type="button"
              onClick={() => setCustomizingQuick((v) => !v)}
              title="Sesuaikan tombol bilah alat cepat (F24.3)"
              className="px-2 py-0.5 text-[11px] text-[#6B6257] dark:text-[#B5AB9C] hover:text-[#7A4A2B] whitespace-nowrap shrink-0"
            >
              {customizingQuick ? 'Selesai' : 'Sesuaikan'}
            </button>
          </div>
        </div>
      </div>

      {customizingQuick && (
        <div className="px-4 py-1.5 bg-white dark:bg-[#1E1A16] border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center gap-3 text-xs flex-wrap">
          <span className="font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
            Tampilkan di Bilah Cepat:
          </span>
          {quickCatalog.map((q) => (
            <label key={q.id} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={pinnedActions.includes(q.id)}
                onChange={() => onTogglePinAction(q.id)}
                className="accent-[#7A4A2B]"
              />
              <span>{q.label}</span>
            </label>
          ))}
        </div>
      )}

      {/* Isi Tab Aktif */}
      <div className="px-3 md:px-5 py-2 flex items-center gap-2 overflow-x-auto bg-white/75 dark:bg-[#1E1A16]/90">
        {tab === 'beranda' && (
          <>
            <button
              type="button"
              onClick={onOpenQuickStart}
              title={`Mulai Cepat / Partitur Baru (${formatShortcutForOS('Ctrl+N')})`}
              className={btnCls}
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875]" />
              <span>Baru...</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button type="button" onClick={onUndo} disabled={!canUndo} className={btnCls}>
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button type="button" onClick={onRedo} disabled={!canRedo} className={btnCls}>
              <Redo2 className="w-3.5 h-3.5" />
              <span>Redo</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button type="button" onClick={onCopy} className={btnCls}>
              <Copy className="w-3.5 h-3.5" />
              <span>Salin</span>
            </button>
            <button type="button" onClick={onCut} className={btnCls}>
              <Scissors className="w-3.5 h-3.5" />
              <span>Potong</span>
            </button>
            <button type="button" onClick={onPaste} className={btnCls}>
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Tempel</span>
            </button>
            <button
              type="button"
              onClick={onTogglePasteMode}
              title="Ubah mode tempel antara Timpa dan Sisipkan (F02.4)"
              className={btnCls}
            >
              <span>Mode Tempel: {pasteMode === 'insert' ? 'Sisipkan' : 'Timpa'}</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <div className="flex items-center rounded border border-[#DDD5C8] dark:border-[#3A342C] overflow-hidden shrink-0">
              {(['kepatihan', 'angka', 'ganda'] as NotationMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeNotasi(m)}
                  className={`px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    score.notasi === m
                      ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'bg-white dark:bg-[#1E1A16] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                  }`}
                >
                  {m === 'angka' ? 'Not Angka' : m === 'kepatihan' ? 'Kepatihan' : 'Ganda'}
                </button>
              ))}
            </div>
            {score.notasi === 'ganda' && (
              <div className="flex items-center gap-1 text-xs shrink-0">
                <span className="text-[#6B6257] dark:text-[#B5AB9C]">Input:</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeInputAktif(activeInputMode === 'kepatihan' ? 'angka' : 'kepatihan')
                  }
                  className={btnCls}
                >
                  {activeInputMode === 'kepatihan' ? 'Kepatihan' : 'Angka'}
                </button>
              </div>
            )}
          </>
        )}

        {tab === 'nada' && (
          <>
            <button type="button" onClick={() => onShiftOctave(1)} className={btnCls}>
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>Naik Oktaf</span>
            </button>
            <button type="button" onClick={() => onShiftOctave(-1)} className={btnCls}>
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>Turun Oktaf</span>
            </button>
            <button type="button" onClick={() => onTranspose(1)} className={btnCls}>
              <span>Transposisi +1</span>
            </button>
            <button type="button" onClick={() => onTranspose(-1)} className={btnCls}>
              <span>Transposisi -1</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <div className="inline-flex items-center gap-1 text-xs shrink-0">
              <Layers className="w-3.5 h-3.5 text-[#6B6257] dark:text-[#B5AB9C]" />
              <span>Lapisan:</span>
              {([1, 2, 3, 4] as LayerNumber[]).map((ly) => (
                <button
                  key={ly}
                  type="button"
                  onClick={() => onChangeLayer(ly)}
                  className={`w-6 h-6 rounded text-xs font-mono-tabular font-semibold border ${
                    activeLayer === ly
                      ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16]'
                  }`}
                >
                  {ly}
                </button>
              ))}
            </div>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button
              type="button"
              onClick={onSwapLayers12}
              title="Tukar isi Lapisan 1 dan Lapisan 2 pada sel terpilih (Shift+V)"
              className={btnCls}
            >
              <span>Tukar L1↔L2</span>
            </button>
            <button
              type="button"
              onClick={() => onTransformSelection('retrograde')}
              title="Balik urutan sel dalam gatra/seleksi"
              className={btnCls}
            >
              <span>Balik Urutan</span>
            </button>
            <button
              type="button"
              onClick={() => onTransformSelection('invert')}
              title="Cerminkan kontur melodi pada laras aktif"
              className={btnCls}
            >
              <span>Inversi</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button
              type="button"
              onClick={onToggleVirtualKeyboard}
              title={`Buka atau tutup papan nada floating (${formatShortcutForOS('Alt+K')})`}
              className={`${btnCls} ${
                showVirtualKeyboard
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
                  : ''
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>{showVirtualKeyboard ? 'Tutup Papan Floating' : 'Papan Nada Floating'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleWebMidi}
              className={`${btnCls} ${midiConnected ? 'border-[#2F6F4A] text-[#2F6F4A] dark:text-[#7CC79A]' : ''}`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{midiConnected ? 'Input MIDI Aktif (Opsional)' : 'Hubungkan MIDI (Opsional)'}</span>
            </button>
          </>
        )}

        {tab === 'gatra' && (
          <>
            <button type="button" onClick={onInsertGatraBefore} className={btnCls}>
              <Plus className="w-3.5 h-3.5" />
              <span>Sisipkan Gatra Sebelum</span>
            </button>
            <button type="button" onClick={onInsertGatraAfter} className={btnCls}>
              <Plus className="w-3.5 h-3.5" />
              <span>Sisipkan Gatra Sesudah</span>
            </button>
            <button type="button" onClick={onDuplicateGatra} className={btnCls}>
              <Copy className="w-3.5 h-3.5" />
              <span>Gandakan Gatra</span>
            </button>
            <button type="button" onClick={() => onToggleBreak('baris')} className={btnCls}>
              <span>Pemisah Baris</span>
            </button>
            <button type="button" onClick={() => onToggleBreak('halaman')} className={btnCls}>
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Pemisah Halaman</span>
            </button>
            <button type="button" onClick={onAddSection} className={btnCls}>
              <Plus className="w-3.5 h-3.5" />
              <span>Bagian Baru</span>
            </button>
          </>
        )}

        {tab === 'kolotomik' && (
          <>
            <button type="button" onClick={onAutofillKolotomik} className={btnCls}>
              <Wand2 className="w-3.5 h-3.5" />
              <span>Isi Otomatis Kolotomik (F07.7)</span>
            </button>
            <button type="button" onClick={onRelocateSelaKolotomik} className={btnCls}>
              <span>Pindahkan Kolotomik dari Sela</span>
            </button>
            <button type="button" onClick={() => onOpenInsertText('staf')} className={btnCls}>
              <Type className="w-3.5 h-3.5" />
              <span>Teks Staf</span>
            </button>
            <button type="button" onClick={() => onOpenInsertText('sistem')} className={btnCls}>
              <Type className="w-3.5 h-3.5" />
              <span>Teks Sistem</span>
            </button>
          </>
        )}

        {tab === 'tataletak' && (
          <>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Kertas:</span>
              <select
                value={score.kertas ?? 'A4'}
                onChange={(e) =>
                  onUpdateScore({ kertas: e.target.value as PaperSize }, 'Ubah ukuran kertas')
                }
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs"
              >
                <option value="A4">A4</option>
                <option value="F4">F4</option>
                <option value="Letter">Letter</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Orientasi:</span>
              <select
                value={score.orientasi ?? 'portrait'}
                onChange={(e) =>
                  onUpdateScore(
                    { orientasi: e.target.value as PageOrientation },
                    'Ubah orientasi'
                  )
                }
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs"
              >
                <option value="portrait">Potret</option>
                <option value="landscape">Lanskap</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Nomor Gatra:</span>
              <select
                value={score.nomorGatra ?? 'lanjut'}
                onChange={(e) =>
                  onUpdateScore(
                    { nomorGatra: e.target.value as BarNumberMode },
                    'Ubah penomoran gatra'
                  )
                }
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs"
              >
                <option value="lanjut">Berlanjut</option>
                <option value="reset">Reset per Bagian</option>
                <option value="mati">Sembunyikan</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Gatra/Baris:</span>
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
                className="w-12 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-1.5 py-1 text-xs font-mono-tabular"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <input
                type="checkbox"
                checked={score.cetakHitamPutih !== false}
                onChange={(e) =>
                  onUpdateScore({ cetakHitamPutih: e.target.checked }, 'Mode cetak hitam putih')
                }
                className="accent-[#7A4A2B]"
              />
              <span>Cetak Hitam Putih</span>
            </label>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button
              type="button"
              onClick={onOpenEngraving}
              title={`Aturan Ukiran & House Style (${formatShortcutForOS('Ctrl+Shift+E')})`}
              className={btnCls}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Engraving &amp; House Style</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateScore(
                  { formatTerkunci: !score.formatTerkunci },
                  score.formatTerkunci ? 'Buka kunci format' : 'Kunci format'
                )
              }
              className={`${btnCls} ${
                score.formatTerkunci
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
                  : ''
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{score.formatTerkunci ? 'Format Terkunci' : 'Kunci Format'}</span>
            </button>
          </>
        )}

        {tab === 'tampilan' && (
          <>
            <div className="flex items-center rounded border border-[#DDD5C8] dark:border-[#3A342C] overflow-hidden shrink-0">
              {(
                [
                  { id: 'page', label: 'Halaman' },
                  { id: 'continuous', label: 'Kontinu' },
                  { id: 'panorama', label: 'Panorama' },
                  { id: 'parts', label: 'Per Instrumen' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onChangeViewMode(v.id)}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === v.id
                      ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'bg-white dark:bg-[#1E1A16]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Tampil Lapisan:</span>
              <select
                value={String(layerFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeLayerFilter(val === 'all' ? 'all' : (Number(val) as LayerNumber));
                }}
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs"
              >
                <option value="all">Semua (L1–L4)</option>
                <option value="1">Hanya L1</option>
                <option value="2">Hanya L2</option>
                <option value="3">Hanya L3</option>
                <option value="4">Hanya L4</option>
              </select>
            </label>
            <button
              type="button"
              onClick={onToggleHideEmptyTracks}
              className={`${btnCls} ${
                hideEmptyTracks
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
                  : ''
              }`}
            >
              <span>{hideEmptyTracks ? 'Baris Kosong Tersembunyi' : 'Sembunyikan Baris Kosong'}</span>
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Zoom:</span>
              <select
                value={zoomPercent}
                onChange={(e) => onChangeZoom(Number(e.target.value))}
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs font-mono-tabular"
              >
                {[50, 75, 90, 100, 115, 125, 150, 175, 200].map((z) => (
                  <option key={z} value={z}>
                    {z}%
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => onChangeZoom(100)} className={btnCls}>
              <span>Sesuai Lebar</span>
            </button>
            <button type="button" onClick={onToggleFocusMode} className={btnCls}>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{focusMode ? 'Keluar Fokus' : 'Mode Fokus'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleNavigator}
              title={`Tampilkan atau sembunyikan peta Navigator (${formatShortcutForOS('Ctrl+Alt+N')})`}
              className={`${btnCls} ${
                navigatorOpen
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
                  : ''
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Navigator</span>
            </button>
            <button
              type="button"
              onClick={onToggleShowHandles}
              title={`Tampilkan penanda geser & jangkar tersembunyi (${formatShortcutForOS('Ctrl+Shift+H')})`}
              className={`${btnCls} ${
                showHandles
                  ? 'border-[#7A4A2B] text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
                  : ''
              }`}
            >
              <span>{showHandles ? 'Jangkar Tampil' : 'Penanda Jangkar'}</span>
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
              <span>Meja:</span>
              <select
                value={deskTexture}
                onChange={(e) =>
                  onChangeDeskTexture(e.target.value as 'klasik' | 'jati' | 'slate')
                }
                className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] px-2 py-1 text-xs"
              >
                <option value="klasik">Kertas Klasik</option>
                <option value="jati">Kayu Jati Karaton</option>
                <option value="slate">Slate Studio</option>
              </select>
            </label>
            <button type="button" onClick={onToggleInspector} className={btnCls}>
              <Eye className="w-3.5 h-3.5" />
              <span>{inspectorOpen ? 'Tutup Inspektor' : 'Buka Inspektor'}</span>
            </button>
            <button type="button" onClick={onOpenGotoGatra} className={btnCls}>
              <span>Pergi ke Gatra...</span>
            </button>
          </>
        )}

        {tab === 'putar' && (
          <>
            <button type="button" onClick={onPlayFromStart} className={btnCls}>
              <Play className="w-3.5 h-3.5" />
              <span>{isPlaying ? 'Jeda' : 'Putar Partitur'}</span>
            </button>
            <button type="button" onClick={onPlayFromActiveGatra} className={btnCls}>
              <Play className="w-3.5 h-3.5" />
              <span>Mulai dari Gatra Ini</span>
            </button>
            <button type="button" onClick={onPlaySelection} className={btnCls}>
              <span>Putar Seleksi</span>
            </button>
            <button type="button" onClick={onStop} className={btnCls}>
              <Square className="w-3.5 h-3.5" />
              <span>Berhenti</span>
            </button>
            <span className="h-5 w-px bg-[#DDD5C8] dark:bg-[#3A342C] mx-0.5" />
            <button type="button" onClick={onOpenMixer} className={btnCls}>
              <Sliders className="w-3.5 h-3.5" />
              <span>Mixer Audio (F13)</span>
            </button>
            <button type="button" onClick={onOpenPerangkat} className={btnCls}>
              <span>Perangkat &amp; Laras (F14)</span>
            </button>
            <button type="button" onClick={onOpenPlaybackDictionary} className={btnCls}>
              <span>Kamus Pemutaran</span>
            </button>
          </>
        )}

        {tab === 'alat' && (
          <>
            <button type="button" onClick={onOpenFindReplace} className={btnCls}>
              <Search className="w-3.5 h-3.5" />
              <span>Cari &amp; Ganti ({formatShortcutForOS('Ctrl+F')})</span>
            </button>
            <button type="button" onClick={onOpenMotifLibrary} className={btnCls}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pustaka Motif (F18)</span>
            </button>
            <button type="button" onClick={onOpenWorksheet} className={btnCls}>
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Lembar Latihan</span>
            </button>
            <button type="button" onClick={onOpenClipboardImport} className={btnCls}>
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Tempel Teks Not</span>
            </button>
            <label className={`${btnCls} cursor-pointer`}>
              <span>Impor MIDI (.mid) · Opsional</span>
              <input
                type="file"
                accept=".mid,.midi"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportMidiFile(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={onToggleMacroRecord}
              className={`${btnCls} ${macroRecording ? 'border-[#A3271B] text-[#A3271B]' : ''}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{macroRecording ? 'Hentikan Rekam Makro' : 'Rekam Makro · Opsional'}</span>
            </button>
            <button type="button" onClick={onOpenMacros} className={btnCls}>
              <span>Daftar Makro</span>
            </button>
            <button type="button" onClick={onOpenShortcuts} className={btnCls}>
              <Keyboard className="w-3.5 h-3.5" />
              <span>Pintasan</span>
            </button>
            <button type="button" onClick={onOpenHelp} className={btnCls}>
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Bantuan</span>
            </button>
            <button type="button" onClick={onStartTour} className={btnCls}>
              <span>Tur Singkat</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
