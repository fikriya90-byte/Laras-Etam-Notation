import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  Degree,
  InstrumentType,
  MixerStateMap,
  PerangkatProfile,
  PlaybackDictionaryConfig,
  TuningMap,
} from '../model/types';
import { DEFAULT_PLAYBACK_DICTIONARY } from '../editor/storage';
import { INSTRUMENT_LABELS } from '../render/ScoreCanvas';
import { getNoteFrequency } from '../notasi/tuning';
import { sharedAudioEngine } from '../playback/audioEngine';

interface MixerPerangkatModalProps {
  initialTab?: 'mixer' | 'perangkat' | 'kamus';
  mixer: MixerStateMap;
  tuning: TuningMap;
  dictionary: PlaybackDictionaryConfig;
  perangkatList: PerangkatProfile[];
  activePerangkatId: string;
  nadaDasar: string;
  onChangeMixerChannel: (
    inst: InstrumentType,
    patch: Partial<MixerStateMap[InstrumentType]>
  ) => void;
  onResetMixer: () => void;
  onSaveTuning: (next: TuningMap, activeProfile?: PerangkatProfile) => void;
  onUpdateDictionary: (next: PlaybackDictionaryConfig) => void;
  onSavePerangkatCloud?: (profile: PerangkatProfile) => Promise<void>;
  onClose: () => void;
}

