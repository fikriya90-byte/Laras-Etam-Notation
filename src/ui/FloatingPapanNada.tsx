import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Delete,
  GripHorizontal,
  Keyboard,
  Lock,
  Maximize2,
  Minimize2,
  Search,
  Unlock,
  X,
} from 'lucide-react';
import {
  Degree,
  KendhangCode,
  Laras,
  ModifierCode,
  Octave,
  PenandaCode,
} from '../model/types';
import { isDegreeAllowedInLaras } from '../model/validation';
import { KENDHANG_META, MODIFIER_META, PENANDA_META } from '../notasi/kridhamardawa';
import { formatShortcutForOS } from '../notasi/platform';
import { FloatingPadState, FloatingPadTabId } from '../editor/storage';

export type FloatingLockedDuration = 'none' | 'J' | 'K' | 'L' | 'U2';

interface FloatingPapanNadaProps {
  laras: Laras;
  modeInput: 'angka' | 'kepatihan';
  padState: FloatingPadState;
  onUpdatePadState: (patch: Partial<FloatingPadState>) => void;
  modeInputDurasi: 'durasiSebelumNada' | 'nadaSebelumDurasi';
  onChangeModeInputDurasi: (mode: 'durasiSebelumNada' | 'nadaSebelumDurasi') => void;
  lockedDuration: FloatingLockedDuration;
  onChangeLockedDuration: (dur: FloatingLockedDuration) => void;
  pendingModifiers: ModifierCode[];
  pendingPlesedan: Degree | null;
  waitingKempyung: boolean;
  onInsertNote: (derajat: Degree, oktaf: Octave, alt7?: boolean) => void;
  onInsertSela: () => void;
  onInsertPerpanjangan: () => void;
  onToggleModifier: (mod: ModifierCode) => void;
  onSetPlesedan: (deg: Degree) => void;
  onStartKempyung: () => void;
  onInsertKendhang: (kode: KendhangCode) => void;
  onInsertPenanda: (kode: PenandaCode) => void;
  onShiftActiveOctave: (delta: 1 | -1) => void;
  onTransformSelection?: (
    kind: 'retrograde' | 'invert' | 'doubleDuration' | 'halfDuration'
  ) => void;
  onSwapLayers12?: () => void;
  onRespaceReset?: () => void;
  onBackspace: () => void;
  onCancelPending: () => void;
  onClose: () => void;
}

const NOTE_OCTAVES: Array<{
  label: string;
  octave: Octave;
  keys: Array<{ deg: Degree; hotkey: string }>;
}> = [
  {
    label: 'Oktaf Tinggi (Shift+1..7)',
    octave: 1,
    keys: [
      { deg: 1, hotkey: '!1' },
      { deg: 2, hotkey: '@2' },
      { deg: 3, hotkey: '#3' },
      { deg: 4, hotkey: '$4' },
      { deg: 5, hotkey: '%5' },
      { deg: 6, hotkey: '^6' },
      { deg: 7, hotkey: '&7' },
    ],
  },
  {
    label: 'Oktaf Tengah (1–7)',
    octave: 0,
    keys: [
      { deg: 1, hotkey: '1' },
      { deg: 2, hotkey: '2' },
      { deg: 3, hotkey: '3' },
      { deg: 4, hotkey: '4' },
      { deg: 5, hotkey: '5' },
      { deg: 6, hotkey: '6' },
      { deg: 7, hotkey: '7' },
    ],
  },
  {
    label: 'Oktaf Rendah (Q–U)',
    octave: -1,
    keys: [
      { deg: 1, hotkey: 'Q' },
      { deg: 2, hotkey: 'W' },
      { deg: 3, hotkey: 'E' },
      { deg: 4, hotkey: 'R' },
      { deg: 5, hotkey: 'T' },
      { deg: 6, hotkey: 'Y' },
      { deg: 7, hotkey: 'U' },
    ],
  },
];

const KOLOTOMIK_CODES: ModifierCode[] = ['N', 'P', '=', '-', 'G', 'S0', 'S9', 'SG', 'SJ'];
const VOKAL_CODES: ModifierCode[] = ['Z', 'X', 'C', 'GR', 'JV'];
const REBAB_CODES: ModifierCode[] = ['KM', 'KR'];

