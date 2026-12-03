import React from 'react';
import {
  Pause,
  Play,
  Repeat,
  Sliders,
  Square,
  Volume2,
} from 'lucide-react';
import { CellAddress, Score } from '../model/types';
import { LoopMode } from '../playback/scheduler';

interface BottomTransportBarProps {
  score: Score;
  tempo: number;
  isPlaying: boolean;
  isPaused: boolean;
  loopMode: LoopMode;
  countIn: boolean;
  metronome: boolean;
  masterVolume: number;
  peakDb: number;
  isClipping: boolean;
  playingAddress: CellAddress | null;
  activeCell: CellAddress;
  onChangeTempo: (bpm: number) => void;
  onTogglePlay: () => void;
  onStop: () => void;
  onChangeLoopMode: (m: LoopMode) => void;
  onToggleCountIn: () => void;
  onToggleMetronome: () => void;
  onChangeMasterVolume: (v: number) => void;
  onOpenMixer: () => void;
}

export const BottomTransportBar: React.FC<BottomTransportBarProps> = ({
  score,
  tempo,
  isPlaying,
  isPaused,
  loopMode,
  countIn,
  metronome,
  masterVolume,
  peakDb,
  isClipping,
  playingAddress,
  activeCell,
  onChangeTempo,
  onTogglePlay,
  onStop,
  onChangeLoopMode,
  onToggleCountIn,
  onToggleMetronome,
  onChangeMasterVolume,
  onOpenMixer,
}) => {
  const posAddr = playingAddress ?? activeCell;
  const bagianName = score.bagian[posAddr.bagianIdx]?.label ?? 'Bagian 1';
  const meterPercent = Math.max(0, Math.min(100, Math.round(((peakDb + 60) / 60) * 100)));

  return (
    <div className="no-print h-16 bg-white dark:bg-[#1E1A16] border-t border-[#DDD5C8] dark:border-[#3A342C] px-3 md:px-5 flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
      {/* Kiri: Tombol Transport */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Jeda playback' : 'Putar playback'}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] whitespace-nowrap shrink-0"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Jeda' : isPaused ? 'Lanjut' : 'Putar'}</span>
        </button>

        <button
          type="button"
          onClick={onStop}
          aria-label="Hentikan playback"
          className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
        >
          <Square className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5 ml-1">
          <Repeat className="w-3.5 h-3.5 text-[#6B6257] dark:text-[#B5AB9C]" />
          <select
            value={loopMode}
            onChange={(e) => onChangeLoopMode(e.target.value as LoopMode)}
            aria-label="Mode pengulangan playback"
            className="rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-2 py-1 text-xs"
          >
            <option value="none">Sekali Putar</option>
            <option value="all">Ulang Partitur</option>
            <option value="section">Ulang Bagian</option>
            <option value="gongan">Ulang Gongan</option>
            <option value="selection">Ulang Seleksi</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleCountIn}
          className={`px-2 py-1 rounded text-xs border whitespace-nowrap shrink-0 ${
            countIn
              ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
              : 'border-[#DDD5C8] dark:border-[#3A342C] text-[#6B6257] dark:text-[#B5AB9C]'
          }`}
        >
          Hitungan Awal
        </button>

        <button
          type="button"
          onClick={onToggleMetronome}
          className={`px-2 py-1 rounded text-xs border whitespace-nowrap shrink-0 ${
            metronome
              ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
              : 'border-[#DDD5C8] dark:border-[#3A342C] text-[#6B6257] dark:text-[#B5AB9C]'
          }`}
        >
          Metronom
        </button>
      </div>

      {/* Tengah: Tempo & Posisi Aktif */}
      <div className="flex items-center gap-4 shrink-0">
        <label className="inline-flex items-center gap-2 text-xs">
          <span className="text-[#6B6257] dark:text-[#B5AB9C]">Tempo</span>
          <input
            type="range"
            min={30}
            max={200}
            value={tempo}
            onChange={(e) => onChangeTempo(Number(e.target.value))}
            aria-label="Pengatur tempo BPM"
            className="w-24 accent-[#7A4A2B] dark:accent-[#E2A875]"
          />
          <span className="font-mono-tabular font-semibold w-14">
            {tempo} BPM
          </span>
        </label>

        <div className="hidden md:flex items-center gap-2 text-xs font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
          <span>{bagianName}</span>
          <span aria-hidden="true">·</span>
          <span>Gatra {posAddr.gatraIdx + 1}</span>
          <span aria-hidden="true">·</span>
          <span>Ketukan {posAddr.selIdx + 1}</span>
        </div>
      </div>

      {/* Kanan: Mixer, Master Volume & Peak Meter (F13.2) */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMixer}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-xs font-medium hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] whitespace-nowrap shrink-0"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Mixer</span>
        </button>

        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-[#6B6257] dark:text-[#B5AB9C]" />
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(masterVolume * 100)}
            onChange={(e) => onChangeMasterVolume(Number(e.target.value) / 100)}
            aria-label="Volume master"
            className="w-20 accent-[#7A4A2B] dark:accent-[#E2A875]"
          />
          <div className="flex items-center gap-1.5">
            <div
              className="w-16 h-2 rounded-full bg-[#F0EBE2] dark:bg-[#27221C] overflow-hidden border border-[#DDD5C8] dark:border-[#3A342C]"
              title={`Puncak sinyal: ${peakDb.toFixed(1)} dBFS`}
            >
              <div
                className={`h-full transition-all ${
                  isClipping
                    ? 'bg-[#A3271B]'
                    : peakDb > -3
                    ? 'bg-[#8A5A00]'
                    : 'bg-[#2F6F4A]'
                }`}
                style={{ width: `${meterPercent}%` }}
              />
            </div>
            {isClipping && (
              <span className="text-[10px] font-semibold text-[#A3271B] dark:text-[#F08A80]">
                CLIP
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
