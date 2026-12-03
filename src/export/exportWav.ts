import {
  InstrumentType,
  MixerStateMap,
  PlaybackDictionaryConfig,
  Score,
  TuningMap,
} from '../model/types';
import { getNoteFrequency } from '../notasi/tuning';
import { buildImpulseResponseBuffer, DEFAULT_MIXER_STATE } from '../playback/audioEngine';
import { buildPlaybackPlan, PlaybackPlan } from '../playback/scheduler';

const TARGET_MAX_LINEAR_PEAK = Math.pow(10, -1 / 20); // -1 dBFS (~0.89125)

/**
 * Mengkodekan channel AudioBuffer float32 stereo ke RIFF WAV 16-bit PCM sambil menjamin
 * puncak sinyal tidak melampaui -1 dBFS (Audio A5 & U24).
 */
export function encodeStereoFloatToWav16(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): { buffer: ArrayBuffer; peakDb: number; durationSec: number } {
  const numSamples = Math.min(left.length, right.length);
  let maxPeak = 0;
  for (let i = 0; i < numSamples; i += 1) {
    const al = Math.abs(left[i]);
    const ar = Math.abs(right[i]);
    if (al > maxPeak) maxPeak = al;
    if (ar > maxPeak) maxPeak = ar;
  }

  const ceilingScale = maxPeak > TARGET_MAX_LINEAR_PEAK ? TARGET_MAX_LINEAR_PEAK / maxPeak : 1;
  const finalPeak = maxPeak * ceilingScale;
  const peakDb = finalPeak > 1e-6 ? 20 * Math.log10(finalPeak) : -96;

  const bytesPerSample = 2;
  const blockAlign = 2 * bytesPerSample;
  const dataSize = numSamples * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 2, true); // Stereo
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const l = Math.max(-1, Math.min(1, left[i] * ceilingScale));
    const r = Math.max(-1, Math.min(1, right[i] * ceilingScale));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return {
    buffer,
    peakDb,
    durationSec: numSamples / sampleRate,
  };
}

/**
 * Merender partitur menjadi berkas WAV 16-bit PCM stereo (44.1 atau 48 kHz)
 * melalui OfflineAudioContext.startRendering() yang sesungguhnya (Audio A5 & U24).
 */
