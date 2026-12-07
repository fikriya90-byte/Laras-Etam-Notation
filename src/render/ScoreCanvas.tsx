import React, { useRef, useState } from 'react';
import {
  Cell,
  CellAddress,
  Gatra,
  InstrumentTrack,
  InstrumentType,
  LayerNumber,
  NotationMode,
  Score,
  Token,
} from '../model/types';
import { getGatraDurationBeats } from '../model/validation';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { resolveScoreWildcards } from '../notasi/wildcards';
import { KepatihanTokenView } from './KepatihanTokenView';
import { AngkaTokenView } from './AngkaTokenView';
import { getCellLayerTokens, getSelectedCellIndices } from '../editor/reducer';
import { Copy, CornerDownLeft, FilePlus2, Lock, Plus, Trash2 } from 'lucide-react';

export type CanvasViewMode = 'page' | 'continuous' | 'panorama' | 'parts';

interface ScoreCanvasProps {
  score: Score;
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  layerFilter?: 'all' | LayerNumber;
  hideEmptyTracks?: boolean;
  customPartOrder?: InstrumentType[];
  pengingatLarasBaris?: boolean;
  selectionAnchor: CellAddress | null;
  explicitSelection: CellAddress[] | null;
  playingAddress: CellAddress | null;
  zoomPercent: number;
  viewMode: CanvasViewMode;
  extractInstrumentFilter?: InstrumentType | 'all';
  useNativeFont: boolean;
  enableSs01?: boolean;
  istirahatPanjangOtomatis?: boolean;
  deskTexture?: 'klasik' | 'jati' | 'slate';
  showHandles?: boolean;
  readOnly?: boolean;
  onSelectCell: (addr: CellAddress, extendSelection?: boolean) => void;
  onUpdateLirik: (addr: CellAddress, lirik: string) => void;
  onUpdateJariRebab: (addr: CellAddress, jari: string) => void;
  onUpdateNamaTabuhan: (
    bagianIdx: number,
    instrumenIdx: number,
    gatraIdx: number,
    nama: string
  ) => void;
  onToggleBreak: (
    bagianIdx: number,
    instrumenIdx: number,
    gatraIdx: number,
    kind: 'baris' | 'halaman'
  ) => void;
  onAddGatra: (bagianIdx: number, instrumenIdx: number) => void;
  onDuplicateGatra: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onRemoveGatra: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onRemoveInstrument: (bagianIdx: number, instrumenIdx: number) => void;
  onRemoveSection: (bagianIdx: number) => void;
  onOpenHeaderModal: () => void;
}

export const INSTRUMENT_LABELS: Record<InstrumentType, string> = {
  balungan: 'Balungan',
  bonangan: 'Bonangan',
  gambangan: 'Gambangan',
  gendheran: 'Gĕndèran',
  sitheran: 'Sitèran',
  rebaban: 'Rĕbaban',
  kendhangan: 'Kĕndhangan',
  vokal: 'Vokal / Koor',
};

const PATHEK_LABEL: Record<string, string> = {
  nem: 'Ěněm',
  sanga: 'Sångå',
  manyura: 'Manyurå',
  lima: 'Limå',
  barang: 'Barang',
  bem: 'Bĕm',
};

const PAPER_WIDTH_PX: Record<string, number> = {
  A4: 794,
  F4: 812,
  Letter: 816,
};

function isSameAddress(a: CellAddress | null, b: CellAddress): boolean {
  if (!a) return false;
  return (
    a.bagianIdx === b.bagianIdx &&
    a.instrumenIdx === b.instrumenIdx &&
    a.gatraIdx === b.gatraIdx &&
    a.selIdx === b.selIdx &&
    (a.barisTangan ?? 'kanan') === (b.barisTangan ?? 'kanan')
  );
}

function isGatraPureSelaRest(gatra: Gatra): boolean {
  if (gatra.sel.length === 0) return false;
  return gatra.sel.every(
    (c) =>
      c.token.length === 1 &&
      c.token[0].tipe === 'sela' &&
      (!c.token[0].mod || c.token[0].mod.length === 0) &&
      (!c.tanganKiri || c.tanganKiri.length === 0) &&
      !c.lirik
  );
}

