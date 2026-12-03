import { Degree, Gatra, Laras, NoteToken, Octave } from '../model/types';
import { createEmptyGatra, genId } from '../model/migration';
import { isDegreeAllowedInLaras } from '../model/validation';

// OPSIONAL (F16.2 & F01.8): Pemetaan MIDI note number -> derajat laras & parser MIDI SMF sederhana.
// ASUMSI: C4 (MIDI 60) = nada dasar 1 tengah.

function midiNoteToDegreeOctave(
  midiNote: number,
  laras: Laras
): { derajat: Degree; oktaf: Octave; invalidSlendro: boolean } {
  const relSemitones = midiNote - 60;
  const oktafRaw = Math.floor(relSemitones / 12);
  const oktaf = Math.max(-1, Math.min(1, oktafRaw)) as Octave;
  const pc = ((relSemitones % 12) + 12) % 12;

  const slendroMap: Array<{ pc: number; deg: 1 | 2 | 3 | 5 | 6 }> = [
    { pc: 0, deg: 1 },
    { pc: 2, deg: 2 },
    { pc: 5, deg: 3 },
    { pc: 7, deg: 5 },
    { pc: 10, deg: 6 },
  ];

  const pelogMap: Array<{ pc: number; deg: Degree }> = [
    { pc: 0, deg: 1 },
    { pc: 2, deg: 2 },
    { pc: 4, deg: 3 },
    { pc: 5, deg: 4 },
    { pc: 7, deg: 5 },
    { pc: 9, deg: 6 },
    { pc: 11, deg: 7 },
  ];

  const table = laras === 'slendro' ? slendroMap : pelogMap;
  let best = table[0];
  let bestDist = 99;
  for (const row of table) {
    const d = Math.min(Math.abs(row.pc - pc), 12 - Math.abs(row.pc - pc));
    if (d < bestDist) {
      bestDist = d;
      best = row;
    }
  }

  return {
    derajat: best.deg,
    oktaf,
    invalidSlendro: !isDegreeAllowedInLaras(best.deg, laras),
  };
}

/**
 * OPSIONAL (F01.8): Hubungkan input MIDI langsung melalui Web MIDI API.
 */
export async function connectWebMidiInput(
  laras: Laras,
  onNote: (derajat: Degree, oktaf: Octave) => void
): Promise<{ disconnect: () => void; deviceCount: number }> {
  const nav = navigator as unknown as {
    requestMIDIAccess?: () => Promise<{
      inputs: Map<
        string,
        {
          onmidimessage: ((e: { data: Uint8Array | null }) => void) | null;
        }
      >;
    }>;
  };
  if (!nav.requestMIDIAccess) {
    throw new Error('Peramban ini tidak mendukung Web MIDI API.');
  }

  const access = await nav.requestMIDIAccess();
  const inputs = Array.from(access.inputs.values());
  const handler = (ev: { data: Uint8Array | null }) => {
    if (!ev.data || ev.data.length < 3) return;
    const [status, note, velocity] = ev.data;
    const isNoteOn = (status & 0xf0) === 0x90 && velocity > 0;
    if (!isNoteOn) return;
    const mapped = midiNoteToDegreeOctave(note, laras);
    onNote(mapped.derajat, mapped.oktaf);
  };

  inputs.forEach((inp) => {
    inp.onmidimessage = handler;
  });

  return {
    deviceCount: inputs.length,
    disconnect: () => {
      inputs.forEach((inp) => {
        inp.onmidimessage = null;
      });
    },
  };
}

/**
 * OPSIONAL (F16.2): Impor file Standard MIDI (.mid), quantize ke ketukan gatra.
 */
export function parseMidiBufferToGatras(
  buffer: ArrayBuffer,
  laras: Laras
): { gatra: Gatra[]; noteCount: number } {
  const bytes = new Uint8Array(buffer);
  if (
    bytes.length < 14 ||
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== 'MThd'
  ) {
    throw new Error('Berkas bukan file MIDI (.mid) yang valid.');
  }

  const ticksPerQuarter = (bytes[12] << 8) | bytes[13] || 480;
  const notes: Array<{ tick: number; midi: number }> = [];

  let offset = 14;
  while (offset + 8 < bytes.length) {
    const chunkId = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3]
    );
    const chunkLen =
      (bytes[offset + 4] << 24) |
      (bytes[offset + 5] << 16) |
      (bytes[offset + 6] << 8) |
      bytes[offset + 7];
    offset += 8;

    if (chunkId === 'MTrk') {
      const end = Math.min(bytes.length, offset + chunkLen);
      let p = offset;
      let absTick = 0;
      let runningStatus = 0;

      while (p < end) {
        // Variable length delta
        let delta = 0;
        while (p < end) {
          const b = bytes[p++];
          delta = (delta << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) break;
        }
        absTick += delta;
        if (p >= end) break;

        let status = bytes[p];
        if (status < 0x80) {
          status = runningStatus;
        } else {
          p += 1;
          if (status < 0xf0) runningStatus = status;
        }

        if (status === 0xff) {
          if (p + 1 >= end) break;
          p += 1; // meta type
          let mlen = 0;
          while (p < end) {
            const b = bytes[p++];
            mlen = (mlen << 7) | (b & 0x7f);
            if ((b & 0x80) === 0) break;
          }
          p += mlen;
        } else if (status === 0xf0 || status === 0xf7) {
          let slen = 0;
          while (p < end) {
            const b = bytes[p++];
            slen = (slen << 7) | (b & 0x7f);
            if ((b & 0x80) === 0) break;
          }
          p += slen;
        } else {
          const type = status & 0xf0;
          const d1 = bytes[p++] ?? 0;
          const d2 = type === 0xc0 || type === 0xd0 ? 0 : bytes[p++] ?? 0;
          if (type === 0x90 && d2 > 0) {
            notes.push({ tick: absTick, midi: d1 });
          }
        }
      }
    }

    offset += Math.max(0, chunkLen);
  }

  if (notes.length === 0) {
    return { gatra: [createEmptyGatra()], noteCount: 0 };
  }

  // Quantize ke slot ketukan seperempat
  const maxBeat = Math.max(
    4,
    Math.ceil(Math.max(...notes.map((n) => n.tick)) / ticksPerQuarter) + 1
  );
  const gatraCount = Math.max(1, Math.ceil(maxBeat / 4));
  const gatras: Gatra[] = Array.from({ length: gatraCount }, () => createEmptyGatra());

  for (const n of notes) {
    const beatIdx = Math.round(n.tick / ticksPerQuarter);
    const gIdx = Math.floor(beatIdx / 4);
    const sIdx = beatIdx % 4;
    if (gatras[gIdx] && gatras[gIdx].sel[sIdx]) {
      const mapped = midiNoteToDegreeOctave(n.midi, laras);
      const tok: NoteToken = {
        tipe: 'nada',
        derajat: mapped.derajat,
        oktaf: mapped.oktaf,
        mod: [],
        plesedan: null,
        ...(mapped.invalidSlendro ? { invalidSlendro: true } : {}),
      };
      gatras[gIdx].sel[sIdx] = {
        id: genId('sel'),
        token: [tok],
      };
    }
  }

  return { gatra: gatras, noteCount: notes.length };
}
