import { EditorAction } from '../editor/reducer';

// OPSIONAL (F20.1): Makro aman — merekam dan memutar ulang urutan EditorAction murni
// tanpa akses jaringan atau penyimpanan di luar partitur.

export interface SavedMacro {
  id: string;
  nama: string;
  steps: EditorAction[];
  dibuatPada: string;
}

const ALLOWED_MACRO_ACTIONS = new Set<EditorAction['type']>([
  'INSERT_NOTE',
  'INSERT_SELA',
  'INSERT_PERPANJANGAN',
  'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING',
  'SHIFT_ACTIVE_OCTAVE',
  'RE_PITCH_ACTIVE',
  'TOGGLE_ACTIVE_UNDERLINE',
  'NAVIGATE',
  'ADVANCE_CELL',
  'DUPLICATE_GATRA',
  'INSERT_GATRA_AFTER',
]);

export function filterSafeMacroStep(action: EditorAction): EditorAction | null {
  if (!ALLOWED_MACRO_ACTIONS.has(action.type)) return null;
  return action;
}

export function replayMacroOnSelection(
  macro: SavedMacro,
  dispatch: (action: EditorAction) => void
): number {
  let count = 0;
  for (const step of macro.steps) {
    if (ALLOWED_MACRO_ACTIONS.has(step.type)) {
      dispatch(step);
      count += 1;
    }
  }
  return count;
}
