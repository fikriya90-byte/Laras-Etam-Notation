import {
  CellAddress,
  Degree,
  InstrumentType,
  KendhangCode,
  Laras,
  LayerNumber,
  ModifierCode,
  Octave,
  Pathet,
  PlaybackDictionaryConfig,
  Score,
  Token,
} from '../model/types';
import { getTokenDurationBeats } from '../model/validation';

export type LoopMode = 'none' | 'all' | 'section' | 'gongan' | 'selection';

export interface ScheduledEvent {
  id: string;
  timeOffsetSec: number;
  durationSec: number;
  instrument: InstrumentType;
  layer: LayerNumber;
  laras: Laras;
  pathet: Pathet;
  nadaDasar: string;
  derajat?: Degree;
  oktaf?: Octave;
  kempyung?: { derajat: Degree; oktaf: Octave } | null;
  kolotomik: ModifierCode[];
  kendhangKode?: KendhangCode;
  isRest: boolean;
  isMetronomeClick?: boolean;
  isCountIn?: boolean;
  suwukTrigger?: boolean;
  address: CellAddress;
}

export interface PlaybackPlan {
  events: ScheduledEvent[];
  totalDurationSec: number;
  countInDurationSec: number;
}

export interface PlaybackBuildOptions {
  startSectionIdx?: number;
  startGatraIdx?: number;
  onlySectionIdx?: number;
  onlyGonganAt?: {
    bagianIdx: number;
    instrumenIdx: number;
    startGatraIdx: number;
    endGatraIdx: number;
  };
  onlySelectedCells?: CellAddress[];
  implicitBentukKolotomik?: boolean;
  iramaMultiplier?: boolean;
  countInBeats?: number;
  includeMetronome?: boolean;
  dictionary?: PlaybackDictionaryConfig;
}

function getIramaSpeedFactor(
  irama: string | undefined,
  dict?: PlaybackDictionaryConfig
): number {
  if (irama === 'II') return dict?.iramaIIFactor ?? 1.35;
  if (irama === 'III') return dict?.iramaIIIFactor ?? 1.75;
  return 1.0;
}

/**
 * Menghitung jadwal waktu presisi dalam detik (0..totalDurationSec) untuk diputar dengan AudioContext.currentTime.
 * Mendukung tanda harga (J/K/L), pengulangan ([ ... ]), suwuk (F), diperlambat (D), dipercepat (H),
 * lapisan 1–4, putar dari gatra tertentu, count-in, dan metronom.
 */
