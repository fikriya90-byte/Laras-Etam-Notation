import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Plus,
  Search,
  Star,
  Unlock,
} from 'lucide-react';
import {
  Degree,
  InstrumentType,
  Irama,
  KendhangCode,
  Laras,
  LayerNumber,
  ModifierCode,
  Octave,
  Pathet,
  PenandaCode,
} from '../model/types';
import { KENDHANG_META, MODIFIER_META, PENANDA_META } from '../notasi/kridhamardawa';
import { isDegreeAllowedInLaras } from '../model/validation';

export type KeypadLayoutId = 'nada' | 'kolotomik' | 'kendhang' | 'penanda';
export type LockedDurationCode = 'none' | 'J' | 'K' | 'L';

interface PaletteSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  laras: Laras;
  pathet: Pathet;
  irama: Irama;
  modeInput: 'angka' | 'kepatihan';
  activeLayer: LayerNumber;
  keypadLayout: KeypadLayoutId;
  onChangeKeypadLayout: (layout: KeypadLayoutId) => void;
  modeInputDurasi: 'durasiSebelumNada' | 'nadaSebelumDurasi';
  onChangeModeInputDurasi: (mode: 'durasiSebelumNada' | 'nadaSebelumDurasi') => void;
  lockedDuration: LockedDurationCode;
  onChangeLockedDuration: (dur: LockedDurationCode) => void;
  pendingSequence: '8' | '9' | null;
  pendingModifiers: ModifierCode[];
  pendingPlesedan: Degree | null;
  favoriteSymbols: string[];
  onToggleFavoriteSymbol: (key: string) => void;
  onChangeLayer: (layer: LayerNumber) => void;
  onInsertNote: (derajat: Degree, oktaf: Octave, alt7?: boolean) => void;
  onInsertSela: () => void;
  onInsertPerpanjangan: () => void;
  onToggleModifier: (mod: ModifierCode) => void;
  onSetPlesedan: (deg: Degree) => void;
  onStartKempyung: () => void;
  onInsertPenanda: (kode: PenandaCode) => void;
  onInsertKendhang: (kode: KendhangCode) => void;
  onChangeLaras: (laras: Laras) => void;
  onChangePathet: (pathet: Pathet) => void;
  onChangeIrama: (irama: Irama) => void;
  onAddInstrument: (jenis: InstrumentType) => void;
}

const KOLOTOMIK_KEYS: ModifierCode[] = ['N', 'P', '=', '-', 'G', 'S0', 'S9', 'SG', 'SJ'];
const VOKAL_REBAB_KEYS: ModifierCode[] = ['Z', 'X', 'C', 'GR', 'JV', 'KM', 'KR'];

