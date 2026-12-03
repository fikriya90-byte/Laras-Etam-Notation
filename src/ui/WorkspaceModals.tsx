import React, { useMemo, useState } from 'react';
import { Play, Plus, Search, Trash2, X } from 'lucide-react';
import {
  Cell,
  CellAddress,
  EditorShortcutId,
  EditorShortcutMap,
  ModifierCode,
  MotifItem,
  PaperSize,
  Score,
} from '../model/types';
import {
  findNotePatternInScore,
  parseClipboardTextToCells,
} from '../notasi/conversion';
import { MODIFIER_META } from '../notasi/kridhamardawa';
import { SavedMacro } from '../editor/macros';
import { DEFAULT_SHORTCUTS } from '../editor/storage';
import { formatShortcutForOS } from '../notasi/platform';

const modalBackdrop =
  'no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4';
const modalCard =
  'bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full text-xs text-[#1F1B16] dark:text-[#F3EFE8]';
const inputCls =
  'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-3 py-1.5 text-xs';

/* 1. Modal Cari & Ganti (F05.1 & F05.2) */
export const FindReplaceModal: React.FC<{
  score: Score;
  onJumpToCell: (addr: CellAddress) => void;
  onReplaceModifier: (fromMod: ModifierCode, toMod: ModifierCode, onlyActiveSection: boolean) => void;
  onClose: () => void;
}> = ({ score, onJumpToCell, onReplaceModifier, onClose }) => {
  const [pattern, setPattern] = useState('2 1 2 ?');
  const [fromMod, setFromMod] = useState<ModifierCode>('N');
  const [toMod, setToMod] = useState<ModifierCode>('P');
  const [onlyActiveSec, setOnlyActiveSec] = useState(false);

  const matches = useMemo(() => findNotePatternInScore(score, pattern), [score, pattern]);

  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-lg max-h-[85vh] flex flex-col`}>
        <div className="px-5 py-3.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Cari Pola Nada &amp; Ganti Simbol (F05)</h2>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-[#F0EBE2]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <div className="space-y-2">
            <label className="font-semibold block">
              Cari Urutan Nada (pakai <code>?</code> sebagai nada bebas, <code>.</code> untuk sela)
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6B6257]" />
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Contoh: 2 1 2 ?"
                className={`${inputCls} pl-8 font-mono-tabular`}
              />
            </div>
            <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Ditemukan {matches.length} kecocokan di seluruh partitur:
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {matches.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onJumpToCell({
                      bagianIdx: m.bagianIdx,
                      instrumenIdx: m.instrumenIdx,
                      gatraIdx: m.gatraIdx,
                      selIdx: m.selIdx,
                    });
                    onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] flex items-center justify-between"
                >
                  <span>
                    {m.bagianLabel} · {m.instrumenLabel} · Gatra {m.gatraIdx + 1} K{m.selIdx + 1}
                  </span>
                  <span className="font-mono-tabular font-semibold">{m.ringkasan}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#DDD5C8] dark:border-[#3A342C] space-y-3">
            <h3 className="font-semibold">Ganti Simbol Kolotomik / Tanda Harga</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#6B6257] mb-1">Dari Simbol</label>
                <select
                  value={fromMod}
                  onChange={(e) => setFromMod(e.target.value as ModifierCode)}
                  className={inputCls}
                >
                  {(Object.keys(MODIFIER_META) as ModifierCode[]).map((c) => (
                    <option key={c} value={c}>
                      {MODIFIER_META[c].nama} ({c})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#6B6257] mb-1">Menjadi Simbol</label>
                <select
                  value={toMod}
                  onChange={(e) => setToMod(e.target.value as ModifierCode)}
                  className={inputCls}
                >
                  {(Object.keys(MODIFIER_META) as ModifierCode[]).map((c) => (
                    <option key={c} value={c}>
                      {MODIFIER_META[c].nama} ({c})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyActiveSec}
                onChange={(e) => setOnlyActiveSec(e.target.checked)}
                className="accent-[#7A4A2B]"
              />
              <span>Hanya pada bagian yang sedang aktif</span>
            </label>
            <button
              type="button"
              onClick={() => onReplaceModifier(fromMod, toMod, onlyActiveSec)}
              className="w-full py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
            >
              Ganti Semua Simbol
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Modal Pergi ke Gatra (F11.5) */
export const GotoGatraModal: React.FC<{
  score: Score;
  initialBagianIdx: number;
  onGo: (bagianIdx: number, gatraIdx: number) => void;
  onClose: () => void;
}> = ({ score, initialBagianIdx, onGo, onClose }) => {
  const [bagianIdx, setBagianIdx] = useState(initialBagianIdx);
  const [gatraNum, setGatraNum] = useState(1);
  const maxGatra = score.bagian[bagianIdx]?.instrumen[0]?.gatra.length ?? 1;

  return (
    <div className={modalBackdrop}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGo(bagianIdx, Math.max(0, Math.min(maxGatra - 1, gatraNum - 1)));
          onClose();
        }}
        className={`${modalCard} max-w-sm p-5 space-y-4`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Pergi ke Gatra</h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <div>
          <label className="block font-semibold mb-1">Bagian</label>
          <select
            value={bagianIdx}
            onChange={(e) => setBagianIdx(Number(e.target.value))}
            className={inputCls}
          >
            {score.bagian.map((b, i) => (
              <option key={b.id} value={i}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Nomor Gatra (1 – {maxGatra})</label>
          <input
            type="number"
            min={1}
            max={maxGatra}
            value={gatraNum}
            onChange={(e) => setGatraNum(Number(e.target.value) || 1)}
            className={`${inputCls} font-mono-tabular`}
            autoFocus
          />
        </div>
        <div className="flex justify-end gap-2">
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
            Lompat
          </button>
        </div>
      </form>
    </div>
  );
};

/* 3. Modal Tempel Teks Not dari Clipboard (F16.3) */
export const ClipboardImportModal: React.FC<{
  score: Score;
  onInsertCells: (cells: Cell[]) => void;
  onClose: () => void;
}> = ({ score, onInsertCells, onClose }) => {
  const [rawText, setRawText] = useState('1 2 3 . n6 j3 j5 g3');
  const parsed = useMemo(
    () => parseClipboardTextToCells(rawText, score.laras),
    [rawText, score.laras]
  );

  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-lg p-5 space-y-4`}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Tempel Teks Not Kepatihan / Angka</h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[#6B6257] dark:text-[#B5AB9C]">
          Tempel baris teks notasi (mis. <code>1 2 3 . n6 j3 j5 g3 q w e</code> atau not angka{' '}
          <code>0 -</code>) untuk dikonversi ke sel gatra.
        </p>
        <textarea
          rows={4}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          className={`${inputCls} font-mono-tabular`}
        />
        <div className="text-[11px] space-y-1">
          <p className="text-[#2F6F4A] dark:text-[#7CC79A]">
            {parsed.cells.length} not/sela berhasil dikenali.
          </p>
          {parsed.unrecognized.length > 0 && (
            <p className="text-[#A3271B] dark:text-[#F08A80]">
              Token tidak dikenal: {parsed.unrecognized.join(', ')}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={parsed.cells.length === 0}
            onClick={() => {
              onInsertCells(parsed.cells);
              onClose();
            }}
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold disabled:opacity-40"
          >
            Sisipkan ke Sel Aktif
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. Modal Pustaka Motif Gatra (F18.2) */
export const MotifLibraryModal: React.FC<{
  motifs: MotifItem[];
  onSaveCurrentGatraAsMotif: (name: string) => void;
  onInsertMotif: (motif: MotifItem) => void;
  onDeleteMotif: (id: string) => void;
  onClose: () => void;
}> = ({ motifs, onSaveCurrentGatraAsMotif, onInsertMotif, onDeleteMotif, onClose }) => {
  const [name, setName] = useState('');

  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-md max-h-[85vh] flex flex-col p-5 space-y-4`}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Pustaka Motif &amp; Cengkòk (F18.2)</h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama motif dari gatra aktif..."
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => {
              if (!name.trim()) return;
              onSaveCurrentGatraAsMotif(name.trim());
              setName('');
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#7A4A2B] text-white font-semibold shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Simpan</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {motifs.length === 0 ? (
            <p className="text-[#6B6257] dark:text-[#B5AB9C] py-6 text-center">
              Belum ada motif tersimpan. Pilih gatra lalu simpan di atas.
            </p>
          ) : (
            motifs.map((m) => (
              <div
                key={m.id}
                className="p-2.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{m.nama}</div>
                  <div className="text-[11px] text-[#6B6257]">Laras {m.laras}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onInsertMotif(m);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded bg-[#7A4A2B] text-white font-semibold"
                  >
                    Sisipkan
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMotif(m.id)}
                    className="p-1 text-[#6B6257] hover:text-[#A3271B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* 5. Modal Pintasan Keyboard yang Dapat Disesuaikan (F19.1 & F19.2) */
export const ShortcutsModal: React.FC<{
  shortcuts: EditorShortcutMap;
  onUpdateShortcuts: (next: EditorShortcutMap) => void;
  onClose: () => void;
}> = ({ shortcuts, onUpdateShortcuts, onClose }) => {
  const [draft, setDraft] = useState<EditorShortcutMap>(shortcuts);
  const [conflictWarn, setConflictWarn] = useState<string | null>(null);

  const labels: Record<EditorShortcutId, string> = {
    undo: 'Batalkan (Undo)',
    redo: 'Ulangi (Redo)',
    copy: 'Salin Seleksi',
    cut: 'Potong Seleksi',
    paste: 'Tempel',
    selectAll: 'Pilih Semua Baris',
    playPause: 'Putar / Jeda',
    stop: 'Berhenti Putar',
    findReplace: 'Cari & Ganti',
    gotoGatra: 'Pergi ke Gatra',
    focusMode: 'Mode Fokus',
    print: 'Cetak / PDF',
    save: 'Simpan Partitur',
  };

  const handleChange = (id: EditorShortcutId, val: string) => {
    const clean = val.trim();
    const dup = (Object.keys(draft) as EditorShortcutId[]).find(
      (k) => k !== id && draft[k].toLowerCase() === clean.toLowerCase()
    );
    if (dup) {
      setConflictWarn(`Bentrok pintasan "${clean}" dengan "${labels[dup]}".`);
    } else {
      setConflictWarn(null);
    }
    setDraft((prev) => ({ ...prev, [id]: clean }));
  };

  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-lg max-h-[85vh] flex flex-col p-5 space-y-4`}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Pintasan Papan Ketik (F19)</h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {conflictWarn && (
          <div className="p-2.5 rounded border border-[#A3271B]/40 bg-[#A3271B]/10 text-[#A3271B]">
            {conflictWarn}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-2">
          {(Object.keys(labels) as EditorShortcutId[]).map((id) => (
            <div key={id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium">{labels[id]}</div>
                <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C] font-mono-tabular">
                  Tampil: {formatShortcutForOS(draft[id])}
                </div>
              </div>
              <input
                type="text"
                value={draft[id]}
                onChange={(e) => handleChange(id, e.target.value)}
                className="w-36 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2.5 py-1 font-mono-tabular text-xs shrink-0"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C]">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_SHORTCUTS);
              setConflictWarn(null);
            }}
            className="text-[#6B6257] hover:underline"
          >
            Kembalikan Bawaan
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateShortcuts(draft);
                onClose();
              }}
              className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white font-semibold"
            >
              Simpan Pintasan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 6. Modal Pratinjau Cetak (F15.3) */
export const PrintPreviewModal: React.FC<{
  score: Score;
  onUpdatePaper: (patch: Partial<Score>) => void;
  onPrintNow: () => void;
  onClose: () => void;
}> = ({ score, onUpdatePaper, onPrintNow, onClose }) => {
  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-md p-5 space-y-4`}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Pratinjau Cetak &amp; PDF (F15.3)</h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Ukuran Kertas</label>
            <select
              value={score.kertas ?? 'A4'}
              onChange={(e) => onUpdatePaper({ kertas: e.target.value as PaperSize })}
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
                onUpdatePaper({ orientasi: e.target.value as 'portrait' | 'landscape' })
              }
              className={inputCls}
            >
              <option value="portrait">Potret</option>
              <option value="landscape">Lanskap</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={score.cetakHitamPutih !== false}
            onChange={(e) => onUpdatePaper({ cetakHitamPutih: e.target.checked })}
            className="accent-[#7A4A2B]"
          />
          <span>Cetak Hitam Putih (tinta tajam tanpa warna latar, F10.6)</span>
        </label>

        <div className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] text-[11px] space-y-1">
          <div>
            <strong>Halaman:</strong> {score.bagian.length} bagian · margin {score.marginMm ?? 15} mm
          </div>
          <div>
            <strong>Footer wajib:</strong> Credit KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat
            tercetak di setiap halaman.
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPrintNow();
            }}
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white font-semibold"
          >
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
    </div>
  );
};

/* 7. Modal Daftar Makro Aman (OPSIONAL F20.1) */
export const MacroModal: React.FC<{
  macros: SavedMacro[];
  onPlayMacro: (m: SavedMacro) => void;
  onDeleteMacro: (id: string) => void;
  onClose: () => void;
}> = ({ macros, onPlayMacro, onDeleteMacro, onClose }) => (
  <div className={modalBackdrop}>
    <div className={`${modalCard} max-w-md p-5 space-y-4`}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Makro Rekaman (Opsional · F20.1)</h2>
        <button type="button" onClick={onClose}>
          <X className="w-4 h-4" />
        </button>
      </div>
      {macros.length === 0 ? (
        <p className="text-[#6B6257] dark:text-[#B5AB9C]">
          Belum ada makro. Gunakan tombol &quot;Rekam Makro&quot; di tab Alat untuk merekam urutan
          ketukan.
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {macros.map((m) => (
            <div
              key={m.id}
              className="p-2.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between"
            >
              <div>
                <div className="font-semibold">{m.nama}</div>
                <div className="text-[11px] text-[#6B6257]">{m.steps.length} langkah</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onPlayMacro(m);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#7A4A2B] text-white font-semibold"
                >
                  <Play className="w-3 h-3" />
                  <span>Jalankan</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteMacro(m.id)}
                  className="p-1 text-[#6B6257] hover:text-[#A3271B]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

/* 8. Modal Konflik Sinkronisasi Tab/Perangkat (<conflict>) */
export const ConflictModal: React.FC<{
  cloudTitle: string;
  onLoadCloudVersion: () => void;
  onSaveLocalAsCopy: () => void;
}> = ({ cloudTitle, onLoadCloudVersion, onSaveLocalAsCopy }) => (
  <div className={modalBackdrop}>
    <div className={`${modalCard} max-w-md p-6 space-y-4`}>
      <h2 className="font-display text-xl font-bold">
        Pembaruan Terbaru Terdeteksi di Cloud
      </h2>
      <p className="text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
        Partitur <strong>{cloudTitle}</strong> diperbarui dari tab atau perangkat lain sementara
        Anda memiliki perubahan lokal yang belum tersinkronisasi.
      </p>
      <div className="flex flex-col sm:flex-row justify-end gap-2">
        <button
          type="button"
          onClick={onSaveLocalAsCopy}
          className="px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] font-medium"
        >
          Simpan Perubahan Ini Sebagai Salinan
        </button>
        <button
          type="button"
          onClick={onLoadCloudVersion}
          className="px-4 py-2 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
        >
          Muat Versi Terbaru
        </button>
      </div>
    </div>
  </div>
);

/* 9. Modal Impor Proyek Mode Tamu Pasca-Login */
export const GuestImportModal: React.FC<{
  guestCount: number;
  onImportAll: () => void;
  onSkip: () => void;
}> = ({ guestCount, onImportAll, onSkip }) => (
  <div className={modalBackdrop}>
    <div className={`${modalCard} max-w-md p-6 space-y-4`}>
      <h2 className="font-display text-xl font-bold">
        Impor Proyek dari Mode Tamu?
      </h2>
      <p className="text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
        Terdapat <strong>{guestCount} partitur</strong> yang Anda buat di Mode Tamu sebelum masuk
        akun. Apakah Anda ingin mengimpor semuanya ke penyimpanan Cloud akun ini?
      </p>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onSkip}
          className="px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
        >
          Nanti Saja
        </button>
        <button
          type="button"
          onClick={onImportAll}
          className="px-4 py-2 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
        >
          Impor ke Akun Cloud
        </button>
      </div>
    </div>
  </div>
);

/* 10. Modal Sisipkan Teks Staf / Teks Sistem (F09.2) */
export const InsertTextModal: React.FC<{
  jenis: 'staf' | 'sistem';
  onSave: (isi: string) => void;
  onClose: () => void;
}> = ({ jenis, onSave, onClose }) => {
  const [text, setText] = useState('');
  return (
    <div className={modalBackdrop}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(text);
          onClose();
        }}
        className={`${modalCard} max-w-sm p-5 space-y-3`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            {jenis === 'sistem' ? 'Teks Sistem (Atas Gatra)' : 'Teks Staf (Sel Aktif)'}
          </h2>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={jenis === 'sistem' ? 'Mis. Irama II / Buka Cěluk' : 'Mis. rĕbab sĕsĕg'}
          className={inputCls}
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white font-semibold"
          >
            Terapkan
          </button>
        </div>
      </form>
    </div>
  );
};

/* 11. Tur Interaktif 3 Langkah (F23.2) */
export const TourOverlay: React.FC<{
  step: number;
  onNext: () => void;
  onClose: () => void;
}> = ({ step, onNext, onClose }) => {
  const steps = [
    {
      title: '1. Input Cepat Kepatihan & Keypad',
      desc: 'Ketik angka 1–7 untuk nada tengah, Q–U untuk oktaf rendah, Shift+1..7 untuk oktaf tinggi, atau gunakan Panah Atas/Bawah untuk mengubah nada.',
    },
    {
      title: '2. Kolotomik, Tanda Harga & Inspektor',
      desc: 'Tekan N/P/G/= sebelum nada untuk kolotomik, J/K/L untuk tanda harga, serta buka tab Inspektor untuk Riwayat 200 langkah & Validasi.',
    },
    {
      title: '3. Audio Gamelan & Ekspor Lengkap',
      desc: 'Atur Mixer 8-kanal atau embat laras di Perangkat (F14), lalu ekspor partitur ke PDF, PNG, TXT Kridhamardawa, JSON, MIDI, atau WAV 16-bit.',
    },
  ];
  const cur = steps[Math.max(0, Math.min(steps.length - 1, step))];

  return (
    <div className={modalBackdrop}>
      <div className={`${modalCard} max-w-md p-6 space-y-4`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono-tabular font-semibold text-[#7A4A2B] dark:text-[#E2A875]">
            Tur Singkat · Langkah {step + 1} / {steps.length}
          </span>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <h2 className="font-display text-2xl font-bold">{cur.title}</h2>
        <p className="text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">{cur.desc}</p>
        <div className="flex justify-between pt-2">
          <button
            type="button"
            onClick={onClose}
            className="text-[#6B6257] hover:underline"
          >
            Lewati Tur
          </button>
          <button
            type="button"
            onClick={step >= steps.length - 1 ? onClose : onNext}
            className="px-4 py-1.5 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
          >
            {step >= steps.length - 1 ? 'Selesai' : 'Lanjut'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 12. Modal Pencarian Perintah Cepat (Ctrl+/) */
export interface CommandItem {
  id: string;
  label: string;
  kategori: string;
  shortcut?: string;
  run: () => void;
}

export const CommandSearchModal: React.FC<{
  commands: CommandItem[];
  onClose: () => void;
}> = ({ commands, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.kategori.toLowerCase().includes(q) ||
        (c.shortcut && c.shortcut.toLowerCase().includes(q))
    );
  }, [commands, query]);

  const safeIdx = filtered.length === 0 ? 0 : Math.min(selectedIdx, filtered.length - 1);

  const runItem = (item?: CommandItem) => {
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <div className={modalBackdrop} onClick={onClose}>
      <div
        className={`${modalCard} max-w-lg max-h-[75vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runItem(filtered[safeIdx]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="Cari perintah, alat, tampilan, atau ekspor (mis. Gatra, Panorama, Mixer)..."
            className="flex-1 bg-transparent outline-none text-xs text-[#1F1B16] dark:text-[#F3EFE8] placeholder:text-[#6B6257]"
            autoFocus
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian perintah"
            className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[#6B6257] dark:text-[#B5AB9C]">
              Tidak ada perintah yang cocok dengan &quot;{query}&quot;.
            </p>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                type="button"
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => runItem(cmd)}
                className={`w-full text-left px-3 py-2 rounded flex items-center justify-between gap-3 transition-colors ${
                  idx === safeIdx
                    ? 'bg-[#7A4A2B]/12 dark:bg-[#E2A875]/15 text-[#7A4A2B] dark:text-[#E2A875]'
                    : 'hover:bg-[#F7F4EE] dark:hover:bg-[#27221C]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{cmd.label}</div>
                  <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                    {cmd.kategori}
                  </div>
                </div>
                {cmd.shortcut && (
                  <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[#6B6257] dark:text-[#B5AB9C] shrink-0">
                    {formatShortcutForOS(cmd.shortcut)}
                  </span>
                )}
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 flex items-center justify-between text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
          <span>Gunakan ↑/↓ untuk memilih, Enter untuk menjalankan</span>
          <span className="font-mono-tabular">{filtered.length} perintah</span>
        </div>
      </div>
    </div>
  );
};

