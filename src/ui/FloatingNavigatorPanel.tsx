import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, GripHorizontal, Maximize2, Minimize2, X, ZoomIn } from 'lucide-react';
import { CellAddress, Score } from '../model/types';
import { formatShortcutForOS } from '../notasi/platform';

interface FloatingNavigatorPanelProps {
  score: Score;
  activeCell: CellAddress;
  playingAddress: CellAddress | null;
  zoomPercent: number;
  onChangeZoom: (z: number) => void;
  onSelectAddress: (addr: CellAddress) => void;
  onClose: () => void;
}

export const FloatingNavigatorPanel: React.FC<FloatingNavigatorPanelProps> = ({
  score,
  activeCell,
  playingAddress,
  zoomPercent,
  onChangeZoom,
  onSelectAddress,
  onClose,
}) => {
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(20, window.innerWidth - 360) : 640,
    y: typeof window !== 'undefined' ? Math.max(96, window.innerHeight - 360) : 340,
  }));
  const [minimized, setMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ px: number; py: number; sx: number; sy: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const clampPos = useCallback((rawX: number, rawY: number) => {
    if (typeof window === 'undefined') return { x: rawX, y: rawY };
    const w = panelRef.current?.offsetWidth ?? 320;
    const h = panelRef.current?.offsetHeight ?? 240;
    return {
      x: Math.round(Math.max(12, Math.min(window.innerWidth - w - 12, rawX))),
      y: Math.round(Math.max(58, Math.min(window.innerHeight - Math.min(h, 120) - 12, rawY))),
    };
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const next = clampPos(
        dragRef.current.sx + (e.clientX - dragRef.current.px),
        dragRef.current.sy + (e.clientY - dragRef.current.py)
      );
      setPos(next);
    };
    const onUp = () => {
      dragRef.current = null;
      setIsDragging(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDragging, clampPos]);

  return (
    <aside
      ref={panelRef}
      aria-label="Navigator partitur mengambang"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className={`no-print fixed z-30 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[#1F1B16] dark:text-[#F3EFE8] shadow-xl flex flex-col select-none ${
        minimized ? 'w-60' : 'w-80'
      }`}
    >
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          e.preventDefault();
          dragRef.current = { px: e.clientX, py: e.clientY, sx: pos.x, sy: pos.y };
          setIsDragging(true);
        }}
        className="px-3 py-2 border-b border-[#DDD5C8] dark:border-[#3A342C] bg-[#F0EBE2] dark:bg-[#27221C] rounded-t-lg flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 text-[#6B6257] shrink-0" />
          <Compass className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875] shrink-0" />
          <span className="text-xs font-semibold truncate">Navigator</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            aria-label={minimized ? 'Perluas navigator' : 'Ciutkan navigator'}
            className="p-1 rounded hover:bg-white/70 dark:hover:bg-[#1E1A16] text-[#6B6257]"
          >
            {minimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup navigator"
            title={`Tutup (${formatShortcutForOS('Ctrl+Alt+N')})`}
            className="p-1 rounded hover:bg-white/70 dark:hover:bg-[#1E1A16] text-[#6B6257]"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-3 space-y-3 text-xs">
          {/* Peta Mini Gatra */}
          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {score.bagian.map((bag, bIdx) => {
              const gatraList = bag.instrumen[0]?.gatra ?? [];
              return (
                <div key={bag.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                    <span className="font-semibold truncate">{bag.label}</span>
                    <span className="font-mono-tabular">{gatraList.length} gtr</span>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {gatraList.map((gtr, gIdx) => {
                      const hasGong = gtr.sel.some((c) =>
                        c.token.some((t) => t.tipe === 'nada' && t.mod.includes('G'))
                      );
                      const hasKenong = gtr.sel.some((c) =>
                        c.token.some((t) => t.tipe === 'nada' && t.mod.includes('N'))
                      );
                      const isPlayhead =
                        playingAddress?.bagianIdx === bIdx && playingAddress?.gatraIdx === gIdx;
                      const isActive =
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
                              barisTangan: 'kanan',
                            })
                          }
                          title={`${bag.label} · Gatra ${gIdx + 1}${hasGong ? ' (Gòng)' : hasKenong ? ' (Kĕnòng)' : ''}${gtr.komentar ? ' · Ada catatan' : ''}`}
                          className={`relative h-5 rounded-[2px] border text-[10px] font-mono-tabular flex items-center justify-center transition-colors ${
                            isPlayhead
                              ? 'bg-[#9A6B1F] text-white border-[#9A6B1F]'
                              : isActive
                              ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : hasGong
                              ? 'bg-[#9A6B1F]/20 border-[#9A6B1F] text-[#8A5A00] dark:text-[#F0C070]'
                              : hasKenong
                              ? 'bg-[#2F6F4A]/15 border-[#2F6F4A]/50'
                              : 'bg-[#F7F4EE] dark:bg-[#27221C] border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                          }`}
                        >
                          {gIdx + 1}
                          {gtr.komentar && (
                            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-[#A3271B]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legenda + Zoom Slider */}
          <div className="pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C] space-y-2">
            <div className="flex items-center justify-between text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
              <span>Kursor: #Coklat · Gòng: #Emas · Kĕnòng: #Hijau</span>
            </div>
            <div className="flex items-center gap-2">
              <ZoomIn className="w-3.5 h-3.5 text-[#6B6257] shrink-0" />
              <input
                type="range"
                min={50}
                max={200}
                step={5}
                value={zoomPercent}
                onChange={(e) => onChangeZoom(Number(e.target.value))}
                aria-label="Zoom partitur navigator"
                className="flex-1 accent-[#7A4A2B]"
              />
              <span className="w-10 text-right font-mono-tabular text-[11px]">{zoomPercent}%</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