export const PaletteSidebar: React.FC<PaletteSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  laras,
  pathet,
  irama,
  activeLayer,
  keypadLayout,
  onChangeKeypadLayout,
  modeInputDurasi,
  onChangeModeInputDurasi,
  lockedDuration,
  onChangeLockedDuration,
  pendingSequence,
  pendingModifiers,
  pendingPlesedan,
  favoriteSymbols,
  onToggleFavoriteSymbol,
  onChangeLayer,
  onInsertNote,
  onInsertSela,
  onInsertPerpanjangan,
  onToggleModifier,
  onSetPlesedan,
  onStartKempyung,
  onInsertPenanda,
  onInsertKendhang,
  onChangeLaras,
  onChangePathet,
  onChangeIrama,
  onAddInstrument,
}) => {
  const [keypadOctave, setKeypadOctave] = useState<Octave>(0);
  const [symbolQuery, setSymbolQuery] = useState('');
  const [newInstr, setNewInstr] = useState<InstrumentType>('balungan');

  const allSymbols = useMemo(() => {
    const items: Array<{
      id: string;
      label: string;
      simbol: string;
      tombol: string;
      kategori: string;
      apply: () => void;
    }> = [];

    (Object.keys(MODIFIER_META) as ModifierCode[]).forEach((code) => {
      const m = MODIFIER_META[code];
      items.push({
        id: code,
        label: m.nama,
        simbol: m.simbolTeks,
        tombol: m.tombol,
        kategori: m.kategori,
        apply: () => onToggleModifier(code),
      });
    });
    (Object.keys(PENANDA_META) as PenandaCode[]).forEach((kode) => {
      const p = PENANDA_META[kode];
      items.push({
        id: `pen-${kode}`,
        label: p.nama,
        simbol: p.simbolTeks,
        tombol: p.tombol,
        kategori: 'penanda',
        apply: () => onInsertPenanda(kode),
      });
    });
    (Object.keys(KENDHANG_META) as KendhangCode[]).forEach((kode) => {
      const k = KENDHANG_META[kode];
      items.push({
        id: `kdh-${kode}`,
        label: k.nama,
        simbol: k.simbolTeks,
        tombol: k.tombol,
        kategori: 'kendhang',
        apply: () => onInsertKendhang(kode),
      });
    });
    return items;
  }, [onToggleModifier, onInsertPenanda, onInsertKendhang]);

  const filteredSymbols = useMemo(() => {
    const q = symbolQuery.trim().toLowerCase();
    if (!q) return allSymbols;
    return allSymbols.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.tombol.toLowerCase().includes(q) ||
        s.kategori.toLowerCase().includes(q)
    );
  }, [allSymbols, symbolQuery]);

  if (collapsed) {
    return (
      <aside
        aria-label="Palet simbol diciutkan"
        className="no-print w-14 bg-white dark:bg-[#1E1A16] border-r border-[#DDD5C8] dark:border-[#3A342C] flex flex-col items-center py-3 gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Perluas palet kiri (256 px)"
          aria-label="Perluas palet simbol"
          className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {([1, 2, 3, 5, 6] as Degree[]).map((deg) => (
          <button
            key={deg}
            type="button"
            onClick={() => onInsertNote(deg, 0)}
            className="w-9 h-9 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-xs font-mono-tabular font-semibold hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
          >
            {deg}
          </button>
        ))}

        <button
          type="button"
          onClick={onInsertSela}
          title="Sisipkan sela (•)"
          className="w-9 h-9 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-sm font-bold hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
        >
          •
        </button>

        {(['N', 'P', 'G'] as ModifierCode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onToggleModifier(m)}
            title={MODIFIER_META[m].nama}
            className={`w-9 h-8 rounded border text-xs font-semibold ${
              pendingModifiers.includes(m)
                ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
            }`}
          >
            {MODIFIER_META[m].simbolTeks}
          </button>
        ))}
      </aside>
    );
  }

  const keypadTabs: Array<{ id: KeypadLayoutId; keyLabel: string; label: string }> = [
    { id: 'nada', keyLabel: 'F7', label: 'Nada' },
    { id: 'kolotomik', keyLabel: 'F8', label: 'Kolot.' },
    { id: 'kendhang', keyLabel: 'F9', label: 'Kdh' },
    { id: 'penanda', keyLabel: 'F10', label: 'Tanda' },
  ];

  return (
    <aside
      aria-label="Palet input dan galeri simbol"
      className="no-print w-[256px] bg-white dark:bg-[#1E1A16] border-r border-[#DDD5C8] dark:border-[#3A342C] flex flex-col shrink-0 overflow-y-auto"
    >
      <div className="px-3 py-2.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between">
        <span className="text-xs font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
          Palet &amp; Keypad Kategori
        </span>
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Ciutkan palet kiri ke 56 px"
          aria-label="Ciutkan palet"
          className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#6B6257] dark:text-[#B5AB9C]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Indikator Menunggu Awalan */}
      {(pendingSequence || pendingModifiers.length > 0 || pendingPlesedan || lockedDuration !== 'none') && (
        <div className="px-3 py-2 bg-[#9A6B1F]/10 border-b border-[#DDD5C8] dark:border-[#3A342C] text-[11px] space-y-1">
          {pendingSequence && (
            <div className="font-semibold text-[#8A5A00] dark:text-[#F0C070]">
              Menunggu tombol 7 setelah {pendingSequence}...
            </div>
          )}
          {lockedDuration !== 'none' && (
            <div className="flex items-center justify-between text-[#7A4A2B] dark:text-[#E2A875] font-semibold">
              <span>Durasi Terkunci: {MODIFIER_META[lockedDuration].nama}</span>
              <button
                type="button"
                onClick={() => onChangeLockedDuration('none')}
                className="underline text-[10px]"
              >
                Lepas
              </button>
            </div>
          )}
          {pendingModifiers.length > 0 && (
            <div className="text-[#1F1B16] dark:text-[#F3EFE8]">
              Menempel berikutnya:{' '}
              <span className="font-mono-tabular font-semibold">
                {pendingModifiers.join(' + ')}
              </span>
            </div>
          )}
          {pendingPlesedan && (
            <div className="text-[#1F1B16] dark:text-[#F3EFE8]">
              Plèsèdan aktif: <sup>{pendingPlesedan}</sup>
            </div>
          )}
        </div>
      )}

      {/* Laras, Pathet, Irama cepat */}
      <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2 text-xs">
        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
              Laras
            </label>
            <select
              value={laras}
              onChange={(e) => onChangeLaras(e.target.value as Laras)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-xs"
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
              value={pathet}
              onChange={(e) => onChangePathet(e.target.value as Pathet)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-xs"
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
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
              Irama
            </label>
            <select
              value={irama}
              onChange={(e) => onChangeIrama(e.target.value as Irama)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-xs"
            >
              <option value="I">Irama I</option>
              <option value="II">Irama II</option>
              <option value="III">Irama III</option>
              <option value="">Kosong</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-0.5">
              Lapisan
            </label>
            <select
              value={activeLayer}
              onChange={(e) => onChangeLayer(Number(e.target.value) as LayerNumber)}
              className="w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-xs font-mono-tabular"
            >
              <option value={1}>Lapisan 1</option>
              <option value={2}>Lapisan 2</option>
              <option value={3}>Lapisan 3</option>
              <option value={4}>Lapisan 4</option>
            </select>
          </div>
        </div>
      </div>

      {/* Selector Tata Letak Keypad Kategori (F7..F10) */}
      <div className="px-2.5 pt-2.5 pb-1.5 border-b border-[#DDD5C8] dark:border-[#3A342C]">
        <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Tata letak keypad">
          {keypadTabs.map((kt) => (
            <button
              key={kt.id}
              type="button"
              role="tab"
              aria-selected={keypadLayout === kt.id}
              onClick={() => onChangeKeypadLayout(kt.id)}
              title={`Tata letak ${kt.label} (${kt.keyLabel})`}
              className={`py-1 px-1 rounded text-[10px] font-medium border transition-colors text-center ${
                keypadLayout === kt.id
                  ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                  : 'border-[#DDD5C8] dark:border-[#3A342C] text-[#6B6257] dark:text-[#B5AB9C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
              }`}
            >
              <span className="block font-mono-tabular text-[9px] opacity-80">{kt.keyLabel}</span>
              <span className="block truncate">{kt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Isi Keypad Kategori Aktif */}
      {keypadLayout === 'nada' && (
        <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5">
          {/* Alur Input & Oktaf */}
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span>Nada &amp; Harga</span>
            <div className="flex rounded border border-[#DDD5C8] dark:border-[#3A342C] overflow-hidden text-[10px]">
              {(
                [
                  { oct: -1 as Octave, lbl: 'Rdh' },
                  { oct: 0 as Octave, lbl: 'Tgh' },
                  { oct: 1 as Octave, lbl: 'Tgg' },
                ]
              ).map((o) => (
                <button
                  key={o.oct}
                  type="button"
                  onClick={() => setKeypadOctave(o.oct)}
                  className={`px-1.5 py-0.5 ${
                    keypadOctave === o.oct
                      ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                      : ''
                  }`}
                >
                  {o.lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {([1, 2, 3, 4, 5, 6, 7] as Degree[]).map((deg) => {
              const allowed = isDegreeAllowedInLaras(deg, laras);
              return (
                <button
                  key={deg}
                  type="button"
                  disabled={!allowed}
                  onClick={() => onInsertNote(deg, keypadOctave)}
                  className="h-9 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-sm font-mono-tabular font-semibold hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-30"
                >
                  {deg}
                  {keypadOctave > 0 ? '̇' : keypadOctave < 0 ? '̣' : ''}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onInsertSela}
              title="Sela (.)"
              className="h-9 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-base font-bold hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
            >
              •
            </button>
          </div>

          {/* Tanda Harga + Kunci Durasi */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
              <span>Tanda Harga &amp; Kunci Durasi</span>
              {lockedDuration !== 'none' ? (
                <Lock className="w-3 h-3 text-[#7A4A2B]" />
              ) : (
                <Unlock className="w-3 h-3" />
              )}
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px]">
              {(
                [
                  { code: 'none' as LockedDurationCode, lbl: '1 Ket' },
                  { code: 'J' as LockedDurationCode, lbl: '1/2 (J)' },
                  { code: 'K' as LockedDurationCode, lbl: '1/4 (K)' },
                  { code: 'L' as LockedDurationCode, lbl: '1/8 (L)' },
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
                  title="Klik untuk mengunci/membuka durasi nada berikutnya"
                  className={`py-1 rounded border font-mono-tabular ${
                    lockedDuration === d.code && d.code !== 'none'
                      ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                  }`}
                >
                  {d.lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Mode Alur Input (Durasi sebelum Nada vs Nada sebelum Durasi) */}
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <span className="text-[#6B6257] dark:text-[#B5AB9C]">Alur:</span>
            <select
              value={modeInputDurasi}
              onChange={(e) =>
                onChangeModeInputDurasi(
                  e.target.value as 'durasiSebelumNada' | 'nadaSebelumDurasi'
                )
              }
              aria-label="Mode alur input durasi dan nada"
              className="flex-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-[10px]"
            >
              <option value="durasiSebelumNada">Simbol/Harga → Nada</option>
              <option value="nadaSebelumDurasi">Nada → Ubah Harga</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-1 text-[11px]">
            <button
              type="button"
              onClick={onInsertPerpanjangan}
              className="py-1 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
            >
              Perpanjangan (-)
            </button>
            <button
              type="button"
              onClick={onStartKempyung}
              className="py-1 px-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
            >
              Kempyung (/)
            </button>
          </div>

          <div className="pt-0.5">
            <span className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C] mb-1">
              Plèsèdan (setelah Kĕnòng/Kĕmpùl):
            </span>
            <div className="grid grid-cols-7 gap-0.5">
              {([1, 2, 3, 4, 5, 6, 7] as Degree[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  disabled={!isDegreeAllowedInLaras(d, laras)}
                  onClick={() => onSetPlesedan(d)}
                  className="h-6 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[10px] font-mono-tabular hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-30"
                >
                  <sup>{d}</sup>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {keypadLayout === 'kolotomik' && (
        <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2 text-xs">
          <span className="block text-[11px] font-semibold">Simbol Kolotomik &amp; Gòng (F8)</span>
          <div className="grid grid-cols-3 gap-1.5">
            {KOLOTOMIK_KEYS.map((code) => {
              const m = MODIFIER_META[code];
              const isPending = pendingModifiers.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleModifier(code)}
                  title={`${m.nama} (${m.tombol})`}
                  className={`p-1.5 rounded border text-center transition-colors ${
                    isPending
                      ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                  }`}
                >
                  <div className="text-sm font-bold">{m.simbolTeks}</div>
                  <div className="text-[9px] truncate opacity-85">{m.nama.split(' ')[0]}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {keypadLayout === 'kendhang' && (
        <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2 text-xs">
          <span className="block text-[11px] font-semibold">Ketukan Kĕndhangan (F9)</span>
          <div className="grid grid-cols-4 gap-1 max-h-56 overflow-y-auto pr-0.5">
            {(Object.keys(KENDHANG_META) as KendhangCode[]).map((kode) => {
              const k = KENDHANG_META[kode];
              return (
                <button
                  key={kode}
                  type="button"
                  onClick={() => onInsertKendhang(kode)}
                  title={`${k.nama} (${k.tombol})`}
                  className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-center"
                >
                  <div className="text-xs font-bold font-mono-tabular">{k.simbolTeks}</div>
                  <div className="text-[9px] text-[#6B6257] dark:text-[#B5AB9C] truncate">
                    {k.nama}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {keypadLayout === 'penanda' && (
        <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5 text-xs">
          <div>
            <span className="block text-[11px] font-semibold mb-1.5">Ornamen Vokal &amp; Rĕbab</span>
            <div className="grid grid-cols-4 gap-1">
              {VOKAL_REBAB_KEYS.map((code) => {
                const m = MODIFIER_META[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onToggleModifier(code)}
                    title={`${m.nama} (${m.tombol})`}
                    className={`p-1 rounded border text-center ${
                      pendingModifiers.includes(code)
                        ? 'bg-[#7A4A2B] text-white border-[#7A4A2B]'
                        : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                    }`}
                  >
                    <div className="text-xs font-bold">{m.simbolTeks}</div>
                    <div className="text-[9px] truncate">{m.tombol}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-semibold mb-1.5">Penanda &amp; Pengulangan (F10)</span>
            <div className="grid grid-cols-3 gap-1">
              {(Object.keys(PENANDA_META) as PenandaCode[]).map((kode) => {
                const p = PENANDA_META[kode];
                return (
                  <button
                    key={kode}
                    type="button"
                    onClick={() => onInsertPenanda(kode)}
                    title={`${p.nama} (${p.tombol})`}
                    className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-center"
                  >
                    <div className="text-xs font-bold">{p.simbolTeks}</div>
                    <div className="text-[9px] truncate">{p.nama.split(' ')[0]}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Favorit Simbol (F18.3) */}
      {favoriteSymbols.length > 0 && (
        <div className="p-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-1.5">
          <span className="text-[11px] font-semibold">Simbol Favorit</span>
          <div className="flex flex-wrap gap-1">
            {allSymbols
              .filter((s) => favoriteSymbols.includes(s.id))
              .map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={s.apply}
                  title={`${s.label} (${s.tombol})`}
                  className="px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-xs hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  {s.simbol}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Pencarian Galeri Simbol (F18.3) */}
      <div className="p-3 space-y-2 flex-1 min-h-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-[#6B6257]" />
          <input
            type="text"
            value={symbolQuery}
            onChange={(e) => setSymbolQuery(e.target.value)}
            placeholder="Cari simbol / tombol..."
            aria-label="Cari simbol galeri"
            className="w-full pl-7 pr-2 py-1 text-xs rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C]"
          />
        </div>

        <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
          {filteredSymbols.map((s) => {
            const isFav = favoriteSymbols.includes(s.id);
            return (
              <div
                key={s.id}
                className="flex items-center justify-between gap-1 rounded border border-[#DDD5C8]/70 dark:border-[#3A342C] px-2 py-1 text-xs hover:bg-[#F0EBE2]/70 dark:hover:bg-[#27221C]"
              >
                <button
                  type="button"
                  onClick={s.apply}
                  className="flex-1 text-left flex items-center gap-1.5 min-w-0"
                >
                  <span className="font-semibold w-5 text-center shrink-0">{s.simbol}</span>
                  <span className="truncate">{s.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavoriteSymbol(s.id)}
                  aria-label={`Tandai ${s.label} sebagai favorit`}
                  className={`p-0.5 shrink-0 ${
                    isFav ? 'text-[#9A6B1F] dark:text-[#E8C170]' : 'text-[#6B6257]/50'
                  }`}
                >
                  <Star className="w-3 h-3" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Tambah Instrumen Cepat */}
        <div className="pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C] space-y-1.5">
          <span className="block text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
            Tambah Baris Instrumen ke Bagian Aktif:
          </span>
          <div className="flex gap-1">
            <select
              value={newInstr}
              onChange={(e) => setNewInstr(e.target.value as InstrumentType)}
              className="flex-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-1.5 py-1 text-xs"
            >
              <option value="balungan">Balungan</option>
              <option value="bonangan">Bonangan</option>
              <option value="gambangan">Gambangan</option>
              <option value="gendheran">Gĕndèran</option>
              <option value="sitheran">Sitèran</option>
              <option value="rebaban">Rĕbaban</option>
              <option value="kendhangan">Kĕndhangan</option>
              <option value="vokal">Vokal / Koor</option>
            </select>
            <button
              type="button"
              onClick={() => onAddInstrument(newInstr)}
              title="Tambah instrumen"
              className="px-2 py-1 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