export const MixerPerangkatModal: React.FC<MixerPerangkatModalProps> = ({
  initialTab = 'mixer',
  mixer,
  tuning,
  dictionary,
  perangkatList,
  activePerangkatId,
  nadaDasar,
  onChangeMixerChannel,
  onResetMixer,
  onSaveTuning,
  onUpdateDictionary,
  onSavePerangkatCloud,
  onClose,
}) => {
  const [tab, setTab] = useState<'mixer' | 'perangkat' | 'kamus'>(initialTab);
  const [draftTuning, setDraftTuning] = useState<TuningMap>(() =>
    JSON.parse(JSON.stringify(tuning)) as TuningMap
  );
  const [selectedProfileId, setSelectedProfileId] = useState<string>(activePerangkatId);
  const [newProfileName, setNewProfileName] = useState('');
  const [sampleInfo, setSampleInfo] = useState<string | null>(null);
  const [baseFreqInput, setBaseFreqInput] = useState<number>(261.63);
  const [extremeWarning, setExtremeWarning] = useState<string | null>(null);
  const [savingMsg, setSavingMsg] = useState<string | null>(null);

  const slendroDegs: Array<1 | 2 | 3 | 5 | 6> = [1, 2, 3, 5, 6];
  const pelogDegs: Degree[] = [1, 2, 3, 4, 5, 6, 7];

  const handleCentChange = (laras: 'slendro' | 'pelog', deg: Degree, cents: number) => {
    const clamped = Math.max(-200, Math.min(1300, cents));
    if (Math.abs(clamped - tuning[laras][deg as never]) > 100) {
      setExtremeWarning(
        `Perhatian (Audio A6): Pergeseran pitch >100 cents pada nada ${deg} dapat terdengar jauh dari laras awal.`
      );
    } else {
      setExtremeWarning(null);
    }
    setDraftTuning((prev) => ({
      ...prev,
      [laras]: { ...prev[laras], [deg]: clamped },
    }));
  };

  const handlePreviewNote = (laras: 'slendro' | 'pelog', deg: Degree) => {
    const freq = getNoteFrequency(deg, 0, laras, 'nem', nadaDasar, draftTuning);
    sharedAudioEngine.previewSingleNote(freq, [], 'balungan');
  };

  const handleApplyProfile = (profile: PerangkatProfile) => {
    setSelectedProfileId(profile.id);
    setDraftTuning(JSON.parse(JSON.stringify(profile.tuning)) as TuningMap);
    setExtremeWarning(null);
  };

  const handleUploadSample = async (inst: InstrumentType, file: File) => {
    try {
      await sharedAudioEngine.loadCustomInstrumentSample(inst, file, baseFreqInput);
      onChangeMixerChannel(inst, { soundProfile: `sampel:${file.name}` });
      setSampleInfo(`Sampel "${file.name}" dimuat untuk ${INSTRUMENT_LABELS[inst]} (dasar ${baseFreqInput} Hz).`);
    } catch {
      setSampleInfo('Gagal mendekode berkas audio. Gunakan format WAV/MP3/OGG yang valid.');
    }
  };

  const handleSavePerangkat = async () => {
    const activeProf =
      perangkatList.find((p) => p.id === selectedProfileId) ?? perangkatList[0];
    const customProfile: PerangkatProfile = newProfileName.trim()
      ? {
          id: `perangkat-${Date.now()}`,
          nama: newProfileName.trim(),
          keterangan: 'Perangkat gamelan kustom pengguna',
          tuning: draftTuning,
          soundMode: 'sintesis',
        }
      : { ...activeProf, tuning: draftTuning };

    onSaveTuning(draftTuning, customProfile);
    if (onSavePerangkatCloud) {
      try {
        await onSavePerangkatCloud(customProfile);
        setSavingMsg('Perangkat tuning disimpan ke lokal dan Cloud.');
      } catch {
        setSavingMsg('Tersimpan lokal (Cloud gagal sinkronisasi).');
      }
    } else {
      setSavingMsg('Perangkat tuning disimpan secara lokal.');
    }
    setNewProfileName('');
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col text-xs">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDD5C8] dark:border-[#3A342C]">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-2xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
              Mixer Audio &amp; Perangkat Gamelan
            </h2>
            <div className="flex rounded border border-[#DDD5C8] dark:border-[#3A342C] overflow-hidden">
              <button
                type="button"
                onClick={() => setTab('mixer')}
                className={`px-3 py-1 font-medium ${
                  tab === 'mixer'
                    ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Mixer Instrumen (F13)
              </button>
              <button
                type="button"
                onClick={() => setTab('perangkat')}
                className={`px-3 py-1 font-medium whitespace-nowrap ${
                  tab === 'perangkat'
                    ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Perangkat &amp; Embat Cent (F14)
              </button>
              <button
                type="button"
                onClick={() => setTab('kamus')}
                className={`px-3 py-1 font-medium whitespace-nowrap ${
                  tab === 'kamus'
                    ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Kamus Pemutaran
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela mixer dan perangkat"
            className="p-1.5 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === 'mixer' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[#6B6257] dark:text-[#B5AB9C]">
                  Atur volume, pan stereo, mute, solo, reverb send, dan profil suara per instrumen.
                </p>
                <button
                  type="button"
                  onClick={onResetMixer}
                  className="px-2.5 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                >
                  Reset Mixer
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(Object.keys(INSTRUMENT_LABELS) as InstrumentType[]).map((inst) => {
                  const ch = mixer[inst];
                  return (
                    <div
                      key={inst}
                      className="p-3 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{INSTRUMENT_LABELS[inst]}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onChangeMixerChannel(inst, { mute: !ch.mute })}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              ch.mute
                                ? 'bg-[#A3271B] text-white border-[#A3271B]'
                                : 'border-[#DDD5C8] dark:border-[#3A342C]'
                            }`}
                          >
                            M
                          </button>
                          <button
                            type="button"
                            onClick={() => onChangeMixerChannel(inst, { solo: !ch.solo })}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              ch.solo
                                ? 'bg-[#9A6B1F] text-white border-[#9A6B1F]'
                                : 'border-[#DDD5C8] dark:border-[#3A342C]'
                            }`}
                          >
                            S
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                          <span>Volume</span>
                          <span className="font-mono-tabular">{Math.round(ch.volume * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={120}
                          value={Math.round(ch.volume * 100)}
                          onChange={(e) =>
                            onChangeMixerChannel(inst, { volume: Number(e.target.value) / 100 })
                          }
                          className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                          <span>Pan Stereo</span>
                          <span className="font-mono-tabular">
                            {ch.pan === 0
                              ? 'Tengah'
                              : ch.pan < 0
                              ? `Kiri ${Math.abs(Math.round(ch.pan * 100))}%`
                              : `Kanan ${Math.round(ch.pan * 100)}%`}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-100}
                          max={100}
                          value={Math.round(ch.pan * 100)}
                          onChange={(e) =>
                            onChangeMixerChannel(inst, { pan: Number(e.target.value) / 100 })
                          }
                          className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                          <span>Reverb Pendopo</span>
                          <span className="font-mono-tabular">{Math.round(ch.reverbSend * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(ch.reverbSend * 100)}
                          onChange={(e) =>
                            onChangeMixerChannel(inst, {
                              reverbSend: Number(e.target.value) / 100,
                            })
                          }
                          className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                        />
                      </div>

                      <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C] truncate">
                        Suara: {ch.soundProfile}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'perangkat' && (
            <div className="space-y-5">
              {/* Preset Perangkat (F14.2) */}
              <div className="space-y-2">
                <span className="font-semibold text-sm flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[#7A4A2B]" />
                  <span>Preset Perangkat &amp; Embat Gamelan (F14.2)</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {perangkatList.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleApplyProfile(p)}
                      className={`p-3 rounded border text-left transition-colors ${
                        selectedProfileId === p.id
                          ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 dark:border-[#E2A875]'
                          : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                      }`}
                    >
                      <div className="font-semibold flex items-center justify-between">
                        <span>{p.nama}</span>
                        {selectedProfileId === p.id && <Check className="w-3.5 h-3.5 text-[#7A4A2B]" />}
                      </div>
                      <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                        {p.keterangan}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {extremeWarning && (
                <div className="p-3 rounded border border-[#8A5A00]/40 bg-[#8A5A00]/10 text-[#8A5A00] dark:text-[#F0C070] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{extremeWarning}</span>
                </div>
              )}

              {/* Penyetelan Cent Sléndro & Pélog (F14.1) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5">
                  <h3 className="font-semibold text-sm">Laras Sléndro (Cent dari 1)</h3>
                  {slendroDegs.map((deg) => (
                    <div key={deg} className="flex items-center gap-2">
                      <span className="w-6 font-mono-tabular font-semibold">{deg}</span>
                      <input
                        type="range"
                        min={-100}
                        max={1200}
                        value={draftTuning.slendro[deg]}
                        onChange={(e) =>
                          handleCentChange('slendro', deg, Number(e.target.value))
                        }
                        className="flex-1 accent-[#7A4A2B]"
                      />
                      <span className="w-12 text-right font-mono-tabular">
                        {draftTuning.slendro[deg]} c
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePreviewNote('slendro', deg)}
                        title="Dengarkan nada"
                        className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2]"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5">
                  <h3 className="font-semibold text-sm">Laras Pélog (Cent dari 1)</h3>
                  {pelogDegs.map((deg) => (
                    <div key={deg} className="flex items-center gap-2">
                      <span className="w-6 font-mono-tabular font-semibold">{deg}</span>
                      <input
                        type="range"
                        min={-100}
                        max={1200}
                        value={draftTuning.pelog[deg]}
                        onChange={(e) =>
                          handleCentChange('pelog', deg, Number(e.target.value))
                        }
                        className="flex-1 accent-[#7A4A2B]"
                      />
                      <span className="w-12 text-right font-mono-tabular">
                        {draftTuning.pelog[deg]} c
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePreviewNote('pelog', deg)}
                        title="Dengarkan nada"
                        className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2]"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Impor Sampel Audio Kustom (A6 & F14.3) */}
              <div className="p-4 rounded border border-[#DDD5C8] dark:border-[#3A342C] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm">Impor Sampel Audio Gamelan Kustom</h3>
                    <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                      Unggah berkas WAV/MP3/OGG untuk menggantikan suara sintesis pada sesi ini.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px]">
                    <span>Frekuensi Dasar (Hz):</span>
                    <input
                      type="number"
                      min={60}
                      max={1000}
                      step={0.1}
                      value={baseFreqInput}
                      onChange={(e) => setBaseFreqInput(Number(e.target.value) || 261.63)}
                      className="w-20 px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] font-mono-tabular bg-white dark:bg-[#27221C]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['balungan', 'bonangan', 'gendheran', 'gambangan'] as InstrumentType[]).map(
                    (inst) => (
                      <label
                        key={inst}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Sampel {INSTRUMENT_LABELS[inst]}</span>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUploadSample(inst, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )
                  )}
                </div>
                {sampleInfo && <p className="text-[11px] text-[#2F6F4A]">{sampleInfo}</p>}
              </div>

              {/* Simpan Sebagai Perangkat Baru */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C]">
                <div className="flex items-center gap-2 flex-1">
                  <Plus className="w-4 h-4 text-[#6B6257] shrink-0" />
                  <input
                    type="text"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    placeholder="Opsional: nama perangkat baru untuk disimpan..."
                    className="flex-1 px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleSavePerangkat()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Terapkan &amp; Simpan Tuning</span>
                </button>
              </div>
              {savingMsg && <p className="text-[11px] text-[#2F6F4A]">{savingMsg}</p>}
            </div>
          )}

          {tab === 'kamus' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-sm flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                    <span>Kamus Interpretasi Pemutaran Karawitan</span>
                  </h3>
                  <p className="text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                    Menentukan bagaimana simbol andhĕgan, irama, suwuk, dan ornamen grĕgĕl diterjemahkan ke pewaktuan audio dan ekspor WAV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateDictionary({ ...DEFAULT_PLAYBACK_DICTIONARY })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Bawaan</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Jeda Andhĕgan (ms)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.andheganPauseMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4000}
                    step={50}
                    value={dictionary.andheganPauseMs}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, andheganPauseMs: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Lama jeda hening pada simbol penanda andhĕgan (ᵃ‾) sebelum gatra dilanjutkan.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Ekor Suwuk / Peluruhan (ms)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.suwukFadeMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2500}
                    step={50}
                    value={dictionary.suwukFadeMs}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, suwukFadeMs: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Tambahan durasi resonansi gòng/saron saat penanda suwuk (swk).
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Faktor Dipĕrlambat (Rallentando)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.diperlambatFactor.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.0}
                    step={0.05}
                    value={dictionary.diperlambatFactor}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, diperlambatFactor: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Pengali durasi ketukan ketika menemui tanda dipĕrlambat (panah kiri).
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Faktor Dipĕrcĕpat (Accelerando)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.dipercepatFactor.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.0}
                    step={0.02}
                    value={dictionary.dipercepatFactor}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, dipercepatFactor: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Pengali durasi ketukan ketika menemui tanda dipĕrcĕpat (panah kanan).
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Skala Irama II (Tanggung / Dados)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.iramaIIFactor.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.5}
                    step={0.05}
                    value={dictionary.iramaIIFactor}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, iramaIIFactor: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Rasio pelebaran sabetan balungan pada bagian berirama II.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>Skala Irama III (Wiled)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.iramaIIIFactor.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1.1}
                    max={3.0}
                    step={0.05}
                    value={dictionary.iramaIIIFactor}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, iramaIIIFactor: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Rasio pelebaran sabetan balungan pada bagian berirama III.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/60 dark:bg-[#27221C]/60 space-y-2 md:col-span-2">
                  <div className="flex justify-between font-medium">
                    <span>Lebar Ornamen Grĕgĕl (Cent)</span>
                    <span className="font-mono-tabular font-semibold">{dictionary.gregelCents} c</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={dictionary.gregelCents}
                    onChange={(e) =>
                      onUpdateDictionary({ ...dictionary, gregelCents: Number(e.target.value) })
                    }
                    className="w-full accent-[#7A4A2B] dark:accent-[#E2A875]"
                  />
                  <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Simpangan frekuensi ayunan ornamen grĕgĕl pada vokal dan rĕbab.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
