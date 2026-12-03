import {
  AudioMixerChannelState,
  CellAddress,
  InstrumentType,
  KendhangCode,
  MixerStateMap,
  ModifierCode,
  TuningMap,
} from '../model/types';
import { getNoteFrequency } from '../notasi/tuning';
import { PlaybackPlan, ScheduledEvent } from './scheduler';

export const DEFAULT_MIXER_STATE: MixerStateMap = {
  balungan: { volume: 0.9, pan: 0, mute: false, solo: false, reverbSend: 0.22, soundProfile: 'sintesis-perunggu' },
  bonangan: { volume: 0.8, pan: -0.25, mute: false, solo: false, reverbSend: 0.26, soundProfile: 'sintesis-pencon' },
  gambangan: { volume: 0.72, pan: 0.25, mute: false, solo: false, reverbSend: 0.18, soundProfile: 'sintesis-kayu' },
  gendheran: { volume: 0.75, pan: -0.15, mute: false, solo: false, reverbSend: 0.25, soundProfile: 'sintesis-gendher' },
  sitheran: { volume: 0.7, pan: 0.3, mute: false, solo: false, reverbSend: 0.2, soundProfile: 'sintesis-petik' },
  rebaban: { volume: 0.78, pan: 0.15, mute: false, solo: false, reverbSend: 0.28, soundProfile: 'sintesis-gesek' },
  kendhangan: { volume: 0.85, pan: 0.05, mute: false, solo: false, reverbSend: 0.12, soundProfile: 'sintesis-kendhang' },
  vokal: { volume: 0.82, pan: 0, mute: false, solo: false, reverbSend: 0.3, soundProfile: 'sintesis-vokal' },
};

export interface AudioEngineCallbacks {
  onActiveEvent?: (address: CellAddress | null) => void;
  onProgress?: (currentSec: number, totalSec: number, peakDb: number, isClipping: boolean) => void;
  onSamplesLoading?: (loading: boolean, label?: string) => void;
  onEnded?: () => void;
}

interface ActiveVoiceRef {
  stopAt: (whenSec: number, fadeSec: number) => void;
}

/**
 * ASUMSI (Audio A4): Nilai awal kompresor (-18 dB, rasio 3:1), limiter (-1 dBFS, rasio 20:1),
 * dan reverb konvolusi pendopo ~0.85s terkalibrasi agar puncak sinyal tidak melampaui -1 dBFS.
 */
export function buildImpulseResponseBuffer(ctx: BaseAudioContext, seconds = 0.85): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * seconds));
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const env = Math.pow(1 - i / length, 2.8);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
  }
  return impulse;
}