export async function renderScoreToWavBuffer(
  score: Score,
  tuning?: TuningMap,
  options: {
    sampleRate?: 44100 | 48000;
    mixer?: MixerStateMap;
    implicitBentukKolotomik?: boolean;
    dictionary?: PlaybackDictionaryConfig;
  } = {}
): Promise<{ buffer: ArrayBuffer; peakDb: number; durationSec: number }> {
  const sampleRate = options.sampleRate ?? 44100;
  const mixer = options.mixer ?? DEFAULT_MIXER_STATE;
  const plan: PlaybackPlan = buildPlaybackPlan(score, {
    iramaMultiplier: true,
    implicitBentukKolotomik: options.implicitBentukKolotomik,
    dictionary: options.dictionary,
  });

  const exactDuration = Math.max(0.2, plan.totalDurationSec);
  const numSamples = Math.round(sampleRate * exactDuration);

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const offlineCtx = new OfflineCtx(2, numSamples, sampleRate);

  const masterGain = offlineCtx.createGain();
  masterGain.gain.value = 0.85;

  const compressor = offlineCtx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 12;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.008;
  compressor.release.value = 0.16;

  const limiter = offlineCtx.createDynamicsCompressor();
  limiter.threshold.value = -1.0;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.05;

  const reverb = offlineCtx.createConvolver();
  reverb.buffer = buildImpulseResponseBuffer(offlineCtx, 0.85);
  const reverbReturn = offlineCtx.createGain();
  reverbReturn.gain.value = 0.35;
  reverb.connect(reverbReturn);
  reverbReturn.connect(masterGain);

  masterGain.connect(compressor);
  compressor.connect(limiter);
  limiter.connect(offlineCtx.destination);

  const buses: Partial<Record<InstrumentType, GainNode>> = {};
  const anySolo = Object.values(mixer).some((c) => c.solo);

  const getBus = (inst: InstrumentType): GainNode => {
    if (!buses[inst]) {
      const ch = mixer[inst] ?? DEFAULT_MIXER_STATE.balungan;
      const audible = !ch.mute && (!anySolo || ch.solo);
      const gain = offlineCtx.createGain();
      gain.gain.value = audible ? ch.volume : 0;
      const panner = offlineCtx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, ch.pan));
      const send = offlineCtx.createGain();
      send.gain.value = Math.max(0, Math.min(1, ch.reverbSend));
      gain.connect(panner);
      panner.connect(masterGain);
      panner.connect(send);
      send.connect(reverb);
      buses[inst] = gain;
    }
    return buses[inst]!;
  };

  for (const ev of plan.events) {
    if (ev.isRest || ev.isMetronomeClick) continue;

    if (ev.kendhangKode) {
      const osc = offlineCtx.createOscillator();
      const g = offlineCtx.createGain();
      const isLow =
        ev.kendhangKode === 'dhah_ageng' ||
        ev.kendhangKode === 'dhang_kalih' ||
        ev.kendhangKode === 'dhen' ||
        ev.kendhangKode === 'dlong' ||
        ev.kendhangKode === 'thung' ||
        ev.kendhangKode === 'tlong';
      const decay = isLow ? 0.25 : 0.1;
      osc.frequency.setValueAtTime(isLow ? 145 : 340, ev.timeOffsetSec);
      osc.frequency.exponentialRampToValueAtTime(isLow ? 65 : 190, ev.timeOffsetSec + decay);
      g.gain.setValueAtTime(0.001, ev.timeOffsetSec);
      g.gain.linearRampToValueAtTime(isLow ? 0.42 : 0.26, ev.timeOffsetSec + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, ev.timeOffsetSec + decay);
      osc.connect(g);
      g.connect(getBus('kendhangan'));
      osc.start(ev.timeOffsetSec);
      osc.stop(ev.timeOffsetSec + decay + 0.03);
      continue;
    }

    if (ev.derajat === undefined || ev.oktaf === undefined) continue;

    const scheduleNote = (freq: number, scaleGain = 1) => {
      const osc1 = offlineCtx.createOscillator();
      const osc2 = offlineCtx.createOscillator();
      const gain = offlineCtx.createGain();
      const overtoneGain = offlineCtx.createGain();

      const isWood = ev.instrument === 'gambangan';
      const isString = ev.instrument === 'rebaban' || ev.instrument === 'vokal';

      osc1.type = isString ? 'triangle' : 'sine';
      osc2.type = isWood ? 'sine' : 'triangle';

      const when = ev.timeOffsetSec;
      const dur = ev.durationSec;

      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(isWood ? freq * 3.0 : freq * 2.756, when);

      overtoneGain.gain.setValueAtTime(isWood ? 0.14 : isString ? 0.18 : 0.22, when);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, when + Math.min(dur, 0.45));

      const peak = (ev.instrument === 'balungan' ? 0.34 : 0.24) * scaleGain;
      const decay = isString
        ? Math.max(0.2, dur * 0.95)
        : Math.max(0.35, Math.min(dur * 1.25, exactDuration - when));

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(peak, when + (isString ? 0.035 : 0.006));
      gain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(getBus(ev.instrument));

      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + decay + 0.04);
      osc2.stop(when + decay + 0.04);
    };

    const freq = getNoteFrequency(
      ev.derajat,
      ev.oktaf,
      ev.laras,
      ev.pathet,
      ev.nadaDasar,
      tuning
    );
    scheduleNote(freq, 1);

    if (ev.kempyung) {
      const freq2 = getNoteFrequency(
        ev.kempyung.derajat,
        ev.kempyung.oktaf,
        ev.laras,
        ev.pathet,
        ev.nadaDasar,
        tuning
      );
      scheduleNote(freq2, 0.7);
    }

    for (const k of ev.kolotomik) {
      const bus = getBus('balungan');
      const when = ev.timeOffsetSec;
      const isGong = k === 'G' || k === 'S0' || k === 'S9' || k === 'SG';
      const isKenong = k === 'N' || k === 'SJ' || k === 'P';
      if (isGong) {
        const osc = offlineCtx.createOscillator();
        const g = offlineCtx.createGain();
        const decay = Math.min(k === 'G' ? 2.8 : 1.6, Math.max(0.2, exactDuration - when));
        osc.frequency.setValueAtTime(k === 'G' ? 64 : 96, when);
        g.gain.setValueAtTime(0.001, when);
        g.gain.linearRampToValueAtTime(k === 'G' ? 0.45 : 0.35, when + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, when + decay);
        osc.connect(g);
        g.connect(bus);
        osc.start(when);
        osc.stop(when + decay + 0.03);
      } else if (isKenong) {
        const osc = offlineCtx.createOscillator();
        const g = offlineCtx.createGain();
        const f = k === 'P' ? Math.max(130, freq * 0.5) : Math.min(520, freq);
        const decay = Math.min(1.2, Math.max(0.15, exactDuration - when));
        osc.frequency.setValueAtTime(f, when);
        g.gain.setValueAtTime(0.001, when);
        g.gain.linearRampToValueAtTime(0.28, when + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, when + decay);
        osc.connect(g);
        g.connect(bus);
        osc.start(when);
        osc.stop(when + decay + 0.03);
      } else if (k === '=' || k === '-') {
        const osc = offlineCtx.createOscillator();
        const g = offlineCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(k === '=' ? 680 : 880, when);
        g.gain.setValueAtTime(0.001, when);
        g.gain.linearRampToValueAtTime(0.16, when + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0008, when + 0.2);
        osc.connect(g);
        g.connect(bus);
        osc.start(when);
        osc.stop(when + 0.22);
      }
    }
  }

  const rendered = await offlineCtx.startRendering();
  const ch0 = rendered.getChannelData(0);
  const ch1 = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : ch0;

  return encodeStereoFloatToWav16(ch0, ch1, sampleRate);
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

export async function downloadScoreWav(
  score: Score,
  tuning?: TuningMap,
  options?: {
    sampleRate?: 44100 | 48000;
    mixer?: MixerStateMap;
    implicitBentukKolotomik?: boolean;
    dictionary?: PlaybackDictionaryConfig;
  }
): Promise<{ peakDb: number; durationSec: number }> {
  const { buffer, peakDb, durationSec } = await renderScoreToWavBuffer(score, tuning, options);
  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.download = `${slug || 'partitur'}.wav`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return { peakDb, durationSec };
}
