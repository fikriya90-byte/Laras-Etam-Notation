import { Score, TuningMap } from '../model/types';
import { getNoteFrequency } from '../notasi/tuning';
import { buildPlaybackPlan } from '../playback/scheduler';

/**
 * OPSIONAL (Bagian 3.2 & 12.4): Ekspor MIDI (.mid) Standard MIDI File Format 0
 * yang dihasilkan langsung dari jadwal playback partitur.
 */
function freqToMidiPitch(freq: number): { note: number; bend: number } {
  const exactMidi = 69 + 12 * Math.log2(freq / 440);
  const note = Math.max(0, Math.min(127, Math.round(exactMidi)));
  const semitoneDiff = exactMidi - note;
  const bend = Math.max(0, Math.min(16383, Math.round(8192 + (semitoneDiff / 2) * 8192)));
  return { note, bend };
}

function writeVarLen(value: number): number[] {
  let buffer = value & 0x7f;
  const out: number[] = [];
  let v = value;
  while ((v >>= 7) > 0) {
    buffer <<= 8;
    buffer |= (v & 0x7f) | 0x80;
  }
  while (true) {
    out.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return out;
}

export function buildMidiBytes(score: Score, tuning?: TuningMap): Uint8Array {
  const plan = buildPlaybackPlan(score);
  const ticksPerBeat = 480;
  const bpm = Math.max(30, Math.min(200, score.tempo || 60));
  const secPerBeat = 60 / bpm;

  interface MidiMsg {
    tick: number;
    bytes: number[];
  }

  const msgs: MidiMsg[] = [];

  // Set tempo meta event (FF 51 03 tt tt tt)
  const usPerBeat = Math.round(60000000 / bpm);
  msgs.push({
    tick: 0,
    bytes: [0xff, 0x51, 0x03, (usPerBeat >> 16) & 0xff, (usPerBeat >> 8) & 0xff, usPerBeat & 0xff],
  });

  // Program change: Tubular Bells / Vibraphone-like metallic tone (Program 11)
  msgs.push({ tick: 0, bytes: [0xc0, 11] });

  for (const ev of plan.events) {
    if (ev.isRest || ev.derajat === undefined || ev.oktaf === undefined) continue;
    const freq = getNoteFrequency(
      ev.derajat,
      ev.oktaf,
      ev.laras,
      ev.pathet,
      ev.nadaDasar,
      tuning
    );
    const { note } = freqToMidiPitch(freq);
    const startTick = Math.round((ev.timeOffsetSec / secPerBeat) * ticksPerBeat);
    const endTick = Math.max(
      startTick + 60,
      Math.round(((ev.timeOffsetSec + ev.durationSec) / secPerBeat) * ticksPerBeat)
    );

    msgs.push({ tick: startTick, bytes: [0x90, note, 92] });
    msgs.push({ tick: endTick, bytes: [0x80, note, 0] });
  }

  msgs.sort((a, b) => a.tick - b.tick);

  const trackData: number[] = [];
  let prevTick = 0;
  for (const m of msgs) {
    const delta = Math.max(0, m.tick - prevTick);
    prevTick = m.tick;
    trackData.push(...writeVarLen(delta), ...m.bytes);
  }
  // End of track
  trackData.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = trackData.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // len 6
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    (ticksPerBeat >> 8) & 0xff,
    ticksPerBeat & 0xff,
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff,
  ];

  return new Uint8Array([...header, ...trackData]);
}

export function downloadScoreMidi(score: Score, tuning?: TuningMap): void {
  const bytes = buildMidiBytes(score, tuning);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.download = `${slug || 'partitur'}.mid`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