export class GamelanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private limiterNode: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbReturnGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBuffer: Float32Array<ArrayBuffer> | null = null;

  private trackBuses: Partial<
    Record<
      InstrumentType,
      { gain: GainNode; panner: StereoPannerNode; reverbSend: GainNode }
    >
  > = {};

  private mixer: MixerStateMap = JSON.parse(JSON.stringify(DEFAULT_MIXER_STATE)) as MixerStateMap;
  private customSamples: Partial<Record<InstrumentType, { buffer: AudioBuffer; baseFreq: number }>> = {};

  private timerId: number | null = null;
  private meterRafId: number | null = null;
  private isPlaying = false;
  private isPaused = false;
  private pauseOffsetSec = 0;
  private loop = false;
  private plan: PlaybackPlan = { events: [], totalDurationSec: 0, countInDurationSec: 0 };
  private tuning: TuningMap | undefined;
  private startAudioTime = 0;
  private nextEventIdx = 0;
  private volume = 0.8;
  private callbacks: AudioEngineCallbacks = {};
  private scheduledTimeouts: number[] = [];

  private activeInstrumentVoices: Partial<Record<InstrumentType, ActiveVoiceRef[]>> = {};
  private activeGongVoices: ActiveVoiceRef[] = [];

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      // Kompresor halus (A4)
      this.compressorNode = this.ctx.createDynamicsCompressor();
      this.compressorNode.threshold.value = -18;
      this.compressorNode.knee.value = 12;
      this.compressorNode.ratio.value = 3;
      this.compressorNode.attack.value = 0.008;
      this.compressorNode.release.value = 0.16;

      // Limiter -1 dBFS (A4)
      this.limiterNode = this.ctx.createDynamicsCompressor();
      this.limiterNode.threshold.value = -1.0;
      this.limiterNode.knee.value = 0;
      this.limiterNode.ratio.value = 20;
      this.limiterNode.attack.value = 0.001;
      this.limiterNode.release.value = 0.05;

      // Reverb konvolusi terbatas (A4)
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = buildImpulseResponseBuffer(this.ctx, 0.85);
      this.reverbReturnGain = this.ctx.createGain();
      this.reverbReturnGain.gain.value = 0.4;
      this.reverbNode.connect(this.reverbReturnGain);
      this.reverbReturnGain.connect(this.masterGain);

      // Analyser untuk meter puncak & deteksi clipping (F13.2)
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyserBuffer = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));

      this.masterGain.connect(this.compressorNode);
      this.compressorNode.connect(this.limiterNode);
      this.limiterNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.syncMixerNodes();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOrCreateTrackBus(instrument: InstrumentType): GainNode | null {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.reverbNode) return null;
    if (!this.trackBuses[instrument]) {
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();
      const reverbSend = ctx.createGain();

      gain.connect(panner);
      panner.connect(this.masterGain);
      panner.connect(reverbSend);
      reverbSend.connect(this.reverbNode);

      this.trackBuses[instrument] = { gain, panner, reverbSend };
      this.applyChannelToBus(instrument);
    }
    return this.trackBuses[instrument]!.gain;
  }

  private applyChannelToBus(instrument: InstrumentType): void {
    const bus = this.trackBuses[instrument];
    const ch = this.mixer[instrument];
    if (!bus || !ch || !this.ctx) return;
    const anySolo = Object.values(this.mixer).some((c) => c.solo);
    const audible = !ch.mute && (!anySolo || ch.solo);
    const effectiveVol = audible ? Math.max(0, Math.min(1.2, ch.volume)) : 0;

    bus.gain.gain.setTargetAtTime(effectiveVol, this.ctx.currentTime, 0.015);
    bus.panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, ch.pan)), this.ctx.currentTime, 0.015);
    bus.reverbSend.gain.setTargetAtTime(
      Math.max(0, Math.min(1, ch.reverbSend)),
      this.ctx.currentTime,
      0.015
    );
  }

  private syncMixerNodes(): void {
    (Object.keys(this.mixer) as InstrumentType[]).forEach((inst) => {
      if (this.trackBuses[inst]) {
        this.applyChannelToBus(inst);
      }
    });
  }

  public setMixerState(next: MixerStateMap): void {
    this.mixer = next;
    this.syncMixerNodes();
  }

  public updateMixerChannel(
    instrument: InstrumentType,
    patch: Partial<AudioMixerChannelState>
  ): void {
    this.mixer = {
      ...this.mixer,
      [instrument]: { ...this.mixer[instrument], ...patch },
    };
    this.syncMixerNodes();
  }

  public getMixerState(): MixerStateMap {
    return this.mixer;
  }

  public async loadCustomInstrumentSample(
    instrument: InstrumentType,
    file: File,
    baseFreq = 261.63
  ): Promise<{ warning?: string }> {
    const ctx = this.ensureContext();
    const arr = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arr);
    this.customSamples[instrument] = { buffer: decoded, baseFreq };
    return {};
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setTuning(tuning: TuningMap): void {
    this.tuning = tuning;
  }

  public start(
    plan: PlaybackPlan,
    options: {
      loop: boolean;
      tuning?: TuningMap;
      resumeFromOffsetSec?: number;
      callbacks?: AudioEngineCallbacks;
    }
  ): void {
    this.stop();
    if (plan.events.length === 0) {
      options.callbacks?.onEnded?.();
      return;
    }

    options.callbacks?.onSamplesLoading?.(true, 'Menyiapkan mesin audio & bus instrumen...');
    const ctx = this.ensureContext();
    options.callbacks?.onSamplesLoading?.(false);

    this.plan = plan;
    this.loop = options.loop;
    this.tuning = options.tuning;
    this.callbacks = options.callbacks ?? {};
    this.isPlaying = true;
    this.isPaused = false;

    const offset = options.resumeFromOffsetSec ?? 0;
    this.nextEventIdx = plan.events.findIndex((e) => e.timeOffsetSec >= offset);
    if (this.nextEventIdx === -1) this.nextEventIdx = 0;

    this.startAudioTime = ctx.currentTime + 0.05 - offset;

    // Lookahead 25 ms timer, 100 ms window (Audio A2)
    this.scheduleLoop();
    this.timerId = window.setInterval(() => this.scheduleLoop(), 25);
    this.startMeterLoop();
  }

  public pause(): number {
    if (!this.isPlaying || !this.ctx) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this.startAudioTime);
    this.pauseOffsetSec = elapsed;
    this.stop(true);
    this.isPaused = true;
    return elapsed;
  }

  public stop(preservePausedFlag = false): void {
    this.isPlaying = false;
    if (!preservePausedFlag) {
      this.isPaused = false;
      this.pauseOffsetSec = 0;
    }
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.meterRafId !== null) {
      window.cancelAnimationFrame(this.meterRafId);
      this.meterRafId = null;
    }
    for (const tid of this.scheduledTimeouts) {
      window.clearTimeout(tid);
    }
    this.scheduledTimeouts = [];

    if (this.ctx) {
      const now = this.ctx.currentTime;
      Object.values(this.activeInstrumentVoices).forEach((list) => {
        list?.forEach((v) => v.stopAt(now, 0.035));
      });
      this.activeGongVoices.forEach((v) => v.stopAt(now, 0.06));
    }
    this.activeInstrumentVoices = {};
    this.activeGongVoices = [];
    this.callbacks.onActiveEvent?.(null);
  }

  public getPausedState(): { isPaused: boolean; offsetSec: number } {
    return { isPaused: this.isPaused, offsetSec: this.pauseOffsetSec };
  }

  private startMeterLoop(): void {
    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.analyser || !this.analyserBuffer) return;
      this.analyser.getFloatTimeDomainData(this.analyserBuffer);
      let maxAbs = 0;
      for (let i = 0; i < this.analyserBuffer.length; i += 1) {
        const a = Math.abs(this.analyserBuffer[i]);
        if (a > maxAbs) maxAbs = a;
      }
      const peakDb = maxAbs > 1e-5 ? 20 * Math.log10(maxAbs) : -60;
      const isClipping = peakDb > -0.9;
      const elapsed = Math.max(0, this.ctx.currentTime - this.startAudioTime);
      this.callbacks.onProgress?.(elapsed, this.plan.totalDurationSec, peakDb, isClipping);
      this.meterRafId = window.requestAnimationFrame(tick);
    };
    this.meterRafId = window.requestAnimationFrame(tick);
  }

  private scheduleLoop(): void {
    if (!this.isPlaying || !this.ctx) return;

    const lookaheadSec = 0.1; // A2: jendela 100 ms
    const now = this.ctx.currentTime;

    while (this.nextEventIdx < this.plan.events.length) {
      const ev = this.plan.events[this.nextEventIdx];
      const targetTime = this.startAudioTime + ev.timeOffsetSec;

      if (targetTime > now + lookaheadSec) {
        break;
      }

      this.triggerEvent(ev, Math.max(now, targetTime));
      this.nextEventIdx += 1;
    }

    const endTime = this.startAudioTime + this.plan.totalDurationSec;
    if (this.nextEventIdx >= this.plan.events.length && now >= endTime) {
      if (this.loop) {
        this.nextEventIdx = 0;
        this.startAudioTime = now + 0.06;
      } else {
        this.stop();
        this.callbacks.onEnded?.();
      }
    }
  }

  public previewSingleNote(
    freq: number,
    kolotomik: ModifierCode[] = [],
    instrument: InstrumentType = 'balungan'
  ): void {
    const ctx = this.ensureContext();
    const when = ctx.currentTime + 0.01;
    this.dampInstrumentVoices(instrument, when, 0.04);
    this.playInstrumentTone(ctx, when, freq, 0.55, instrument);
    for (const k of kolotomik) {
      this.playKolotomik(ctx, when, k, freq);
    }
  }

  /**
   * A3: Peredam per instrumen (30–50 ms fade saat nada berikutnya dimulai pada balungan/bonangan/gendhèran).
   */
  private dampInstrumentVoices(
    instrument: InstrumentType,
    whenSec: number,
    fadeSec = 0.04
  ): void {
    const dampedTypes: InstrumentType[] = ['balungan', 'bonangan', 'gendheran', 'gambangan', 'sitheran'];
    if (!dampedTypes.includes(instrument)) return;
    const prev = this.activeInstrumentVoices[instrument] ?? [];
    for (const v of prev) {
      v.stopAt(whenSec, fadeSec);
    }
    this.activeInstrumentVoices[instrument] = [];
  }

  private triggerEvent(ev: ScheduledEvent, when: number): void {
    if (!this.ctx) return;

    const delayMs = Math.max(0, (when - this.ctx.currentTime) * 1000);
    const tid = window.setTimeout(() => {
      if (this.isPlaying && !ev.isCountIn) {
        this.callbacks.onActiveEvent?.(ev.address);
      }
    }, delayMs);
    this.scheduledTimeouts.push(tid);

    if (ev.isMetronomeClick) {
      this.playMetronomeClick(this.ctx, when, Boolean(ev.isCountIn));
      return;
    }

    // A3: Gong berhenti dengan fade 200 ms saat penanda suwuk
    if (ev.suwukTrigger) {
      for (const gv of this.activeGongVoices) {
        gv.stopAt(when, 0.2);
      }
      this.activeGongVoices = [];
      return;
    }

    if (ev.kendhangKode) {
      this.playKendhang(this.ctx, when, ev.kendhangKode);
      return;
    }

    if (!ev.isRest && ev.derajat !== undefined && ev.oktaf !== undefined) {
      this.dampInstrumentVoices(ev.instrument, when, 0.04);
      const freq = getNoteFrequency(
        ev.derajat,
        ev.oktaf,
        ev.laras,
        ev.pathet,
        ev.nadaDasar,
        this.tuning
      );
      const voice = this.playInstrumentTone(this.ctx, when, freq, ev.durationSec, ev.instrument);
      if (voice) {
        this.activeInstrumentVoices[ev.instrument] = [
          ...(this.activeInstrumentVoices[ev.instrument] ?? []),
          voice,
        ];
      }

      if (ev.kempyung) {
        const freq2 = getNoteFrequency(
          ev.kempyung.derajat,
          ev.kempyung.oktaf,
          ev.laras,
          ev.pathet,
          ev.nadaDasar,
          this.tuning
        );
        const v2 = this.playInstrumentTone(this.ctx, when, freq2, ev.durationSec, ev.instrument, 0.72);
        if (v2) {
          this.activeInstrumentVoices[ev.instrument] = [
            ...(this.activeInstrumentVoices[ev.instrument] ?? []),
            v2,
          ];
        }
      }

      for (const k of ev.kolotomik) {
        this.playKolotomik(this.ctx, when, k, freq);
      }
    }
  }

  private playMetronomeClick(ctx: AudioContext, when: number, accent: boolean): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1200 : 880, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(accent ? 0.28 : 0.16, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0005, when + 0.06);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.08);
  }

  private playInstrumentTone(
    ctx: AudioContext,
    when: number,
    freq: number,
    durationSec: number,
    instrument: InstrumentType,
    gainScale = 1
  ): ActiveVoiceRef | null {
    const bus = this.getOrCreateTrackBus(instrument);
    if (!bus) return null;

    const envGain = ctx.createGain();
    const customSample = this.customSamples[instrument];

    if (customSample) {
      const src = ctx.createBufferSource();
      src.buffer = customSample.buffer;
      const ratio = freq / customSample.baseFreq;
      // A6: Clamp extreme pitch shifting (peringatan >100 cents ditangani di UI perangkat)
      src.playbackRate.setValueAtTime(Math.max(0.25, Math.min(4, ratio)), when);

      const decay = Math.max(0.35, durationSec * 1.4);
      envGain.gain.setValueAtTime(0.0001, when);
      envGain.gain.linearRampToValueAtTime(0.55 * gainScale, when + 0.008);
      envGain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

      src.connect(envGain);
      envGain.connect(bus);
      src.start(when);
      src.stop(when + decay + 0.05);

      return {
        stopAt: (stopTime: number, fadeSec: number) => {
          try {
            envGain.gain.cancelScheduledValues(stopTime);
            envGain.gain.setValueAtTime(Math.max(0.001, envGain.gain.value), stopTime);
            envGain.gain.linearRampToValueAtTime(0.0001, stopTime + fadeSec);
            src.stop(stopTime + fadeSec + 0.02);
          } catch {
            // Voice already ended
          }
        },
      };
    }

    // Sintesis placeholder terkalibrasi (GM/gamelan bronze & wood approximation)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const overtoneGain = ctx.createGain();

    const isWood = instrument === 'gambangan';
    const isString = instrument === 'rebaban' || instrument === 'vokal';
    const isPlucked = instrument === 'sitheran';

    osc1.type = isString ? 'triangle' : isPlucked ? 'sawtooth' : 'sine';
    osc2.type = isWood ? 'sine' : 'triangle';

    osc1.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(isWood ? freq * 3.0 : isString ? freq * 2.0 : freq * 2.756, when);

    overtoneGain.gain.setValueAtTime(isWood ? 0.14 : isString ? 0.18 : 0.22, when);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, when + Math.min(durationSec, 0.5));

    const peak = (instrument === 'balungan' ? 0.36 : 0.26) * gainScale;
    const decay = isString
      ? Math.max(0.22, durationSec * 0.95)
      : Math.max(0.42, durationSec * 1.35);

    envGain.gain.setValueAtTime(0.0001, when);
    envGain.gain.linearRampToValueAtTime(peak, when + (isString ? 0.035 : 0.006));
    envGain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

    osc1.connect(envGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(envGain);
    envGain.connect(bus);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + decay + 0.05);
    osc2.stop(when + decay + 0.05);

    return {
      stopAt: (stopTime: number, fadeSec: number) => {
        try {
          envGain.gain.cancelScheduledValues(stopTime);
          envGain.gain.setValueAtTime(Math.max(0.001, envGain.gain.value), stopTime);
          envGain.gain.linearRampToValueAtTime(0.0001, stopTime + fadeSec);
          osc1.stop(stopTime + fadeSec + 0.02);
          osc2.stop(stopTime + fadeSec + 0.02);
        } catch {
          // Already stopped
        }
      },
    };
  }

  private playKolotomik(
    ctx: AudioContext,
    when: number,
    mod: ModifierCode,
    noteFreq: number
  ): void {
    const bus = this.getOrCreateTrackBus('balungan');
    if (!bus) return;

    if (mod === 'G' || mod === 'S0' || mod === 'S9' || mod === 'SG') {
      const isHageng = mod === 'G';
      const baseFreq = isHageng ? 64 : 96;
      const decay = isHageng ? 3.2 : 1.9;

      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, when);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(isHageng ? 2.4 : 3.1, when);
      lfoGain.gain.setValueAtTime(3.2, when);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(isHageng ? 0.5 : 0.38, when + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      lfo.start(when);
      osc.stop(when + decay + 0.05);
      lfo.stop(when + decay + 0.05);

      this.activeGongVoices.push({
        stopAt: (stopTime: number, fadeSec: number) => {
          try {
            gain.gain.cancelScheduledValues(stopTime);
            gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), stopTime);
            gain.gain.linearRampToValueAtTime(0.0001, stopTime + fadeSec);
            osc.stop(stopTime + fadeSec + 0.03);
            lfo.stop(stopTime + fadeSec + 0.03);
          } catch {
            // Already ended
          }
        },
      });
      return;
    }

    if (mod === 'N' || mod === 'SJ' || mod === 'P') {
      const freq = mod === 'P' ? Math.max(130, noteFreq * 0.5) : Math.min(520, noteFreq * 1.0);
      const decay = mod === 'P' ? 1.3 : 1.5;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(0.3, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + decay);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + decay + 0.05);
      return;
    }

    if (mod === '=' || mod === '-') {
      const freq = mod === '=' ? 680 : 880;
      const decay = 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(0.18, when + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + decay);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + decay + 0.03);
    }
  }

  private playKendhang(ctx: AudioContext, when: number, kode: KendhangCode): void {
    const bus = this.getOrCreateTrackBus('kendhangan');
    if (!bus) return;
    const isLow =
      kode === 'dhah_ageng' ||
      kode === 'dhang_kalih' ||
      kode === 'dhen' ||
      kode === 'dlong' ||
      kode === 'thung' ||
      kode === 'tlong';
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = isLow ? 145 : 340;
    const endFreq = isLow ? 65 : 190;
    const decay = isLow ? 0.28 : 0.1;

    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(endFreq, when + decay);

    gain.gain.setValueAtTime(0.001, when);
    gain.gain.linearRampToValueAtTime(isLow ? 0.42 : 0.26, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(when);
    osc.stop(when + decay + 0.03);
  }
}

export const sharedAudioEngine = new GamelanAudioEngine();