const TABS: Array<{ id: FloatingPadTabId; label: string; fKey: string }> = [
  { id: 'nada', label: 'Nada & Harga', fKey: 'F7' },
  { id: 'kolotomik', label: 'Kolotomik', fKey: 'F8' },
  { id: 'kendhang', label: 'Kĕndhang (28)', fKey: 'F9' },
  { id: 'penanda', label: 'Penanda (12)', fKey: 'F10' },
  { id: 'vokal', label: 'Vokal & Rĕbab', fKey: 'F11' },
  { id: 'transformasi', label: 'Transformasi', fKey: 'F12' },
];

export const FloatingPapanNada: React.FC<FloatingPapanNadaProps> = ({
  laras,
  modeInput,
  padState,
  onUpdatePadState,
  modeInputDurasi,
  onChangeModeInputDurasi,
  lockedDuration,
  onChangeLockedDuration,
  pendingModifiers,
  pendingPlesedan,
  waitingKempyung,
  onInsertNote,
  onInsertSela,
  onInsertPerpanjangan,
  onToggleModifier,
  onSetPlesedan,
  onStartKempyung,
  onInsertKendhang,
  onInsertPenanda,
  onShiftActiveOctave,
  onTransformSelection,
  onSwapLayers12,
  onRespaceReset,
  onBackspace,
  onCancelPending,
  onClose,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [kendhangQuery, setKendhangQuery] = useState('');

  const clampPosition = useCallback((rawX: number, rawY: number) => {
    if (typeof window === 'undefined') return { x: rawX, y: rawY };
    const panelWidth = panelRef.current?.offsetWidth ?? 620;
    const panelHeight = panelRef.current?.offsetHeight ?? 360;
    const maxX = Math.max(12, window.innerWidth - panelWidth - 12);
    const maxY = Math.max(58, window.innerHeight - Math.min(panelHeight, 120) - 12);
    return {
      x: Math.round(Math.max(12, Math.min(maxX, rawX))),
      y: Math.round(Math.max(58, Math.min(maxY, rawY))),
    };
  }, []);

  // Pastikan posisi awal dan posisi saat resize jendela selalu terlihat di layar
  useEffect(() => {
    const ensureInViewport = () => {
      const clamped = clampPosition(padState.x, padState.y);
      if (clamped.x !== padState.x || clamped.y !== padState.y) {
        onUpdatePadState({ x: clamped.x, y: clamped.y });
      }
    };
    ensureInViewport();
    window.addEventListener('resize', ensureInViewport);
    return () => window.removeEventListener('resize', ensureInViewport);
  }, [padState.x, padState.y, padState.minimized, clampPosition, onUpdatePadState]);

  // Penanganan drag bebas menggunakan Pointer Events agar mulus di Windows trackpad/mouse & macOS trackpad
  useEffect(() => {
    if (!isDragging) return;
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragOriginRef.current) return;
      const dx = e.clientX - dragOriginRef.current.pointerX;
      const dy = e.clientY - dragOriginRef.current.pointerY;
      const clamped = clampPosition(
        dragOriginRef.current.startX + dx,
        dragOriginRef.current.startY + dy
      );
      onUpdatePadState({ x: clamped.x, y: clamped.y });
    };
    const handlePointerUp = () => {
      dragOriginRef.current = null;
      setIsDragging(false);
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, clampPosition, onUpdatePadState]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: padState.x,
      startY: padState.y,
    };
    setIsDragging(true);
  };

  const filteredKendhang = useMemo(() => {
    const all = (Object.keys(KENDHANG_META) as KendhangCode[]).map((kode) => KENDHANG_META[kode]);
    const q = kendhangQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (k) =>
        k.nama.toLowerCase().includes(q) ||
        k.tombol.toLowerCase().includes(q) ||
        k.kode.toLowerCase().includes(q)
    );
  }, [kendhangQuery]);

  const hasPendingStatus =
    lockedDuration !== 'none' ||
    pendingModifiers.length > 0 ||
    pendingPlesedan !== null ||
    waitingKempyung;

  const altShortcutToggle = formatShortcutForOS('Alt+K');

  return (
    <section
      ref={panelRef}
      aria-label="Papan nada floating lengkap"
      style={{
        left: `${padState.x}px`,
        top: `${padState.y}px`,
      }}
      className={`no-print fixed z-40 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[#1F1B16] dark:text-[#F3EFE8] shadow-2xl flex flex-col select-none ${
        padState.minimized ? 'w-[330px]' : 'w-[min(640px,calc(100vw-24px))]'
      } ${isDragging ? 'ring-2 ring-[#7A4A2B]/40 dark:ring-[#E2A875]/40' : ''}`}
    >
      {/* Header Seret (Drag Handle) */}
      <div
        onPointerDown={handleDragStart}
        onDoubleClick={() => {
          const def = clampPosition(
            Math.max(24, window.innerWidth - 660),
            Math.max(80, window.innerHeight - 430)
          );
          onUpdatePadState({ x: def.x, y: def.y });
        }}
        title="Seret untuk memindahkan papan nada (klik ganda untuk atur ulang posisi)"
        className="px-3 py-2 border-b border-[#DDD5C8] dark:border-[#3A342C] bg-[#F0EBE2] dark:bg-[#27221C] rounded-t-lg flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-4 h-4 text-[#6B6257] dark:text-[#B5AB9C] shrink-0" />
          <Keyboard className="w-3.5 h-3.5 text-[#7A4A2B] dark:text-[#E2A875] shrink-0" />
          <span className="text-xs font-semibold truncate">Papan Nada &amp; Simbol</span>
          <span className="text-[11px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C] whitespace-nowrap shrink-0">
            · {modeInput === 'angka' ? 'Angka' : 'Kepatihan'} ·{' '}
            {laras === 'slendro' ? 'Sléndro' : 'Pélog'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onUpdatePadState({ minimized: !padState.minimized })}
            aria-label={padState.minimized ? 'Perluas papan nada' : 'Ciutkan papan nada'}
            title={padState.minimized ? 'Perluas papan nada' : 'Ciutkan papan nada'}
            className="p-1 rounded hover:bg-white/70 dark:hover:bg-[#1E1A16] text-[#6B6257] dark:text-[#B5AB9C]"
          >
            {padState.minimized ? (
              <Maximize2 className="w-3.5 h-3.5" />
            ) : (
              <Minimize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup papan nada floating"
            title={`Tutup (${altShortcutToggle})`}
            className="p-1 rounded hover:bg-white/70 dark:hover:bg-[#1E1A16] text-[#6B6257] dark:text-[#B5AB9C]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!padState.minimized && (
        <>
          {/* Tab Kategori Lengkap */}
          <div
            role="tablist"
            aria-label="Kategori simbol papan nada"
            className="px-2.5 pt-2 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center gap-1 overflow-x-auto bg-[#F7F4EE]/60 dark:bg-[#15120F]/50"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={padState.tab === t.id}
                onClick={() => onUpdatePadState({ tab: t.id })}
                className={`px-2 py-1.5 text-xs font-medium rounded-t border-t border-x transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                  padState.tab === t.id
                    ? 'bg-white dark:bg-[#1E1A16] border-[#DDD5C8] dark:border-[#3A342C] text-[#7A4A2B] dark:text-[#E2A875] font-semibold -mb-px pb-2'
                    : 'border-transparent text-[#6B6257] dark:text-[#B5AB9C] hover:text-[#1F1B16] dark:hover:text-[#F3EFE8]'
                }`}
              >
                <span>{t.label}</span>
                <span className="text-[9px] font-mono-tabular opacity-65">{t.fKey}</span>
              </button>
            ))}
          </div>

          {/* Konten Tab Aktif */}
          <div className="p-3 space-y-3 max-h-[60vh] overflow-y-auto">
            {padState.tab === 'nada' && (
              <div className="space-y-3">
                {/* Baris Tanda Harga + Alur Input */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DDD5C8]/70 dark:border-[#3A342C]">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C] mr-1">
                      {lockedDuration !== 'none' ? (
                        <Lock className="w-3 h-3 text-[#7A4A2B] dark:text-[#E2A875]" />
                      ) : (
                        <Unlock className="w-3 h-3" />
                      )}
                      <span>Harga:</span>
                    </span>
                    {(
                      [
                        { code: 'none' as FloatingLockedDuration, lbl: '1 Ket' },
                        { code: 'J' as FloatingLockedDuration, lbl: '½ (J)' },
                        { code: 'K' as FloatingLockedDuration, lbl: '¼ (K)' },
                        { code: 'L' as FloatingLockedDuration, lbl: '⅛ (L)' },
                        { code: 'U2' as FloatingLockedDuration, lbl: '1/16' },
                      ]
                    ).map((d) => (
                      <button
                        key={d.code}
                        type="button"
                        onClick={() => {
                          const nextLock = lockedDuration === d.code ? 'none' : d.code;
                          onChangeLockedDuration(nextLock);
                          if (d.code !== 'none' && modeInputDurasi === 'nadaSebelumDurasi') {
                            onToggleModifier(d.code);
                          }
                        }}
                        className={`px-2 py-1 rounded border text-[11px] font-mono-tabular whitespace-nowrap shrink-0 transition-colors ${
                          lockedDuration === d.code && d.code !== 'none'
                            ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                            : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                        }`}
                      >
                        {d.lbl}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onChangeModeInputDurasi(
                        modeInputDurasi === 'durasiSebelumNada'
                          ? 'nadaSebelumDurasi'
                          : 'durasiSebelumNada'
                      )
                    }
                    title="Ubah urutan ketik tanda harga dan nada"
                    className="px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[11px] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] whitespace-nowrap shrink-0"
                  >
                    Alur: {modeInputDurasi === 'durasiSebelumNada' ? 'Harga → Nada' : 'Nada → Harga'}
                  </button>
                </div>

                {/* 3 Oktaf Nada Lengkap */}
                <div className="space-y-2">
                  {NOTE_OCTAVES.map((row) => (
                    <div key={row.octave} className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                        <span>{row.label}</span>
                        {modeInput === 'kepatihan' && row.octave !== 0 && (
                          <button
                            type="button"
                            disabled={!isDegreeAllowedInLaras(7, laras)}
                            onClick={() => onInsertNote(7, row.octave, true)}
                            className="px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[10px] font-mono-tabular hover:border-[#7A4A2B] disabled:opacity-30"
                          >
                            {row.octave > 0 ? '9→7 Alt (Tinggi)' : '8→7 Alt (Rendah)'}
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {row.keys.map((k) => {
                          const allowed = isDegreeAllowedInLaras(k.deg, laras);
                          return (
                            <button
                              key={`${row.octave}-${k.deg}`}
                              type="button"
                              disabled={!allowed}
                              onClick={() => onInsertNote(k.deg, row.octave)}
                              className="h-11 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] hover:bg-[#F7F4EE] dark:hover:bg-[#27221C] active:scale-[0.98] disabled:opacity-25 flex flex-col items-center justify-center transition-all"
                            >
                              <span className="text-sm font-mono-tabular font-bold leading-none">
                                {k.deg}
                                {row.octave > 0 ? '̇' : row.octave < 0 ? '̣' : ''}
                              </span>
                              <span className="text-[9px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                                {k.hotkey}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tombol Aksi Nada Cepat */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={onInsertSela}
                    className="h-10 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-semibold whitespace-nowrap"
                  >
                    • Sela (.)
                  </button>
                  <button
                    type="button"
                    onClick={onInsertPerpanjangan}
                    className="h-10 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-semibold whitespace-nowrap"
                  >
                    — Panj. (-)
                  </button>
                  <button
                    type="button"
                    onClick={onStartKempyung}
                    className={`h-10 px-2 rounded border text-xs font-semibold whitespace-nowrap ${
                      waitingKempyung
                        ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                        : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                    }`}
                  >
                    Kempyung (/)
                  </button>
                  <button
                    type="button"
                    onClick={() => onShiftActiveOctave(1)}
                    className="h-10 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-medium whitespace-nowrap"
                  >
                    ↑ Oktaf (&apos;)
                  </button>
                  <button
                    type="button"
                    onClick={() => onShiftActiveOctave(-1)}
                    className="h-10 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-medium whitespace-nowrap"
                  >
                    ↓ Oktaf (,)
                  </button>
                  <button
                    type="button"
                    onClick={onBackspace}
                    className="h-10 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#A3271B] hover:text-[#A3271B] text-xs font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Delete className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            )}

            {padState.tab === 'kolotomik' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    Semua Simbol Kolotomik &amp; Gòng (Lampiran A.2)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {KOLOTOMIK_CODES.map((code) => {
                      const m = MODIFIER_META[code];
                      const active = pendingModifiers.includes(code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onToggleModifier(code)}
                          title={`${m.nama} (${m.tombol}) — ${m.keterangan}`}
                          className={`min-h-[46px] p-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] hover:bg-[#F7F4EE] dark:hover:bg-[#27221C]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-none">{m.simbolTeks}</div>
                            <div className="text-[10px] truncate mt-1">{m.nama}</div>
                          </div>
                          <kbd className="text-[9px] font-mono-tabular px-1 py-0.5 rounded bg-black/5 dark:bg-white/10 shrink-0">
                            {formatShortcutForOS(m.tombol)}
                          </kbd>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#DDD5C8]/70 dark:border-[#3A342C] space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    Plèsèdan Superskrip (tekan setelah N / P, atau Shift+Q..U)
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {(['Q', 'W', 'E', 'R', 'T', 'Y', 'U'] as const).map((keyChar, idx) => {
                      const deg = (idx + 1) as Degree;
                      const allowed = isDegreeAllowedInLaras(deg, laras);
                      const active = pendingPlesedan === deg;
                      return (
                        <button
                          key={deg}
                          type="button"
                          disabled={!allowed}
                          onClick={() => onSetPlesedan(deg)}
                          className={`h-10 rounded border font-mono-tabular flex flex-col items-center justify-center disabled:opacity-25 ${
                            active
                              ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                          }`}
                        >
                          <sup className="text-xs font-bold leading-none">{deg}</sup>
                          <span className="text-[9px] opacity-75 mt-1">⇧{keyChar}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {padState.tab === 'kendhang' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    28 Simbol Kĕndhang Lengkap (Lampiran A.6)
                  </span>
                  <div className="relative w-48">
                    <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-[#6B6257]" />
                    <input
                      type="text"
                      value={kendhangQuery}
                      onChange={(e) => setKendhangQuery(e.target.value)}
                      placeholder="Filter kĕndhang..."
                      aria-label="Filter simbol kendhang"
                      className="w-full pl-6 pr-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] text-[11px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                  {filteredKendhang.map((k) => (
                    <button
                      key={k.kode}
                      type="button"
                      onClick={() => onInsertKendhang(k.kode)}
                      title={`${k.nama} (${k.tombol})`}
                      className="min-h-[44px] p-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] hover:bg-[#F7F4EE] dark:hover:bg-[#27221C] text-left flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold font-mono-tabular leading-none">
                          {k.simbolTeks}
                        </span>
                        <kbd className="text-[9px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                          {formatShortcutForOS(k.tombol)}
                        </kbd>
                      </div>
                      <span className="text-[10px] truncate mt-1">{k.nama}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {padState.tab === 'vokal' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    Ornamen Vokal &amp; Tĕmbang (Lampiran A.4)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {VOKAL_CODES.map((code) => {
                      const m = MODIFIER_META[code];
                      const active = pendingModifiers.includes(code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onToggleModifier(code)}
                          title={`${m.nama} (${m.tombol})`}
                          className={`min-h-[46px] p-2 rounded border text-left flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-none">{m.simbolTeks}</div>
                            <div className="text-[10px] truncate mt-1">{m.nama}</div>
                          </div>
                          <kbd className="text-[9px] font-mono-tabular px-1 py-0.5 rounded bg-black/5 dark:bg-white/10 shrink-0">
                            {m.tombol}
                          </kbd>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#DDD5C8]/70 dark:border-[#3A342C]">
                  <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    Tanda Gesekan Rĕbab (Lampiran A.5) &amp; Cepat
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {REBAB_CODES.map((code) => {
                      const m = MODIFIER_META[code];
                      const active = pendingModifiers.includes(code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onToggleModifier(code)}
                          title={`${m.nama} (${m.tombol})`}
                          className={`min-h-[46px] p-2 rounded border text-left flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-none">{m.simbolTeks}</div>
                            <div className="text-[10px] truncate mt-1">{m.nama}</div>
                          </div>
                          <kbd className="text-[9px] font-mono-tabular shrink-0">{m.tombol}</kbd>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={onInsertSela}
                      className="min-h-[46px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-semibold"
                    >
                      • Sela
                    </button>
                    <button
                      type="button"
                      onClick={onInsertPerpanjangan}
                      className="min-h-[46px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-xs font-semibold"
                    >
                      — Perpanjangan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {padState.tab === 'penanda' && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                  12 Penanda Struktur, Tempo &amp; Pengulangan (Lampiran A.7)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(Object.keys(PENANDA_META) as PenandaCode[]).map((kode) => {
                    const p = PENANDA_META[kode];
                    return (
                      <button
                        key={kode}
                        type="button"
                        onClick={() => onInsertPenanda(kode)}
                        title={`${p.nama} (${p.tombol}) — ${p.keterangan}`}
                        className="min-h-[46px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] hover:bg-[#F7F4EE] dark:hover:bg-[#27221C] text-left flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold leading-none">{p.simbolTeks}</div>
                          <div className="text-[10px] truncate mt-1">{p.nama}</div>
                        </div>
                        <kbd className="text-[9px] font-mono-tabular px-1 py-0.5 rounded bg-black/5 dark:bg-white/10 shrink-0">
                          {formatShortcutForOS(p.tombol)}
                        </kbd>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {padState.tab === 'transformasi' && (
              <div className="space-y-3">
                <div className="text-[11px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                  Transformasi Melodi, Nilai Ketukan &amp; Lapisan (F12)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onShiftActiveOctave(1)}
                    className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                  >
                    ↑ Naik Oktaf (&apos;)
                  </button>
                  <button
                    type="button"
                    onClick={() => onShiftActiveOctave(-1)}
                    className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                  >
                    ↓ Turun Oktaf (,)
                  </button>
                  {onSwapLayers12 && (
                    <button
                      type="button"
                      onClick={onSwapLayers12}
                      className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                    >
                      Tukar Lapisan 1↔2 (⇧V)
                    </button>
                  )}
                  {onTransformSelection && (
                    <>
                      <button
                        type="button"
                        onClick={() => onTransformSelection('retrograde')}
                        className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                      >
                        Balik Urutan (Retrograde)
                      </button>
                      <button
                        type="button"
                        onClick={() => onTransformSelection('invert')}
                        className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                      >
                        Inversi Kontur Melodi
                      </button>
                      <button
                        type="button"
                        onClick={() => onTransformSelection('halfDuration')}
                        className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                      >
                        Percepat Durasi (½×)
                      </button>
                      <button
                        type="button"
                        onClick={() => onTransformSelection('doubleDuration')}
                        className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                      >
                        Gandakan Durasi (2×)
                      </button>
                    </>
                  )}
                  {onRespaceReset && (
                    <button
                      type="button"
                      onClick={onRespaceReset}
                      className="min-h-[44px] p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left text-xs font-medium"
                    >
                      Reset Spasi Manual
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Status Modifier Aktif */}
          <div className="px-3 py-1.5 border-t border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#15120F] rounded-b-lg flex items-center justify-between gap-2 text-[11px]">
            <div className="truncate text-[#6B6257] dark:text-[#B5AB9C]">
              {hasPendingStatus ? (
                <span className="text-[#7A4A2B] dark:text-[#E2A875] font-medium">
                  Aktif:{' '}
                  {[
                    lockedDuration !== 'none' ? `Kunci ${lockedDuration}` : '',
                    pendingModifiers.length > 0 ? pendingModifiers.join('+') : '',
                    pendingPlesedan ? `Plèsèdan ${pendingPlesedan}` : '',
                    waitingKempyung ? 'Kempyung' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              ) : (
                <span>Seret bagian judul · Pintasan {altShortcutToggle}</span>
              )}
            </div>
            {hasPendingStatus && (
              <button
                type="button"
                onClick={() => {
                  onCancelPending();
                  onChangeLockedDuration('none');
                }}
                className="text-[11px] font-semibold text-[#A3271B] dark:text-[#F08A80] hover:underline shrink-0"
              >
                Bersihkan
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
};