function renderTokenGroup(
  tokens: Token[],
  mode: NotationMode,
  useNativeFont: boolean,
  enableSs01: boolean,
  fontSizePt: number
): React.ReactNode {
  if (tokens.length === 0) {
    return (
      <span className="inline-block w-3 h-5 border-b border-dashed border-[#DDD5C8] dark:border-[#3A342C] opacity-60" />
    );
  }

  const renderKepatihanTokens = () => {
    const groups: Array<{ harga: 'J' | 'K' | 'L' | null; items: Token[] }> = [];
    for (const tok of tokens) {
      const mods = 'mod' in tok && tok.mod ? tok.mod : [];
      const h: 'J' | 'K' | 'L' | null = mods.includes('L')
        ? 'L'
        : mods.includes('K')
        ? 'K'
        : mods.includes('J')
        ? 'J'
        : null;
      const last = groups[groups.length - 1];
      if (last && h !== null && last.harga === h) {
        last.items.push(tok);
      } else {
        groups.push({ harga: h, items: [tok] });
      }
    }

    return (
      <span className="inline-flex items-center justify-center gap-[1px]">
        {groups.map((grp, gIdx) => {
          if (!grp.harga || useNativeFont) {
            return (
              <React.Fragment key={gIdx}>
                {grp.items.map((tok, tIdx) => (
                  <KepatihanTokenView
                    key={tIdx}
                    token={tok}
                    useNativeFont={useNativeFont}
                    enableSs01={enableSs01}
                    fontSizePt={fontSizePt}
                  />
                ))}
              </React.Fragment>
            );
          }

          const lineCount = grp.harga === 'L' ? 3 : grp.harga === 'K' ? 2 : 1;
          return (
            <span key={gIdx} className="relative inline-flex items-center gap-[2px] pt-[1px]">
              <span
                className="pointer-events-none absolute left-0 right-0 flex flex-col gap-[1.5px]"
                style={{ top: '-0.12em' }}
              >
                {Array.from({ length: lineCount }).map((_, li) => (
                  <span key={li} className="block h-[1.3px] bg-current w-full" />
                ))}
              </span>
              {grp.items.map((tok, tIdx) => (
                <KepatihanTokenView
                  key={tIdx}
                  token={tok}
                  useNativeFont={false}
                  enableSs01={enableSs01}
                  fontSizePt={fontSizePt}
                  inSubBeatGroup
                />
              ))}
            </span>
          );
        })}
      </span>
    );
  };

  const renderAngkaTokens = (compact = false) => (
    <span className="inline-flex items-center justify-center gap-0.5">
      {tokens.map((tok, idx) => (
        <AngkaTokenView key={idx} token={tok} compact={compact} />
      ))}
    </span>
  );

  if (mode === 'angka') return renderAngkaTokens(false);
  if (mode === 'kepatihan') return renderKepatihanTokens();

  return (
    <span className="inline-flex flex-col items-center gap-1">
      <span className="text-[0.82em] text-[#6B6257] dark:text-[#B5AB9C] border-b border-[#DDD5C8] dark:border-[#3A342C] pb-0.5 px-1">
        {renderAngkaTokens(true)}
      </span>
      <span>{renderKepatihanTokens()}</span>
    </span>
  );
}

