import {
  Degree,
  InstrumentType,
  KendhangCode,
  Laras,
  ModifierCode,
  Octave,
  PenandaCode,
} from '../model/types';
import { isDegreeAllowedInLaras } from '../model/validation';

export interface KeyboardContext {
  modeInput: 'angka' | 'kepatihan';
  laras: Laras;
  instrumentType: InstrumentType;
  pendingSequence: '8' | '9' | null;
  pendingModifiers: ModifierCode[];
  pendingPlesedan: Degree | null;
  waitingKempyungSecondNote: boolean;
}

export interface KeyEventLike {
  code: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

export type KeyAction =
  | { type: 'noop' }
  | { type: 'error'; message: string }
  | { type: 'start_sequence'; key: '8' | '9' }
  | { type: 'cancel_sequence' }
  | { type: 'push_modifier'; mod: ModifierCode }
  | { type: 'set_plesedan'; degree: Degree }
  | { type: 'start_kempyung' }
  | { type: 'insert_note'; derajat: Degree; oktaf: Octave; oktafAlt7?: boolean }
  | { type: 'insert_sela' }
  | { type: 'insert_perpanjangan' }
  | { type: 'insert_penanda'; kode: PenandaCode }
  | { type: 'insert_kendhang'; kode: KendhangCode }
  | { type: 'shift_active_octave'; delta: 1 | -1 }
  | { type: 'repitch'; delta: 1 | -1 }
  | { type: 'toggle_active_underline'; level: 1 | 2 }
  | { type: 'navigate'; direction: 'left' | 'right' | 'up' | 'down'; extendSelection: boolean }
  | { type: 'advance_cell' }
  | { type: 'new_line_gatra' }
  | { type: 'insert_gatra_after' }
  | { type: 'backspace' }
  | { type: 'delete_selection' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'copy' }
  | { type: 'cut' }
  | { type: 'paste' }
  | { type: 'select_all' }
  | { type: 'print' }
  | { type: 'save' }
  | { type: 'open_help' };

const DIGIT_CODE_MAP: Record<string, Degree> = {
  Digit1: 1,
  Digit2: 2,
  Digit3: 3,
  Digit4: 4,
  Digit5: 5,
  Digit6: 6,
  Digit7: 7,
};

const LOW_OCTAVE_KEY_MAP: Record<string, Degree> = {
  KeyQ: 1,
  KeyW: 2,
  KeyE: 3,
  KeyR: 4,
  KeyT: 5,
  KeyY: 6,
  KeyU: 7,
};

const PENANDA_KEY_MAP: Record<string, PenandaCode> = {
  KeyF: 'suwuk',
  KeyS: 'wiwitan',
  KeyA: 'andhegan',
  KeyO: 'kembali',
  KeyD: 'diperlambat',
  KeyH: 'dipercepat',
  KeyI: 'pemisah',
  BracketLeft: 'ulang_buka',
  BracketRight: 'ulang_tutup',
};

const KENDHANG_SHIFT_MAP: Record<string, KendhangCode> = {
  KeyB: 'dhen',
  KeyC: 'dhah_ageng',
  KeyX: 'dhang_kalih',
  KeyN: 'dlong',
  KeyK: 'ket',
  KeyM: 'kret',
  KeyL: 'lung',
  KeyI: 'tak',
  KeyO: 'tong',
  KeyZ: 'tok',
  BracketRight: 'teg',
  KeyP: 'thung',
  KeyJ: 'tlung',
  KeyA: 'trang',
  Semicolon: 'tlong',
  KeyS: 'sut',
  Digit8: 'hut',
  KeyH: 'hen',
  BracketLeft: 'ndak',
  Minus: 'ndong',
  KeyD: 'ndang',
  KeyV: 'ndlok',
  Quote: 'plak',
};

const KENDHANG_PLAIN_MAP: Record<string, KendhangCode> = {
  Quote: 'dlang',
  KeyV: 'dhet',
  Semicolon: 'lang',
  KeyB: 'tlok',
  KeyM: 'ndout',
};

/**
 * Pemetaan tombol berbasis event.code (posisi fisik tombol) sesuai Petunjuk Teknis Kridhamardawa & v3 F01.3.
 */
export function mapKeyEventToAction(
  ev: KeyEventLike,
  ctx: KeyboardContext
): KeyAction {
  const { code, shiftKey, ctrlKey, metaKey, altKey } = ev;
  const modCtrl = ctrlKey || metaKey;

  if (modCtrl) {
    if (code === 'KeyZ' && shiftKey) return { type: 'redo' };
    if (code === 'KeyZ') return { type: 'undo' };
    if (code === 'KeyY') return { type: 'redo' };
    if (code === 'KeyC') return { type: 'copy' };
    if (code === 'KeyX') return { type: 'cut' };
    if (code === 'KeyV') return { type: 'paste' };
    if (code === 'KeyA') return { type: 'select_all' };
    if (code === 'Enter') return { type: 'insert_gatra_after' };
    if (code === 'KeyP') return { type: 'print' };
    if (code === 'KeyS') return { type: 'save' };
    return { type: 'noop' };
  }

  if (code === 'Slash' && shiftKey && ctx.modeInput === 'angka') {
    return { type: 'open_help' };
  }
  if (code === 'F1') {
    return { type: 'open_help' };
  }

  if (code === 'ArrowLeft') return { type: 'navigate', direction: 'left', extendSelection: shiftKey };
  if (code === 'ArrowRight') return { type: 'navigate', direction: 'right', extendSelection: shiftKey };
  // F01.3: Panah atas/bawah tanpa modifier mengubah derajat nada dalam laras; Alt/Shift untuk navigasi baris
  if (code === 'ArrowUp') {
    if (!shiftKey && !altKey) return { type: 'repitch', delta: 1 };
    return { type: 'navigate', direction: 'up', extendSelection: shiftKey };
  }
  if (code === 'ArrowDown') {
    if (!shiftKey && !altKey) return { type: 'repitch', delta: -1 };
    return { type: 'navigate', direction: 'down', extendSelection: shiftKey };
  }
  if (code === 'Space') return { type: 'advance_cell' };
  if (code === 'Tab') return { type: 'insert_gatra_after' };
  if (code === 'Enter') return { type: 'new_line_gatra' };
  if (code === 'Backspace') return { type: 'backspace' };
  if (code === 'Delete') return { type: 'delete_selection' };
  if (code === 'Escape') return { type: 'cancel_sequence' };

  if (ctx.pendingSequence && ctx.modeInput === 'kepatihan') {
    if (code === 'Digit7' && !shiftKey) {
      if (!isDegreeAllowedInLaras(7, ctx.laras)) {
        return {
          type: 'error',
          message: 'Nada 7 tidak ada di laras sléndro.',
        };
      }
      return {
        type: 'insert_note',
        derajat: 7,
        oktaf: ctx.pendingSequence === '8' ? -1 : 1,
        oktafAlt7: true,
      };
    }
    return { type: 'cancel_sequence' };
  }

  if (ctx.modeInput === 'angka') {
    if (!shiftKey && !altKey && DIGIT_CODE_MAP[code]) {
      const deg = DIGIT_CODE_MAP[code];
      if (!isDegreeAllowedInLaras(deg, ctx.laras)) {
        return {
          type: 'error',
          message: `Nada ${deg} tidak ada di laras sléndro.`,
        };
      }
      return { type: 'insert_note', derajat: deg, oktaf: 0 };
    }
    if (shiftKey && !altKey && DIGIT_CODE_MAP[code]) {
      const deg = DIGIT_CODE_MAP[code];
      if (!isDegreeAllowedInLaras(deg, ctx.laras)) {
        return {
          type: 'error',
          message: `Nada ${deg} tidak ada di laras sléndro.`,
        };
      }
      return { type: 'insert_note', derajat: deg, oktaf: 1 };
    }
    if (!shiftKey && code === 'Digit0') {
      return { type: 'insert_sela' };
    }
    if (!shiftKey && code === 'Minus') {
      return { type: 'insert_perpanjangan' };
    }
    if (!shiftKey && code === 'Quote') {
      return { type: 'shift_active_octave', delta: 1 };
    }
    if (!shiftKey && code === 'Comma') {
      return { type: 'shift_active_octave', delta: -1 };
    }
    if (shiftKey && code === 'Minus') {
      return { type: 'toggle_active_underline', level: altKey ? 2 : 1 };
    }
    if (shiftKey && code === 'Slash') {
      return { type: 'open_help' };
    }
    return { type: 'noop' };
  }

  if (ctx.instrumentType === 'kendhangan') {
    if (shiftKey && KENDHANG_SHIFT_MAP[code]) {
      return { type: 'insert_kendhang', kode: KENDHANG_SHIFT_MAP[code] };
    }
    if (!shiftKey && KENDHANG_PLAIN_MAP[code]) {
      return { type: 'insert_kendhang', kode: KENDHANG_PLAIN_MAP[code] };
    }
  }

  if (!shiftKey && code === 'Digit8') {
    return { type: 'start_sequence', key: '8' };
  }
  if (!shiftKey && code === 'Digit9') {
    return { type: 'start_sequence', key: '9' };
  }

  if (DIGIT_CODE_MAP[code]) {
    const deg = DIGIT_CODE_MAP[code];
    if (!isDegreeAllowedInLaras(deg, ctx.laras)) {
      return {
        type: 'error',
        message: `Nada ${deg} tidak ada di laras sléndro.`,
      };
    }
    return {
      type: 'insert_note',
      derajat: deg,
      oktaf: shiftKey ? 1 : 0,
    };
  }

  if (LOW_OCTAVE_KEY_MAP[code]) {
    const deg = LOW_OCTAVE_KEY_MAP[code];
    if (shiftKey) {
      if (!ctx.pendingModifiers.includes('N') && !ctx.pendingModifiers.includes('P')) {
        return {
          type: 'error',
          message: 'Plèsèdan hanya berlaku setelah kĕnòng (N) atau kĕmpùl (P).',
        };
      }
      if (!isDegreeAllowedInLaras(deg, ctx.laras)) {
        return {
          type: 'error',
          message: `Nada ${deg} tidak ada di laras sléndro.`,
        };
      }
      return { type: 'set_plesedan', degree: deg };
    }
    if (!isDegreeAllowedInLaras(deg, ctx.laras)) {
      return {
        type: 'error',
        message: `Nada ${deg} tidak ada di laras sléndro.`,
      };
    }
    return { type: 'insert_note', derajat: deg, oktaf: -1 };
  }

  if (!shiftKey && code === 'Period') {
    return { type: 'insert_sela' };
  }

  if (!shiftKey && code === 'KeyN') return { type: 'push_modifier', mod: 'N' };
  if (!shiftKey && code === 'KeyP') return { type: 'push_modifier', mod: 'P' };
  if (!shiftKey && code === 'Equal') return { type: 'push_modifier', mod: '=' };
  if (!shiftKey && code === 'Minus') return { type: 'push_modifier', mod: '-' };
  if (!shiftKey && code === 'KeyG') return { type: 'push_modifier', mod: 'G' };
  if (shiftKey && code === 'Digit0') return { type: 'push_modifier', mod: 'S0' };
  if (shiftKey && code === 'Digit9') return { type: 'push_modifier', mod: 'S9' };
  if (shiftKey && code === 'KeyG') return { type: 'push_modifier', mod: 'SG' };
  if (shiftKey && code === 'Equal') return { type: 'push_modifier', mod: 'SJ' };

  if (!shiftKey && code === 'KeyJ') return { type: 'push_modifier', mod: 'J' };
  if (!shiftKey && code === 'KeyK') return { type: 'push_modifier', mod: 'K' };
  if (!shiftKey && code === 'KeyL') return { type: 'push_modifier', mod: 'L' };
  if (!shiftKey && code === 'KeyZ') return { type: 'push_modifier', mod: 'Z' };
  if (!shiftKey && code === 'KeyX') return { type: 'push_modifier', mod: 'X' };
  if (!shiftKey && code === 'KeyC') return { type: 'push_modifier', mod: 'C' };
  if (!shiftKey && code === 'Backquote') return { type: 'push_modifier', mod: 'GR' };
  if (!shiftKey && code === 'Comma') return { type: 'push_modifier', mod: 'JV' };

  if (!shiftKey && code === 'Slash') return { type: 'start_kempyung' };
  if (shiftKey && code === 'Slash') return { type: 'push_modifier', mod: 'KM' };
  if (shiftKey && code === 'Backslash') return { type: 'push_modifier', mod: 'KR' };

  if (!shiftKey && PENANDA_KEY_MAP[code]) {
    return { type: 'insert_penanda', kode: PENANDA_KEY_MAP[code] };
  }
  if (shiftKey && code === 'Comma') return { type: 'insert_penanda', kode: 'menuju' };
  if (shiftKey && code === 'Period') return { type: 'insert_penanda', kode: 'menuju_alt' };
  if (shiftKey && code === 'Backquote') return { type: 'insert_penanda', kode: 'geter' };

  return { type: 'noop' };
}