export function buildPlaybackPlan(
  score: Score,
  options: PlaybackBuildOptions = {}
): PlaybackPlan {
  const events: ScheduledEvent[] = [];
  const baseBpm = Math.max(30, Math.min(200, score.tempo || 60));
  const beatBaseSec = 60 / baseBpm;
  const countInBeats = options.countInBeats ?? 0;
  const countInDurationSec = countInBeats * beatBaseSec;

  if (countInBeats > 0) {
    for (let i = 0; i < countInBeats; i += 1) {
      events.push({
        id: `countin-${i}`,
        timeOffsetSec: i * beatBaseSec,
        durationSec: 0.08,
        instrument: 'balungan',
        layer: 1,
        laras: score.laras,
        pathet: score.pathet,
        nadaDasar: score.nadaDasar,
        kolotomik: [],
        isRest: false,
        isMetronomeClick: true,
        isCountIn: true,
        address: {
          bagianIdx: options.startSectionIdx ?? 0,
          instrumenIdx: 0,
          gatraIdx: options.startGatraIdx ?? 0,
          selIdx: i % 4,
          barisTangan: 'kanan',
        },
      });
    }
  }

  const selectedKeys = options.onlySelectedCells
    ? new Set(
        options.onlySelectedCells.map(
          (a) => `${a.bagianIdx}-${a.instrumenIdx}-${a.gatraIdx}-${a.selIdx}`
        )
      )
    : null;

  let maxEndSec = countInDurationSec;
  let sectionStartSec = countInDurationSec;

  score.bagian.forEach((bagian, bagianIdx) => {
    if (options.onlySectionIdx !== undefined && bagianIdx !== options.onlySectionIdx) {
      return;
    }
    if (options.startSectionIdx !== undefined && bagianIdx < options.startSectionIdx) {
      return;
    }

    const sectionLaras = bagian.laras ?? score.laras;
    const sectionPathet = bagian.pathet ?? score.pathet;
    const sectionIrama = bagian.irama || score.irama;
    const iramaFactor = options.iramaMultiplier
      ? getIramaSpeedFactor(sectionIrama, options.dictionary)
      : 1.0;

    let sectionDurationSec = 0;

    bagian.instrumen.forEach((instrumen, instrumenIdx) => {
      let currentSec = sectionStartSec;
      let tempoFactor = 1.0;
      let suwukTriggered = false;

      const gatraSequence: number[] = [];
      let gStart =
        options.startSectionIdx === bagianIdx && options.startGatraIdx !== undefined
          ? Math.max(0, options.startGatraIdx)
          : 0;
      let gEnd = instrumen.gatra.length - 1;

      if (
        options.onlyGonganAt &&
        options.onlyGonganAt.bagianIdx === bagianIdx &&
        options.onlyGonganAt.instrumenIdx === instrumenIdx
      ) {
        gStart = Math.max(0, options.onlyGonganAt.startGatraIdx);
        gEnd = Math.min(instrumen.gatra.length - 1, options.onlyGonganAt.endGatraIdx);
      }

      let repeatOpenIdx: number | null = null;
      const repeatedRanges = new Set<string>();

      for (let gIdx = gStart; gIdx <= gEnd; gIdx += 1) {
        gatraSequence.push(gIdx);
        const gtr = instrumen.gatra[gIdx];
        let hasOpen = false;
        let hasClose = false;
        gtr.sel.forEach((c) => {
          c.token.forEach((t) => {
            if (t.tipe === 'penanda' && t.kode === 'ulang_buka') hasOpen = true;
            if (t.tipe === 'penanda' && t.kode === 'ulang_tutup') hasClose = true;
          });
        });
        if (hasOpen && repeatOpenIdx === null) {
          repeatOpenIdx = gIdx;
        }
        if (hasClose && repeatOpenIdx !== null) {
          const key = `${repeatOpenIdx}-${gIdx}`;
          if (!repeatedRanges.has(key)) {
            repeatedRanges.add(key);
            for (let r = repeatOpenIdx; r <= gIdx; r += 1) {
              gatraSequence.push(r);
            }
          }
          repeatOpenIdx = null;
        }
      }

      gatraSequence.forEach((gatraIdx, seqPos) => {
        if (suwukTriggered) return;
        const gatra = instrumen.gatra[gatraIdx];

        const scheduleTrackRow = (
          rowHand: 'kanan' | 'kiri',
          layer: LayerNumber,
          getTokens: (selIdx: number) => Token[],
          emitMetronome: boolean
        ) => {
          let rowSec = currentSec;

          gatra.sel.forEach((_sel, selIdx) => {
            const tokens = getTokens(selIdx);
            const cellSelected =
              !selectedKeys ||
              selectedKeys.has(`${bagianIdx}-${instrumenIdx}-${gatraIdx}-${selIdx}`);

            if (emitMetronome && options.includeMetronome && cellSelected) {
              const beatSec = (60 / baseBpm) * iramaFactor * tempoFactor;
              events.push({
                id: `metro-${bagianIdx}-${instrumenIdx}-${seqPos}-${selIdx}`,
                timeOffsetSec: rowSec,
                durationSec: 0.05,
                instrument: 'balungan',
                layer: 1,
                laras: sectionLaras,
                pathet: sectionPathet,
                nadaDasar: score.nadaDasar,
                kolotomik: [],
                isRest: false,
                isMetronomeClick: true,
                address: {
                  bagianIdx,
                  instrumenIdx,
                  gatraIdx,
                  selIdx,
                  barisTangan: rowHand,
                },
              });
              if (tokens.length === 0) {
                rowSec += beatSec;
                return;
              }
            }

            if (tokens.length === 0) {
              const beatSec = (60 / baseBpm) * iramaFactor * tempoFactor;
              rowSec += beatSec;
              return;
            }

            tokens.forEach((tok, tokIdx) => {
              if (tok.tipe === 'teks') return;

              if (tok.tipe === 'penanda') {
                if (tok.kode === 'diperlambat') {
                  const inc = (options.dictionary?.diperlambatFactor ?? 1.15) - 1;
                  tempoFactor = Math.min(1.8, tempoFactor + Math.max(0.05, inc));
                } else if (tok.kode === 'dipercepat') {
                  const dec = 1 - (options.dictionary?.dipercepatFactor ?? 0.88);
                  tempoFactor = Math.max(0.55, tempoFactor - Math.max(0.05, dec));
                } else if (tok.kode === 'andhegan') {
                  rowSec += (options.dictionary?.andheganPauseMs ?? 900) / 1000;
                } else if (tok.kode === 'suwuk') {
                  suwukTriggered = true;
                  events.push({
                    id: `suwuk-${bagianIdx}-${instrumenIdx}-${seqPos}-${selIdx}-${tokIdx}`,
                    timeOffsetSec: rowSec,
                    durationSec: (options.dictionary?.suwukFadeMs ?? 200) / 1000,
                    instrument: instrumen.jenis,
                    layer,
                    laras: sectionLaras,
                    pathet: sectionPathet,
                    nadaDasar: score.nadaDasar,
                    kolotomik: [],
                    isRest: true,
                    suwukTrigger: true,
                    address: {
                      bagianIdx,
                      instrumenIdx,
                      gatraIdx,
                      selIdx,
                      barisTangan: rowHand,
                      lapisan: layer,
                    },
                  });
                }
                return;
              }

              const beats = getTokenDurationBeats(tok);
              const beatSec = (60 / baseBpm) * iramaFactor * tempoFactor;
              const durSec = Math.max(0.05, beats * beatSec);

              if (!cellSelected) {
                return;
              }

              const addr: CellAddress = {
                bagianIdx,
                instrumenIdx,
                gatraIdx,
                selIdx,
                barisTangan: rowHand,
                lapisan: layer,
              };

              if (tok.tipe === 'kendhang') {
                events.push({
                  id: `ev-${bagianIdx}-${instrumenIdx}-${seqPos}-${selIdx}-${rowHand}-L${layer}-${tokIdx}`,
                  timeOffsetSec: rowSec,
                  durationSec: durSec,
                  instrument: 'kendhangan',
                  layer,
                  laras: sectionLaras,
                  pathet: sectionPathet,
                  nadaDasar: score.nadaDasar,
                  kolotomik: [],
                  kendhangKode: tok.kode,
                  isRest: false,
                  address: addr,
                });
              } else if (tok.tipe === 'sela' || tok.tipe === 'perpanjangan') {
                events.push({
                  id: `ev-${bagianIdx}-${instrumenIdx}-${seqPos}-${selIdx}-${rowHand}-L${layer}-${tokIdx}`,
                  timeOffsetSec: rowSec,
                  durationSec: durSec,
                  instrument: instrumen.jenis,
                  layer,
                  laras: sectionLaras,
                  pathet: sectionPathet,
                  nadaDasar: score.nadaDasar,
                  kolotomik: [],
                  isRest: true,
                  address: addr,
                });
              } else if (tok.tipe === 'nada') {
                const kolMods = tok.mod.filter((m) =>
                  ['N', 'P', '=', '-', 'G', 'S0', 'S9', 'SG', 'SJ'].includes(m)
                );

                if (
                  options.implicitBentukKolotomik &&
                  instrumen.jenis === 'balungan' &&
                  rowHand === 'kanan' &&
                  layer === 1 &&
                  selIdx === gatra.sel.length - 1 &&
                  tokIdx === tokens.length - 1 &&
                  kolMods.length === 0
                ) {
                  const gNum = gatraIdx + 1;
                  if (
                    score.bentukGendhing.gatraPerKenong > 0 &&
                    gNum % score.bentukGendhing.gatraPerKenong === 0
                  ) {
                    kolMods.push('N');
                  } else if (
                    score.bentukGendhing.gatraPerKempul > 0 &&
                    gNum % score.bentukGendhing.gatraPerKempul === 0
                  ) {
                    kolMods.push('P');
                  }
                }

                events.push({
                  id: `ev-${bagianIdx}-${instrumenIdx}-${seqPos}-${selIdx}-${rowHand}-L${layer}-${tokIdx}`,
                  timeOffsetSec: rowSec,
                  durationSec: durSec,
                  instrument: instrumen.jenis,
                  layer,
                  laras: sectionLaras,
                  pathet: sectionPathet,
                  nadaDasar: score.nadaDasar,
                  derajat: tok.derajat,
                  oktaf: tok.oktaf,
                  kempyung: tok.kempyung,
                  kolotomik: kolMods,
                  isRest: false,
                  address: addr,
                });
              }

              rowSec += durSec;
            });
          });

          return rowSec;
        };

        const endRight = scheduleTrackRow(
          'kanan',
          1,
          (idx) => gatra.sel[idx].token,
          instrumenIdx === 0
        );

        // Jadwalkan lapisan 2–4 secara paralel pada gatra yang sama
        for (const layer of [2, 3, 4] as LayerNumber[]) {
          const hasLayer = gatra.sel.some(
            (c) => c.lapisan?.[layer] && c.lapisan[layer]!.length > 0
          );
          if (hasLayer) {
            scheduleTrackRow('kanan', layer, (idx) => gatra.sel[idx].lapisan?.[layer] ?? [], false);
          }
        }

        const hasLeft = gatra.sel.some((c) => c.tanganKiri && c.tanganKiri.length > 0);
        const endLeft = hasLeft
          ? scheduleTrackRow('kiri', 1, (idx) => gatra.sel[idx].tanganKiri ?? [], false)
          : endRight;

        currentSec = Math.max(endRight, endLeft);
      });

      const trackDur = currentSec - sectionStartSec;
      if (trackDur > sectionDurationSec) {
        sectionDurationSec = trackDur;
      }
      if (currentSec > maxEndSec) {
        maxEndSec = currentSec;
      }
    });

    sectionStartSec += sectionDurationSec;
  });

  events.sort((a, b) => a.timeOffsetSec - b.timeOffsetSec);
  return {
    events,
    totalDurationSec: maxEndSec,
    countInDurationSec,
  };
}