export const ScoreCanvas: React.FC<ScoreCanvasProps> = ({
  score,
  activeCell,
  activeLayer,
  layerFilter = 'all',
  hideEmptyTracks = false,
  customPartOrder,
  pengingatLarasBaris = true,
  selectionAnchor,
  explicitSelection,
  playingAddress,
  zoomPercent,
  viewMode,
  extractInstrumentFilter = 'all',
  useNativeFont,
  enableSs01 = false,
  istirahatPanjangOtomatis = true,
  deskTexture = 'klasik',
  showHandles = false,
  readOnly = false,
  onSelectCell,
  onUpdateLirik,
  onUpdateJariRebab,
  onUpdateNamaTabuhan,
  onToggleBreak,
  onAddGatra,
  onDuplicateGatra,
  onRemoveGatra,
  onRemoveInstrument,
  onRemoveSection,
  onOpenHeaderModal,
}) => {
  const [expandedLongRestKey, setExpandedLongRestKey] = useState<string | null>(null);
  const draggingRef = useRef(false);

  const fontSizePt = score.fontSizePt ?? 18;
  const deskBgClass =
    deskTexture === 'jati'
      ? 'bg-[#E3D3BE] dark:bg-[#1A140E]'
      : deskTexture === 'slate'
      ? 'bg-[#DDE3EA] dark:bg-[#11151B]'
      : '';

  const scale = zoomPercent / 100;
  const gatraCols = Math.max(1, Math.min(8, score.gatraPerBaris || 4));
  const paperType = score.kertas ?? 'A4';
  const isLandscape = score.orientasi === 'landscape';
  const baseW = PAPER_WIDTH_PX[paperType] ?? 794;
  const sheetWidthPx = isLandscape ? Math.round(baseW * 1.28) : baseW;
  const marginPx = Math.round((score.marginMm ?? 15) * 2.2);
  const bwClass = score.cetakHitamPutih !== false ? 'print-bw' : '';
  const systemGapPx = score.jarakSistemPx ?? 24;
  const barGapPx = score.jarakBarisPx ?? 12;

  const explicitSet = new Set(
    (explicitSelection ?? []).map(
      (a) => `${a.bagianIdx}-${a.instrumenIdx}-${a.gatraIdx}-${a.selIdx}-${a.barisTangan ?? 'kanan'}`
    )
  );

  const getCellHighlightClass = (addr: CellAddress, selectedSet: Set<string>): string => {
    const isPlaying = isSameAddress(playingAddress, addr);
    const isActive = isSameAddress(activeCell, addr);
    const key = `${addr.bagianIdx}-${addr.instrumenIdx}-${addr.gatraIdx}-${addr.selIdx}-${addr.barisTangan ?? 'kanan'}`;
    const isSelected =
      selectedSet.has(`${addr.gatraIdx}-${addr.selIdx}-${addr.barisTangan ?? 'kanan'}`) ||
      explicitSet.has(key);

    if (isPlaying) {
      return 'bg-[#E8C170]/45 ring-2 ring-[#9A6B1F] dark:bg-[#9A6B1F]/40';
    }
    if (isActive && !readOnly) {
      return 'ring-2 ring-[#7A4A2B] dark:ring-[#E2A875] bg-[#F0EBE2]/80 dark:bg-[#27221C]';
    }
    if (isSelected) {
      return 'bg-[#7A4A2B]/15 dark:bg-[#E2A875]/20';
    }
    return readOnly ? '' : 'hover:bg-[#F0EBE2]/60 dark:hover:bg-[#27221C]/60';
  };

  const renderGatra = (
    gatra: Gatra,
    gatraIdx: number,
    displayBarNumber: number | null,
    bagianIdx: number,
    instrumenIdx: number,
    ins: InstrumentTrack,
    selectedSet: Set<string>
  ) => {
    const notationMode = ins.notasiTampil ?? score.notasi;
    const isTwoHand = ['bonangan', 'gambangan', 'gendheran', 'sitheran'].includes(ins.jenis);
    const isRebab = ins.jenis === 'rebaban';
    const isVokal = ins.jenis === 'vokal';
    const beats = getGatraDurationBeats(gatra);
    const hasBeatMismatch = ins.jenis !== 'kendhangan' && beats > 0 && Math.abs(beats - 4) > 0.01;
    const isGatraFocused =
      !readOnly &&
      activeCell.bagianIdx === bagianIdx &&
      activeCell.instrumenIdx === instrumenIdx &&
      activeCell.gatraIdx === gatraIdx;

    return (
      <div
        key={gatra.id}
        className={`group/gatra relative flex flex-col border rounded-sm transition-colors ${
          hasBeatMismatch
            ? 'border-[#8A5A00] dark:border-[#F0C070] bg-[#8A5A00]/5'
            : 'border-[#DDD5C8] dark:border-[#3A342C]'
        } px-2 py-2.5 ${gatra.pemisahHalaman ? 'print-page-break' : ''}`}
      >
        {gatra.teksSistem && (
          <div className="mb-1 text-[11px] font-semibold text-[#7A4A2B] dark:text-[#E2A875]">
            {resolveScoreWildcards(gatra.teksSistem, score)}
          </div>
        )}

        {gatra.komentar && (
          <div
            title={gatra.komentar}
            className="no-print mb-1 text-[10px] text-[#8A5A00] dark:text-[#F0C070] truncate border-b border-dashed border-[#8A5A00]/30 pb-0.5"
          >
            Catatan: {gatra.komentar}
          </div>
        )}

        {displayBarNumber !== null && (
          <span className="absolute -top-2.5 left-1.5 px-1 bg-white dark:bg-[#1E1A16] text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
            {displayBarNumber}
          </span>
        )}

        {!readOnly && (
          <div
            className={`no-print absolute -top-2.5 right-1 flex items-center gap-0.5 bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded px-1 py-0.5 text-[10px] transition-opacity ${
              isGatraFocused ? 'opacity-100' : 'opacity-0 group-hover/gatra:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleBreak(bagianIdx, instrumenIdx, gatraIdx, 'baris')}
              title="Pemisah baris (system break)"
              className={`p-0.5 ${
                gatra.pemisahBaris
                  ? 'text-[#7A4A2B] dark:text-[#E2A875]'
                  : 'text-[#6B6257] dark:text-[#B5AB9C]'
              }`}
            >
              <CornerDownLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onToggleBreak(bagianIdx, instrumenIdx, gatraIdx, 'halaman')}
              title="Pemisah halaman (page break)"
              className={`p-0.5 ${
                gatra.pemisahHalaman
                  ? 'text-[#7A4A2B] dark:text-[#E2A875]'
                  : 'text-[#6B6257] dark:text-[#B5AB9C]'
              }`}
            >
              <FilePlus2 className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicateGatra(bagianIdx, instrumenIdx, gatraIdx)}
              title="Gandakan gatra"
              className="p-0.5 text-[#6B6257] hover:text-[#7A4A2B] dark:text-[#B5AB9C]"
            >
              <Copy className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onRemoveGatra(bagianIdx, instrumenIdx, gatraIdx)}
              title="Hapus gatra"
              className="p-0.5 text-[#6B6257] hover:text-[#A3271B] dark:text-[#B5AB9C]"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}

        <div
          className="grid gap-1 items-end"
          style={{
            gridTemplateColumns: `repeat(${gatra.sel.length}, minmax(1.85rem, 1fr))`,
          }}
        >
          {gatra.sel.map((cell: Cell, selIdx: number) => {
            const addr: CellAddress = {
              bagianIdx,
              instrumenIdx,
              gatraIdx,
              selIdx,
              barisTangan: 'kanan',
              lapisan: activeLayer,
            };
            const displayLayer = layerFilter === 'all' ? activeLayer : layerFilter;
            const hl = getCellHighlightClass(addr, selectedSet);
            const activeTokens = getCellLayerTokens(cell, {
              barisTangan: 'kanan',
              lapisan: displayLayer,
            });
            const otherLayers = ([1, 2, 3, 4] as LayerNumber[]).filter((ly) => {
              if (ly === displayLayer) return false;
              const arr = ly === 1 ? cell.token : cell.lapisan?.[ly] ?? [];
              return arr.length > 0;
            });

            return (
              <div
                key={cell.id}
                className="flex flex-col items-center relative"
                style={
                  cell.offsetX ? { transform: `translateX(${cell.offsetX}px)` } : undefined
                }
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    if (readOnly) return;
                    draggingRef.current = true;
                    onSelectCell(addr, e.shiftKey);
                  }}
                  onMouseEnter={() => {
                    if (readOnly || !draggingRef.current) return;
                    onSelectCell(addr, true);
                  }}
                  onMouseUp={() => {
                    draggingRef.current = false;
                  }}
                  aria-label={`Bagian ${bagianIdx + 1} gatra ${gatraIdx + 1} ketukan ${selIdx + 1}`}
                  className={`relative min-w-[1.85rem] min-h-[2.45rem] px-1 pt-2.5 pb-1 flex flex-col items-center justify-center rounded-sm text-[17pt] transition-colors focus-visible:outline-2 focus-visible:outline-[#7A4A2B] ${hl}`}
                >
                  {showHandles && (cell.offsetX || activeTokens.some((t) => t.tipe === 'nada' && (t.offsetX || t.offsetY))) && (
                    <span className="no-print absolute -top-2 left-1/2 -translate-x-1/2 px-1 bg-[#7A4A2B] text-white text-[8px] font-mono-tabular leading-tight">
                      ↔{cell.offsetX ?? 0}px
                    </span>
                  )}
                  {renderTokenGroup(
                    activeTokens,
                    notationMode,
                    useNativeFont,
                    enableSs01,
                    fontSizePt
                  )}
                  {layerFilter === 'all' &&
                    otherLayers.map((ly) => {
                      const polyTokens = ly === 1 ? cell.token : cell.lapisan?.[ly] ?? [];
                      return (
                        <span
                          key={ly}
                          className="text-[10px] leading-none opacity-65 text-[#7A4A2B] dark:text-[#E2A875] mt-0.5"
                          title={`Lapisan ${ly}`}
                        >
                          {renderTokenGroup(
                            polyTokens,
                            notationMode,
                            useNativeFont,
                            enableSs01,
                            Math.max(10, Math.round(fontSizePt * 0.62))
                          )}
                        </span>
                      );
                    })}
                </button>

                {isRebab && (
                  <input
                    type="text"
                    readOnly={readOnly}
                    value={cell.jariRebab ?? ''}
                    onChange={(e) => onUpdateJariRebab(addr, e.target.value)}
                    placeholder="·"
                    maxLength={5}
                    aria-label={`Posisi jari rebab gatra ${gatraIdx + 1} ketukan ${selIdx + 1}`}
                    className="mt-0.5 w-8 text-center text-xs font-mono-tabular bg-transparent border-b border-transparent focus:border-[#7A4A2B] focus:outline-none text-[#6B6257] dark:text-[#B5AB9C]"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                )}

                {isVokal && (
                  <input
                    type="text"
                    readOnly={readOnly}
                    value={cell.lirik ?? ''}
                    onChange={(e) => onUpdateLirik(addr, e.target.value)}
                    placeholder="—"
                    aria-label={`Cakepan vokal gatra ${gatraIdx + 1} ketukan ${selIdx + 1}`}
                    className="mt-1 min-w-[2.5rem] w-full text-left text-xs font-serif bg-transparent border-b border-transparent hover:border-[#DDD5C8] focus:border-[#7A4A2B] focus:outline-none px-0.5"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                )}
              </div>
            );
          })}
        </div>

        {isTwoHand && (
          <>
            <div className="my-1 border-t border-[#1F1B16] dark:border-[#B5AB9C]" />
            <div
              className="grid gap-1 items-start"
              style={{
                gridTemplateColumns: `repeat(${gatra.sel.length}, minmax(1.85rem, 1fr))`,
              }}
            >
              {gatra.sel.map((cell, selIdx) => {
                const addr: CellAddress = {
                  bagianIdx,
                  instrumenIdx,
                  gatraIdx,
                  selIdx,
                  barisTangan: 'kiri',
                  lapisan: 1,
                };
                const hl = getCellHighlightClass(addr, selectedSet);
                return (
                  <button
                    key={`${cell.id}-kiri`}
                    type="button"
                    onClick={(e) => !readOnly && onSelectCell(addr, e.shiftKey)}
                    className={`min-w-[1.85rem] min-h-[2.2rem] px-1 py-1 flex items-center justify-center rounded-sm text-[17pt] transition-colors ${hl}`}
                  >
                    {renderTokenGroup(
                      cell.tanganKiri ?? [],
                      notationMode,
                      useNativeFont,
                      enableSs01,
                      18
                    )}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              readOnly={readOnly}
              value={gatra.namaTabuhan ?? ''}
              onChange={(e) =>
                onUpdateNamaTabuhan(bagianIdx, instrumenIdx, gatraIdx, e.target.value)
              }
              placeholder="Nama tabuhan..."
              className="mt-1.5 w-full text-right text-[11px] italic text-[#6B6257] dark:text-[#B5AB9C] bg-transparent border-b border-transparent focus:border-[#7A4A2B] focus:outline-none"
              autoCapitalize="off"
              autoCorrect="off"
            />
          </>
        )}
      </div>
    );
  };

  const renderTrackContent = (
    ins: InstrumentTrack,
    bagianIdx: number,
    instrumenIdx: number,
    barCounterStart: number
  ) => {
    const selectedIndices = getSelectedCellIndices(score, selectionAnchor, activeCell);
    const selectedSet = new Set<string>();
    if (
      selectedIndices &&
      activeCell.bagianIdx === bagianIdx &&
      activeCell.instrumenIdx === instrumenIdx
    ) {
      selectedIndices.forEach((s) =>
        selectedSet.add(`${s.gatraIdx}-${s.selIdx}-${activeCell.barisTangan ?? 'kanan'}`)
      );
    }

    // F07.5 Kompres istirahat panjang + F07.6 Pemisah baris (system break)
    type RenderSlot =
      | { kind: 'gatra'; gatra: Gatra; gatraIdx: number; barNum: number | null }
      | { kind: 'longRest'; startIdx: number; count: number; key: string };

    const slots: RenderSlot[] = [];
    let i = 0;
    while (i < ins.gatra.length) {
      const restRunStart = i;
      const isFocusedInsideRun =
        activeCell.bagianIdx === bagianIdx &&
        activeCell.instrumenIdx === instrumenIdx &&
        activeCell.gatraIdx >= i;
      if (istirahatPanjangOtomatis && isGatraPureSelaRest(ins.gatra[i])) {
        let j = i;
        while (j < ins.gatra.length && isGatraPureSelaRest(ins.gatra[j])) {
          j += 1;
        }
        const count = j - i;
        const runKey = `${bagianIdx}-${instrumenIdx}-${restRunStart}`;
        const containsActive =
          isFocusedInsideRun && activeCell.gatraIdx < j;
        if (count >= 3 && !containsActive && expandedLongRestKey !== runKey) {
          slots.push({ kind: 'longRest', startIdx: i, count, key: runKey });
          i = j;
          continue;
        }
      }
      const num =
        score.nomorGatra === 'mati' ? null : barCounterStart + i;
      slots.push({ kind: 'gatra', gatra: ins.gatra[i], gatraIdx: i, barNum: num });
      i += 1;
    }

    // Kelompokkan ke baris sesuai gatraPerBaris dan pemisahBaris
    const rows: RenderSlot[][] = [];
    let currentRow: RenderSlot[] = [];
    for (const slot of slots) {
      currentRow.push(slot);
      const breakAfter = slot.kind === 'gatra' && slot.gatra.pemisahBaris;
      if (currentRow.length >= gatraCols || breakAfter) {
        rows.push(currentRow);
        currentRow = [];
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    return (
      <div key={ins.id} className="flex flex-col" style={{ gap: `${barGapPx}px` }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#6B6257] dark:text-[#B5AB9C]">
            {ins.label || INSTRUMENT_LABELS[ins.jenis]}
            {ins.notasiTampil && ins.notasiTampil !== score.notasi
              ? ` · ${ins.notasiTampil}`
              : ''}
          </span>
          {!readOnly && (
            <div className="no-print flex items-center gap-3">
              <button
                type="button"
                onClick={() => onAddGatra(bagianIdx, instrumenIdx)}
                className="inline-flex items-center gap-1 text-xs text-[#7A4A2B] dark:text-[#E2A875] hover:underline whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Gatra
              </button>
              {score.bagian[bagianIdx].instrumen.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveInstrument(bagianIdx, instrumenIdx)}
                  className="text-xs text-[#6B6257] hover:text-[#A3271B] dark:text-[#B5AB9C]"
                >
                  Hapus Baris
                </button>
              )}
            </div>
          )}
        </div>

        <div className={viewMode === 'panorama' ? 'flex items-start gap-3 overflow-x-auto pb-2 relative' : 'space-y-2.5'}>
          {viewMode === 'panorama' && (
            <div className="no-print sticky left-0 z-10 w-24 shrink-0 self-stretch bg-[#F0EBE2]/95 dark:bg-[#27221C]/95 border border-[#DDD5C8] dark:border-[#3A342C] rounded-sm p-2 flex flex-col justify-between text-[10px] shadow-sm">
              <div>
                <div className="font-semibold text-[#7A4A2B] dark:text-[#E2A875] truncate">
                  {ins.label || INSTRUMENT_LABELS[ins.jenis]}
                </div>
                <div className="text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                  {score.laras === 'slendro' ? 'Sléndro' : 'Pélog'}
                </div>
                <div className="text-[#6B6257] dark:text-[#B5AB9C]">
                  {PATHEK_LABEL[score.pathet] ?? score.pathet}
                </div>
              </div>
              <div className="font-mono-tabular text-[9px] text-[#6B6257] dark:text-[#B5AB9C] pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C]">
                {ins.gatra.length} gtr
              </div>
            </div>
          )}
          {rows.map((rowSlots, rIdx) => (
            <div
              key={rIdx}
              className={viewMode === 'panorama' ? 'flex items-start gap-3 shrink-0' : 'grid gap-3'}
              style={
                viewMode === 'panorama'
                  ? undefined
                  : {
                      gridTemplateColumns: `repeat(${gatraCols}, minmax(0, 1fr))`,
                    }
              }
            >
              {rowSlots.map((slot) => {
                if (slot.kind === 'longRest') {
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      onClick={() => {
                        setExpandedLongRestKey(slot.key);
                        if (!readOnly) {
                          onSelectCell({
                            bagianIdx,
                            instrumenIdx,
                            gatraIdx: slot.startIdx,
                            selIdx: 0,
                            barisTangan: 'kanan',
                          });
                        }
                      }}
                      title="Klik untuk membuka istirahat panjang"
                      className="col-span-1 border border-dashed border-[#DDD5C8] dark:border-[#3A342C] rounded-sm px-3 py-4 flex flex-col items-center justify-center bg-[#F0EBE2]/50 dark:bg-[#27221C]/60 hover:border-[#7A4A2B]"
                    >
                      <span className="text-xs font-mono-tabular font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                        |━━ {slot.count} gatra ━━|
                      </span>
                      <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                        Istirahat panjang (klik untuk ubah)
                      </span>
                    </button>
                  );
                }
                return renderGatra(
                  slot.gatra,
                  slot.gatraIdx,
                  slot.barNum,
                  bagianIdx,
                  instrumenIdx,
                  ins,
                  selectedSet
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderScoreHeader = (subtitleSuffix?: string, pageNum = 1, totalPages = 1) => (
    <header
      onClick={() => !readOnly && onOpenHeaderModal()}
      role={readOnly ? undefined : 'button'}
      tabIndex={readOnly ? undefined : 0}
      onKeyDown={(e) => {
        if (!readOnly && (e.key === 'Enter' || e.key === ' ')) onOpenHeaderModal();
      }}
      title={readOnly ? undefined : 'Klik untuk menyunting judul, laras, pathet, atau bentuk gendhing'}
      className={`${
        readOnly ? '' : 'cursor-pointer hover:bg-[#F0EBE2]/40 dark:hover:bg-[#27221C]/40'
      } relative border-b border-[#DDD5C8] dark:border-[#3A342C] pb-5 mb-6 text-center rounded-md px-4 py-2 transition-colors`}
    >
      {score.formatTerkunci && (
        <span
          title="Format tata letak terkunci"
          className="no-print absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-mono-tabular text-[#7A4A2B] dark:text-[#E2A875] border border-[#DDD5C8] dark:border-[#3A342C] px-1.5 py-0.5 rounded bg-white dark:bg-[#1E1A16]"
        >
          <Lock className="w-2.5 h-2.5" />
          <span>Terkunci</span>
        </span>
      )}
      <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1F1B16] dark:text-[#F3EFE8] text-balance">
        {resolveScoreWildcards(score.judul || 'Tanpa Judul', score, pageNum, totalPages)}
      </h1>
      <p className="mt-1.5 text-sm font-medium text-[#6B6257] dark:text-[#B5AB9C]">
        Laras {score.laras === 'slendro' ? 'Sléndro' : 'Pélog'} · Pathet{' '}
        {PATHEK_LABEL[score.pathet] ?? score.pathet}
        {score.irama ? ` · Irama ${score.irama}` : ''}
        {subtitleSuffix ? ` · ${subtitleSuffix}` : ''}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#6B6257] dark:text-[#B5AB9C] font-mono-tabular">
        <span>1 = {score.nadaDasar}</span>
        <span aria-hidden="true">·</span>
        <span>Birama {score.birama}</span>
        <span aria-hidden="true">·</span>
        <span>Tempo {score.tempo} BPM</span>
        {score.pengarang && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-sans">
              {resolveScoreWildcards(score.pengarang, score, pageNum, totalPages)}
            </span>
          </>
        )}
        {score.sumber && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-sans italic">
              {resolveScoreWildcards(score.sumber, score, pageNum, totalPages)}
            </span>
          </>
        )}
      </div>
    </header>
  );

  const renderPageFooter = (pageNum: number, totalPages: number) => (
    <footer className="print-footer mt-10 pt-4 border-t border-[#DDD5C8] dark:border-[#3A342C] text-[8pt] text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <p>{KRIDHAMARDAWA_CREDIT}</p>
      <span className="font-mono-tabular whitespace-nowrap shrink-0">
        Halaman {pageNum} / {totalPages} · {paperType}
      </span>
    </footer>
  );

  // Mode Ekstrak Partitur per Instrumen (F08.2 & U12)
  if (viewMode === 'parts') {
    const presentTypes = Array.from(
      new Set(score.bagian.flatMap((b) => b.instrumen.map((i) => i.jenis)))
    );
    const orderedTypes = customPartOrder
      ? [
          ...customPartOrder.filter((t) => presentTypes.includes(t)),
          ...presentTypes.filter((t) => !customPartOrder.includes(t)),
        ]
      : presentTypes;
    const allTypes = orderedTypes.filter(
      (t) => extractInstrumentFilter === 'all' || t === extractInstrumentFilter
    );

    return (
      <div
        className={`flex-1 overflow-auto p-4 md:p-8 flex flex-col items-center gap-8 ${deskBgClass}`}
        onMouseUp={() => {
          draggingRef.current = false;
        }}
      >
        {allTypes.map((jenis, pIdx) => {
          let runningBar = 1;
          return (
            <div
              key={jenis}
              className={`print-sheet ${bwClass} bg-white dark:bg-[#1E1A16] text-[#1F1B16] dark:text-[#F3EFE8] border border-[#DDD5C8] dark:border-[#3A342C] shadow-sm w-full transition-transform origin-top ${
                pIdx < allTypes.length - 1 ? 'print-page-break' : ''
              }`}
              style={{
                maxWidth: `${sheetWidthPx}px`,
                padding: `${marginPx}px`,
                transform: scale !== 1 ? `scale(${scale})` : undefined,
              }}
            >
              {renderScoreHeader(`Bagian Instrumen: ${INSTRUMENT_LABELS[jenis]}`, pIdx + 1, allTypes.length)}
              <div className="space-y-6">
                {score.bagian.map((bag, bIdx) => {
                  if (score.nomorGatra === 'reset') runningBar = 1;
                  const tracks = bag.instrumen
                    .map((ins, iIdx) => ({ ins, iIdx }))
                    .filter((x) => x.ins.jenis === jenis);
                  if (tracks.length === 0) return null;
                  const sectionStart = runningBar;
                  runningBar += tracks[0].ins.gatra.length;
                  return (
                    <section key={bag.id} className="avoid-break">
                      <h2 className="font-display text-lg font-semibold mb-2">
                        {bag.label}
                        {bag.irama ? ` (Irama ${bag.irama})` : ''}
                      </h2>
                      {tracks.map(({ ins, iIdx }) =>
                        renderTrackContent(ins, bIdx, iIdx, sectionStart)
                      )}
                    </section>
                  );
                })}
              </div>
              {renderPageFooter(pIdx + 1, allTypes.length)}
            </div>
          );
        })}
      </div>
    );
  }

  // Mode Panorama, Kontinu, atau Halaman (F11.1)
  let runningBarNum = 1;
  const pages =
    viewMode === 'continuous' || viewMode === 'panorama'
      ? [score.bagian.map((b, idx) => ({ b, idx }))]
      : score.bagian.map((b, idx) => [{ b, idx }]);

  const isTrackEmpty = (ins: InstrumentTrack, bIdx: number, iIdx: number) => {
    if (activeCell.bagianIdx === bIdx && activeCell.instrumenIdx === iIdx) return false;
    return ins.gatra.every((g) =>
      g.sel.every(
        (c) =>
          c.token.length === 0 &&
          (!c.tanganKiri || c.tanganKiri.length === 0) &&
          !c.lirik
      )
    );
  };

  return (
    <div
      className={`flex-1 overflow-auto p-4 md:p-8 flex flex-col items-center gap-8 ${deskBgClass}`}
      onMouseUp={() => {
        draggingRef.current = false;
      }}
    >
      {pages.map((pageSections, pageIdx) => (
        <div
          key={pageIdx}
          className={`print-sheet ${bwClass} bg-white dark:bg-[#1E1A16] text-[#1F1B16] dark:text-[#F3EFE8] border border-[#DDD5C8] dark:border-[#3A342C] shadow-sm w-full transition-transform origin-top ${
            pageIdx < pages.length - 1 ? 'print-page-break' : ''
          }`}
          style={{
            maxWidth:
              viewMode === 'panorama'
                ? '100%'
                : viewMode === 'continuous'
                ? '960px'
                : `${sheetWidthPx}px`,
            padding: `${marginPx}px`,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
            marginBottom: scale > 1 ? `${(scale - 1) * 420}px` : undefined,
          }}
        >
          {pageIdx === 0 && renderScoreHeader(undefined, pageIdx + 1, pages.length)}

          <div style={{ display: 'flex', flexDirection: 'column', gap: `${systemGapPx}px` }}>
            {pageSections.map(({ b: bagian, idx: bagianIdx }) => {
              if (score.nomorGatra === 'reset') {
                runningBarNum = 1;
              }
              const sectionBarStart = runningBarNum;
              const maxGatraLen = Math.max(1, ...(bagian.instrumen.map((i) => i.gatra.length)));
              runningBarNum += maxGatraLen;

              return (
                <section key={bagian.id} className="avoid-break">
                  <div className="flex items-center justify-between mb-3 pb-1 border-b border-[#DDD5C8] dark:border-[#3A342C]">
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <h2 className="font-display text-xl font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                        {bagian.label}
                      </h2>
                      {(bagian.laras || bagian.pathet) && (
                        <span className="text-xs text-[#6B6257] dark:text-[#B5AB9C]">
                          {bagian.laras === 'slendro' ? 'Sléndro' : bagian.laras === 'pelog' ? 'Pélog' : ''}{' '}
                          {bagian.pathet ? PATHEK_LABEL[bagian.pathet] ?? bagian.pathet : ''}
                        </span>
                      )}
                      {bagian.irama && (
                        <span className="text-xs text-[#6B6257] dark:text-[#B5AB9C]">
                          Irama {bagian.irama}
                        </span>
                      )}
                      {pengingatLarasBaris && !bagian.laras && bagianIdx > 0 && (
                        <span className="text-[10px] text-[#6B6257]/80 dark:text-[#B5AB9C]/80 font-mono-tabular">
                          (Pengingat: {score.laras === 'slendro' ? 'Sléndro' : 'Pélog'} ·{' '}
                          {PATHEK_LABEL[score.pathet] ?? score.pathet})
                        </span>
                      )}
                    </div>
                    {!readOnly && score.bagian.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveSection(bagianIdx)}
                        className="no-print text-xs text-[#6B6257] hover:text-[#A3271B] dark:text-[#B5AB9C] transition-colors"
                      >
                        Hapus Bagian
                      </button>
                    )}
                  </div>

                  <div className="space-y-5">
                    {bagian.instrumen.map((ins, instrumenIdx) => {
                      if (hideEmptyTracks && isTrackEmpty(ins, bagianIdx, instrumenIdx)) {
                        return null;
                      }
                      return renderTrackContent(ins, bagianIdx, instrumenIdx, sectionBarStart);
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {renderPageFooter(pageIdx + 1, pages.length)}
        </div>
      ))}
    </div>
  );
};
