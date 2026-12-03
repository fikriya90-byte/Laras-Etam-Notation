import {
  Cell,
  CellAddress,
  Degree,
  Gatra,
  InstrumentType,
  KendhangCode,
  LayerNumber,
  ModifierCode,
  NoteToken,
  Octave,
  PenandaCode,
  Score,
  SelectionFilter,
  Token,
  UndoCommandEntry,
} from '../model/types';
import { createEmptyCell, createEmptyGatra, genId } from '../model/migration';
import {
  autofillKolotomikByBentuk,
  getCellDurationBeats,
  isDegreeAllowedInLaras,
  KOLOTOMIK_MODS,
  relocateKolotomikFromSela,
} from '../model/validation';
import {
  convertInstrumentTrackType,
  repitchNoteInLaras,
  replaceModifierInScore,
} from '../notasi/conversion';

export const MAX_UNDO_HISTORY = 200;

export const DEFAULT_SELECTION_FILTER: SelectionFilter = {
  nada: true,
  kolotomik: true,
  harga: true,
  vokal: true,
  rebab: true,
  kendhang: true,
  penanda: true,
  lirik: true,
};

export interface EditorState {
  score: Score;
  past: UndoCommandEntry[];
  future: UndoCommandEntry[];
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  selectionAnchor: CellAddress | null;
  explicitSelection: CellAddress[] | null;
  selectionFilter: SelectionFilter;
  clipboard: Cell[] | null;
  pendingSequence: '8' | '9' | null;
  pendingModifiers: ModifierCode[];
  pendingPlesedan: Degree | null;
  waitingKempyung: boolean;
  toast: { type: 'info' | 'warning' | 'error'; message: string } | null;
}

export type EditorAction =
  | { type: 'LOAD_SCORE'; score: Score }
  | { type: 'UPDATE_SCORE_DIRECT'; updater: (score: Score) => Score; recordHistory?: boolean; label?: string }
  | { type: 'SET_ACTIVE_CELL'; address: CellAddress; extendSelection?: boolean }
  | { type: 'SET_ACTIVE_LAYER'; layer: LayerNumber }
  | { type: 'SET_SELECTION_FILTER'; patch: Partial<SelectionFilter> }
  | { type: 'SELECT_SIMILAR'; mode: 'degree' | 'kolotomik' }
  | { type: 'START_SEQUENCE'; key: '8' | '9' }
  | { type: 'CANCEL_PENDING' }
  | { type: 'PUSH_MODIFIER'; mod: ModifierCode }
  | { type: 'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING'; mod: ModifierCode }
  | { type: 'SET_PLESEDAN'; degree: Degree }
  | { type: 'START_KEMPYUNG' }
  | { type: 'INSERT_NOTE'; derajat: Degree; oktaf: Octave; oktafAlt7?: boolean }
  | { type: 'INSERT_SELA' }
  | { type: 'INSERT_PERPANJANGAN' }
  | { type: 'INSERT_PENANDA'; kode: PenandaCode }
  | { type: 'INSERT_KENDHANG'; kode: KendhangCode }
  | { type: 'INSERT_TEKS'; isi: string; jenis: 'staf' | 'sistem' }
  | { type: 'SHIFT_ACTIVE_OCTAVE'; delta: 1 | -1 }
  | { type: 'RE_PITCH_ACTIVE'; delta: 1 | -1 }
  | { type: 'TOGGLE_ACTIVE_UNDERLINE'; level: 1 | 2 }
  | { type: 'UPDATE_SELECTED_NOTE_PROPS'; patch: Partial<Pick<NoteToken, 'derajat' | 'oktaf' | 'plesedan' | 'kolotomikPosisi' | 'offsetX' | 'offsetY' | 'catatan'>> }
  | { type: 'NUDGE_SELECTION'; dx: number; dy: number }
  | { type: 'SET_CELL_LIRIK'; address: CellAddress; lirik: string }
  | { type: 'SET_CELL_JARI_REBAB'; address: CellAddress; jari: string }
  | { type: 'SET_GATRA_NAMA_TABUHAN'; bagianIdx: number; instrumenIdx: number; gatraIdx: number; nama: string }
  | { type: 'TOGGLE_GATRA_BREAK'; bagianIdx: number; instrumenIdx: number; gatraIdx: number; kind: 'baris' | 'halaman' }
  | { type: 'NAVIGATE'; direction: 'left' | 'right' | 'up' | 'down'; extendSelection?: boolean }
  | { type: 'ADVANCE_CELL' }
  | { type: 'BACKSPACE' }
  | { type: 'DELETE_SELECTION' }
  | { type: 'DUPLICATE_GATRA' }
  | { type: 'INSERT_GATRA_AFTER' }
  | { type: 'INSERT_GATRA_BEFORE' }
  | { type: 'REMOVE_GATRA'; bagianIdx: number; instrumenIdx: number; gatraIdx: number }
  | { type: 'ADD_SECTION'; label: string }
  | { type: 'REMOVE_SECTION'; bagianIdx: number }
  | { type: 'MOVE_SECTION'; bagianIdx: number; delta: -1 | 1 }
  | { type: 'ADD_INSTRUMENT'; bagianIdx: number; jenis: InstrumentType }
  | { type: 'REMOVE_INSTRUMENT'; bagianIdx: number; instrumenIdx: number }
  | { type: 'REORDER_INSTRUMENT'; bagianIdx: number; instrumenIdx: number; delta: -1 | 1 }
  | { type: 'CHANGE_INSTRUMENT_TYPE'; bagianIdx: number; instrumenIdx: number; nextType: InstrumentType }
  | { type: 'AUTOFILL_KOLOTOMIK' }
  | { type: 'REPLACE_MODIFIER'; fromMod: ModifierCode; toMod: ModifierCode; onlyActiveSection?: boolean }
  | { type: 'INSERT_PARSED_CELLS'; cells: Cell[] }
  | { type: 'INSERT_MOTIF_GATRA'; gatra: Gatra }
  | { type: 'COPY_SELECTION' }
  | { type: 'CUT_SELECTION' }
  | { type: 'PASTE_AT_ACTIVE'; mode?: 'overwrite' | 'insert' }
  | { type: 'SELECT_ALL_TRACK' }
  | { type: 'SELECT_ALL_SCORE' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'JUMP_TO_HISTORY'; historyIndex: number }
  | { type: 'SWAP_LAYERS_1_2' }
  | {
      type: 'TRANSFORM_SELECTION';
      kind: 'retrograde' | 'invert' | 'doubleDuration' | 'halfDuration';
    }
  | { type: 'RESPACE_RESET' }
  | {
      type: 'SET_GATRA_KOMENTAR';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      komentar: string;
    }
  | { type: 'SET_TOAST'; toast: { type: 'info' | 'warning' | 'error'; message: string } | null };

export function createInitialEditorState(initialScore: Score): EditorState {
  return {
    score: initialScore,
    past: [],
    future: [],
    activeCell: {
      bagianIdx: 0,
      instrumenIdx: 0,
      gatraIdx: 0,
      selIdx: 0,
      barisTangan: 'kanan',
      lapisan: 1,
    },
    activeLayer: 1,
    selectionAnchor: null,
    explicitSelection: null,
    selectionFilter: DEFAULT_SELECTION_FILTER,
    clipboard: null,
    pendingSequence: null,
    pendingModifiers: [],
    pendingPlesedan: null,
    waitingKempyung: false,
    toast: null,
  };
}

function recordCommandHistory(
  state: EditorState,
  nextScore: Score,
  type: string,
  label: string,
  payload?: unknown,
  coalesceKey?: string
): EditorState {
  const stampedNext: Score = { ...nextScore, diperbarui: new Date().toISOString() };
  const lastEntry = state.past[state.past.length - 1];

  if (coalesceKey && lastEntry && lastEntry.coalesceKey === coalesceKey) {
    const updatedLast: UndoCommandEntry = {
      ...lastEntry,
      timestamp: new Date().toISOString(),
      payload,
      after: stampedNext,
    };
    return {
      ...state,
      score: stampedNext,
      past: [...state.past.slice(0, -1), updatedLast],
      future: [],
    };
  }

  const entry: UndoCommandEntry = {
    id: genId('cmd'),
    type,
    label,
    timestamp: new Date().toISOString(),
    payload,
    coalesceKey,
    inverse: state.score,
    after: stampedNext,
  };

  return {
    ...state,
    score: stampedNext,
    past: [...state.past, entry].slice(-MAX_UNDO_HISTORY),
    future: [],
  };
}

function cloneScore(score: Score): Score {
  return JSON.parse(JSON.stringify(score)) as Score;
}

function clampAddress(score: Score, addr: CellAddress): CellAddress {
  const bIdx = Math.max(0, Math.min(addr.bagianIdx, score.bagian.length - 1));
  const bag = score.bagian[bIdx];
  const iIdx = Math.max(0, Math.min(addr.instrumenIdx, bag.instrumen.length - 1));
  const ins = bag.instrumen[iIdx];
  const gIdx = Math.max(0, Math.min(addr.gatraIdx, ins.gatra.length - 1));
  const gtr = ins.gatra[gIdx];
  const sIdx = Math.max(0, Math.min(addr.selIdx, gtr.sel.length - 1));
  const isTwoHand = ['bonangan', 'gambangan', 'gendheran', 'sitheran'].includes(ins.jenis);
  return {
    bagianIdx: bIdx,
    instrumenIdx: iIdx,
    gatraIdx: gIdx,
    selIdx: sIdx,
    barisTangan: isTwoHand ? addr.barisTangan ?? 'kanan' : 'kanan',
    lapisan: addr.lapisan ?? 1,
  };
}

function getNextCellAddress(score: Score, addr: CellAddress, createGatraAtEnd = false): {
  score: Score;
  address: CellAddress;
} {
  const bag = score.bagian[addr.bagianIdx];
  const ins = bag?.instrumen[addr.instrumenIdx];
  if (!ins) return { score, address: addr };

  const gtr = ins.gatra[addr.gatraIdx];
  if (addr.selIdx + 1 < gtr.sel.length) {
    return { score, address: { ...addr, selIdx: addr.selIdx + 1 } };
  }
  if (addr.gatraIdx + 1 < ins.gatra.length) {
    return { score, address: { ...addr, gatraIdx: addr.gatraIdx + 1, selIdx: 0 } };
  }
  if (createGatraAtEnd) {
    const nextScore = cloneScore(score);
    nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra.push(createEmptyGatra());
    return {
      score: nextScore,
      address: { ...addr, gatraIdx: addr.gatraIdx + 1, selIdx: 0 },
    };
  }
  if (addr.bagianIdx + 1 < score.bagian.length) {
    return {
      score,
      address: clampAddress(score, {
        bagianIdx: addr.bagianIdx + 1,
        instrumenIdx: 0,
        gatraIdx: 0,
        selIdx: 0,
        barisTangan: 'kanan',
        lapisan: addr.lapisan ?? 1,
      }),
    };
  }
  return { score, address: addr };
}

function getPrevCellAddress(score: Score, addr: CellAddress): CellAddress {
  if (addr.selIdx > 0) {
    return { ...addr, selIdx: addr.selIdx - 1 };
  }
  if (addr.gatraIdx > 0) {
    const prevGatra = score.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx - 1];
    return { ...addr, gatraIdx: addr.gatraIdx - 1, selIdx: Math.max(0, prevGatra.sel.length - 1) };
  }
  if (addr.bagianIdx > 0) {
    const prevBag = score.bagian[addr.bagianIdx - 1];
    const prevIns = prevBag.instrumen[0];
    const lastGatraIdx = Math.max(0, prevIns.gatra.length - 1);
    const lastSelIdx = Math.max(0, prevIns.gatra[lastGatraIdx].sel.length - 1);
    return {
      bagianIdx: addr.bagianIdx - 1,
      instrumenIdx: 0,
      gatraIdx: lastGatraIdx,
      selIdx: lastSelIdx,
      barisTangan: 'kanan',
      lapisan: addr.lapisan ?? 1,
    };
  }
  return addr;
}

export function getCellLayerTokens(cell: Cell, addr: { barisTangan?: 'kanan' | 'kiri'; lapisan?: LayerNumber }): Token[] {
  if (addr.barisTangan === 'kiri') {
    return cell.tanganKiri ?? [];
  }
  const layer = addr.lapisan ?? 1;
  if (layer > 1 && cell.lapisan?.[layer]) {
    return cell.lapisan[layer] ?? [];
  }
  if (layer > 1) return [];
  return cell.token;
}

function setCellLayerTokens(
  cell: Cell,
  tokens: Token[],
  addr: { barisTangan?: 'kanan' | 'kiri'; lapisan?: LayerNumber }
): void {
  if (addr.barisTangan === 'kiri') {
    cell.tanganKiri = tokens;
    return;
  }
  const layer = addr.lapisan ?? 1;
  if (layer > 1) {
    cell.lapisan = cell.lapisan ?? {};
    cell.lapisan[layer] = tokens;
  } else {
    cell.token = tokens;
  }
}

function isDurationModifier(m: ModifierCode): boolean {
  return m === 'J' || m === 'K' || m === 'L' || m === 'U2';
}

export function getSelectedCellIndices(
  score: Score,
  anchor: CellAddress | null,
  active: CellAddress
): Array<{ gatraIdx: number; selIdx: number }> | null {
  if (!anchor) return null;
  if (anchor.bagianIdx !== active.bagianIdx || anchor.instrumenIdx !== active.instrumenIdx) {
    return null;
  }
  const ins = score.bagian[active.bagianIdx]?.instrumen[active.instrumenIdx];
  if (!ins) return null;

  const flat: Array<{ gatraIdx: number; selIdx: number }> = [];
  let startIdx = -1;
  let endIdx = -1;
  ins.gatra.forEach((g, gIdx) => {
    g.sel.forEach((_s, sIdx) => {
      const idx = flat.length;
      flat.push({ gatraIdx: gIdx, selIdx: sIdx });
      if (gIdx === anchor.gatraIdx && sIdx === anchor.selIdx) startIdx = idx;
      if (gIdx === active.gatraIdx && sIdx === active.selIdx) endIdx = idx;
    });
  });

  if (startIdx === -1 || endIdx === -1) return null;
  const lo = Math.min(startIdx, endIdx);
  const hi = Math.max(startIdx, endIdx);
  return flat.slice(lo, hi + 1);
}

export function getAllSelectedAddresses(state: EditorState): CellAddress[] {
  if (state.explicitSelection && state.explicitSelection.length > 0) {
    return state.explicitSelection;
  }
  const range = getSelectedCellIndices(state.score, state.selectionAnchor, state.activeCell);
  if (range && range.length > 0) {
    return range.map((r) => ({
      bagianIdx: state.activeCell.bagianIdx,
      instrumenIdx: state.activeCell.instrumenIdx,
      gatraIdx: r.gatraIdx,
      selIdx: r.selIdx,
      barisTangan: state.activeCell.barisTangan,
      lapisan: state.activeLayer,
    }));
  }
  return [{ ...state.activeCell, lapisan: state.activeLayer }];
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'LOAD_SCORE': {
      return {
        ...createInitialEditorState(action.score),
        toast: null,
      };
    }

    case 'SET_TOAST': {
      return { ...state, toast: action.toast };
    }

    case 'UPDATE_SCORE_DIRECT': {
      const next = action.updater(cloneScore(state.score));
      const clampedAddr = clampAddress(next, state.activeCell);
      if (action.recordHistory === false) {
        return { ...state, score: next, activeCell: clampedAddr };
      }
      return {
        ...recordCommandHistory(state, next, action.type, action.label ?? 'Ubah partitur'),
        activeCell: clampedAddr,
      };
    }

    case 'SET_ACTIVE_CELL': {
      const clamped = clampAddress(state.score, {
        ...action.address,
        lapisan: action.address.lapisan ?? state.activeLayer,
      });
      return {
        ...state,
        activeCell: clamped,
        selectionAnchor: action.extendSelection
          ? state.selectionAnchor ?? state.activeCell
          : null,
        explicitSelection: null,
        pendingSequence: null,
        waitingKempyung: false,
      };
    }

    case 'SET_ACTIVE_LAYER': {
      const nextScore = cloneScore(state.score);
      const ins =
        nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[state.activeCell.instrumenIdx];
      if (ins) {
        ins.lapisanAktif = action.layer;
      }
      return {
        ...state,
        score: nextScore,
        activeLayer: action.layer,
        activeCell: { ...state.activeCell, lapisan: action.layer },
        toast: { type: 'info', message: `Lapisan aktif: Lapisan ${action.layer}.` },
      };
    }

    case 'SET_SELECTION_FILTER': {
      return {
        ...state,
        selectionFilter: { ...state.selectionFilter, ...action.patch },
      };
    }

    case 'SELECT_SIMILAR': {
      const addr = state.activeCell;
      const bag = state.score.bagian[addr.bagianIdx];
      const ins = bag?.instrumen[addr.instrumenIdx];
      const curCell = ins?.gatra[addr.gatraIdx]?.sel[addr.selIdx];
      const curTok = curCell ? getCellLayerTokens(curCell, { ...addr, lapisan: state.activeLayer }).find((t) => t.tipe === 'nada') as NoteToken | undefined : undefined;
      if (!curTok || !ins) {
        return {
          ...state,
          toast: { type: 'warning', message: 'Pilih sel berisi nada terlebih dahulu untuk "Pilih Serupa".' },
        };
      }
      const matched: CellAddress[] = [];
      ins.gatra.forEach((g, gIdx) => {
        g.sel.forEach((c, sIdx) => {
          const toks = getCellLayerTokens(c, { barisTangan: addr.barisTangan, lapisan: state.activeLayer });
          const note = toks.find((t) => t.tipe === 'nada') as NoteToken | undefined;
          if (!note) return;
          if (action.mode === 'degree' && note.derajat === curTok.derajat) {
            matched.push({
              bagianIdx: addr.bagianIdx,
              instrumenIdx: addr.instrumenIdx,
              gatraIdx: gIdx,
              selIdx: sIdx,
              barisTangan: addr.barisTangan,
              lapisan: state.activeLayer,
            });
          } else if (action.mode === 'kolotomik') {
            const curKols = curTok.mod.filter((m) => KOLOTOMIK_MODS.includes(m));
            const noteKols = note.mod.filter((m) => KOLOTOMIK_MODS.includes(m));
            if (curKols.length > 0 && curKols.some((m) => noteKols.includes(m))) {
              matched.push({
                bagianIdx: addr.bagianIdx,
                instrumenIdx: addr.instrumenIdx,
                gatraIdx: gIdx,
                selIdx: sIdx,
                barisTangan: addr.barisTangan,
                lapisan: state.activeLayer,
              });
            }
          }
        });
      });
      return {
        ...state,
        explicitSelection: matched,
        toast: { type: 'info', message: `${matched.length} sel serupa dipilih.` },
      };
    }

    case 'START_SEQUENCE': {
      return {
        ...state,
        pendingSequence: action.key,
        toast: {
          type: 'info',
          message: `Menunggu tombol 7 setelah ${action.key}... (800 ms)`,
        },
      };
    }

    case 'CANCEL_PENDING': {
      return {
        ...state,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
        selectionAnchor: null,
        explicitSelection: null,
        toast: null,
      };
    }

    case 'PUSH_MODIFIER': {
      let nextMods = [...state.pendingModifiers];
      if (isDurationModifier(action.mod)) {
        nextMods = nextMods.filter((m) => !isDurationModifier(m));
      }
      if (!nextMods.includes(action.mod)) {
        nextMods.push(action.mod);
      }
      return {
        ...state,
        pendingModifiers: nextMods,
        pendingSequence: null,
        toast: null,
      };
    }

    case 'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING': {
      const addr = { ...state.activeCell, lapisan: state.activeLayer };
      const cell =
        state.score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
          ?.sel[addr.selIdx];
      const targetTokens = cell ? getCellLayerTokens(cell, addr) : [];
      const lastToken = targetTokens[targetTokens.length - 1];

      if (lastToken && lastToken.tipe === 'nada') {
        const nextScore = cloneScore(state.score);
        const targetCell =
          nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
            addr.selIdx
          ];
        const tokens = [...getCellLayerTokens(targetCell, addr)];
        const note = { ...(tokens[tokens.length - 1] as NoteToken) };
        if (note.mod.includes(action.mod)) {
          note.mod = note.mod.filter((m) => m !== action.mod);
          if (action.mod === 'N' || action.mod === 'P') {
            if (!note.mod.includes('N') && !note.mod.includes('P')) {
              note.plesedan = null;
            }
          }
        } else {
          if (isDurationModifier(action.mod)) {
            note.mod = note.mod.filter((m) => !isDurationModifier(m));
          }
          note.mod = [...note.mod, action.mod];
        }
        tokens[tokens.length - 1] = note;
        setCellLayerTokens(targetCell, tokens, addr);
        return recordCommandHistory(state, nextScore, action.type, `Ubah simbol ${action.mod}`, {
          mod: action.mod,
        });
      }

      if (
        lastToken &&
        lastToken.tipe === 'sela' &&
        KOLOTOMIK_MODS.includes(action.mod)
      ) {
        return {
          ...state,
          toast: {
            type: 'warning',
            message: 'Simbol kolotomik hanya boleh menempel pada nada, bukan sela (•).',
          },
        };
      }

      let nextMods = [...state.pendingModifiers];
      if (isDurationModifier(action.mod)) {
        nextMods = nextMods.filter((m) => !isDurationModifier(m));
      }
      if (nextMods.includes(action.mod)) {
        nextMods = nextMods.filter((m) => m !== action.mod);
      } else {
        nextMods.push(action.mod);
      }
      return {
        ...state,
        pendingModifiers: nextMods,
        toast: null,
      };
    }

    case 'SET_PLESEDAN': {
      const addr = { ...state.activeCell, lapisan: state.activeLayer };
      const cell =
        state.score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
          ?.sel[addr.selIdx];
      const targetTokens = cell ? getCellLayerTokens(cell, addr) : [];
      const lastToken = targetTokens[targetTokens.length - 1];

      if (state.pendingModifiers.includes('N') || state.pendingModifiers.includes('P')) {
        return {
          ...state,
          pendingPlesedan: action.degree,
          toast: null,
        };
      }

      if (
        lastToken &&
        lastToken.tipe === 'nada' &&
        (lastToken.mod.includes('N') || lastToken.mod.includes('P'))
      ) {
        const nextScore = cloneScore(state.score);
        const targetCell =
          nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
            addr.selIdx
          ];
        const tokens = [...getCellLayerTokens(targetCell, addr)];
        const note = { ...(tokens[tokens.length - 1] as NoteToken) };
        note.plesedan = note.plesedan === action.degree ? null : action.degree;
        tokens[tokens.length - 1] = note;
        setCellLayerTokens(targetCell, tokens, addr);
        return recordCommandHistory(state, nextScore, action.type, `Plèsèdan ${action.degree}`);
      }

      return {
        ...state,
        toast: {
          type: 'warning',
          message: 'Plèsèdan hanya berlaku pada nada yang memiliki Kĕnòng (N) atau Kĕmpùl (P).',
        },
      };
    }

    case 'START_KEMPYUNG': {
      return {
        ...state,
        waitingKempyung: true,
        toast: {
          type: 'info',
          message: 'Mode Kempyung/Gembyung (/): tekan nada kedua...',
        },
      };
    }

    case 'INSERT_NOTE': {
      const activeSectionLaras =
        state.score.bagian[state.activeCell.bagianIdx]?.laras ?? state.score.laras;
      if (!isDegreeAllowedInLaras(action.derajat, activeSectionLaras)) {
        return {
          ...state,
          pendingSequence: null,
          toast: {
            type: 'error',
            message: `Nada ${action.derajat} tidak ada di laras sléndro.`,
          },
        };
      }

      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });

      if (state.waitingKempyung) {
        let targetAddr = addr;
        let targetCell =
          nextScore.bagian[targetAddr.bagianIdx].instrumen[targetAddr.instrumenIdx].gatra[
            targetAddr.gatraIdx
          ].sel[targetAddr.selIdx];
        let tokens = getCellLayerTokens(targetCell, targetAddr);

        if (tokens.length === 0) {
          targetAddr = getPrevCellAddress(nextScore, addr);
          targetCell =
            nextScore.bagian[targetAddr.bagianIdx].instrumen[targetAddr.instrumenIdx].gatra[
              targetAddr.gatraIdx
            ].sel[targetAddr.selIdx];
          tokens = getCellLayerTokens(targetCell, targetAddr);
        }

        const lastTok = tokens[tokens.length - 1];
        if (lastTok && lastTok.tipe === 'nada') {
          lastTok.kempyung = {
            derajat: action.derajat,
            oktaf: action.oktaf,
          };
          setCellLayerTokens(targetCell, tokens, targetAddr);
          const advanced = getNextCellAddress(nextScore, targetAddr, true);
          return {
            ...recordCommandHistory(
              state,
              advanced.score,
              'INSERT_KEMPYUNG',
              `Kempyung ${lastTok.derajat}/${action.derajat}`
            ),
            activeCell: advanced.address,
            waitingKempyung: false,
            pendingSequence: null,
            toast: null,
          };
        }
      }

      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      const existing = [...getCellLayerTokens(cell, addr)];

      const newNote: NoteToken = {
        tipe: 'nada',
        derajat: action.derajat,
        oktaf: action.oktaf,
        ...(action.oktafAlt7 ? { oktafAlt7: true } : {}),
        mod: [...state.pendingModifiers],
        plesedan: state.pendingPlesedan,
      };

      const hasSubBeatMod = state.pendingModifiers.some((m) => isDurationModifier(m));
      const existingDur = getCellDurationBeats({ id: cell.id, token: existing });

      let updatedTokens: Token[];
      if (existing.length > 0 && existingDur > 0 && existingDur < 0.99 && hasSubBeatMod) {
        updatedTokens = [...existing, newNote];
      } else {
        updatedTokens = [newNote];
      }

      setCellLayerTokens(cell, updatedTokens, addr);
      const newDur = getCellDurationBeats({ id: cell.id, token: updatedTokens });

      if (newDur >= 0.99 || !hasSubBeatMod) {
        const advanced = getNextCellAddress(nextScore, addr, true);
        return {
          ...recordCommandHistory(
            state,
            advanced.score,
            action.type,
            `Input nada ${action.derajat}`
          ),
          activeCell: advanced.address,
          selectionAnchor: null,
          explicitSelection: null,
          pendingSequence: null,
          pendingModifiers: [],
          pendingPlesedan: null,
          waitingKempyung: false,
          toast: null,
        };
      }

      const stickyDurationMods = state.pendingModifiers.filter((m) => isDurationModifier(m));
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Input nada ${action.derajat}`),
        selectionAnchor: null,
        explicitSelection: null,
        pendingSequence: null,
        pendingModifiers: stickyDurationMods,
        pendingPlesedan: null,
        waitingKempyung: false,
        toast: null,
      };
    }

    case 'INSERT_SELA': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });
      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      const existing = [...getCellLayerTokens(cell, addr)];

      const kolMods = state.pendingModifiers.filter((m) => KOLOTOMIK_MODS.includes(m));
      const allowedMods = state.pendingModifiers.filter((m) => !KOLOTOMIK_MODS.includes(m));

      const newSela: Token =
        allowedMods.length > 0 ? { tipe: 'sela', mod: allowedMods } : { tipe: 'sela' };

      const hasSubBeatMod = allowedMods.some((m) => isDurationModifier(m));
      const existingDur = getCellDurationBeats({ id: cell.id, token: existing });

      let updatedTokens: Token[];
      if (existing.length > 0 && existingDur > 0 && existingDur < 0.99 && hasSubBeatMod) {
        updatedTokens = [...existing, newSela];
      } else {
        updatedTokens = [newSela];
      }

      setCellLayerTokens(cell, updatedTokens, addr);
      const newDur = getCellDurationBeats({ id: cell.id, token: updatedTokens });

      const warningToast =
        kolMods.length > 0
          ? {
              type: 'warning' as const,
              message:
                'Simbol kolotomik tidak boleh dipasang pada sela (•); simbol tetap menunggu nada berikutnya.',
            }
          : null;

      if (newDur >= 0.99 || !hasSubBeatMod) {
        const advanced = getNextCellAddress(nextScore, addr, true);
        return {
          ...recordCommandHistory(state, advanced.score, action.type, 'Input sela (•)'),
          activeCell: advanced.address,
          selectionAnchor: null,
          pendingSequence: null,
          pendingModifiers: kolMods,
          pendingPlesedan: kolMods.length > 0 ? state.pendingPlesedan : null,
          toast: warningToast,
        };
      }

      const stickyDur = allowedMods.filter((m) => isDurationModifier(m));
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Input sela (•)'),
        selectionAnchor: null,
        pendingSequence: null,
        pendingModifiers: [...kolMods, ...stickyDur],
        toast: warningToast,
      };
    }

    case 'INSERT_PERPANJANGAN': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });
      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      setCellLayerTokens(cell, [{ tipe: 'perpanjangan' }], addr);
      const advanced = getNextCellAddress(nextScore, addr, true);
      return {
        ...recordCommandHistory(state, advanced.score, action.type, 'Input perpanjangan (-)'),
        activeCell: advanced.address,
        pendingModifiers: [],
        pendingPlesedan: null,
        toast: null,
      };
    }

    case 'INSERT_PENANDA': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });
      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      const existing = [...getCellLayerTokens(cell, addr)];
      const penandaTok: Token = { tipe: 'penanda', kode: action.kode };

      setCellLayerTokens(cell, [...existing, penandaTok], addr);
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Sisipkan penanda ${action.kode}`),
        pendingSequence: null,
        toast: null,
      };
    }

    case 'INSERT_KENDHANG': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });
      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      const existing = [...getCellLayerTokens(cell, addr)];
      const hasSubBeatMod = state.pendingModifiers.some((m) => isDurationModifier(m));
      const existingDur = getCellDurationBeats({ id: cell.id, token: existing });

      const kTok: Token = {
        tipe: 'kendhang',
        kode: action.kode,
        mod: state.pendingModifiers.length > 0 ? [...state.pendingModifiers] : undefined,
      };

      let updated: Token[];
      if (existing.length > 0 && existingDur > 0 && existingDur < 0.99 && hasSubBeatMod) {
        updated = [...existing, kTok];
      } else {
        updated = [kTok];
      }
      setCellLayerTokens(cell, updated, addr);
      const newDur = getCellDurationBeats({ id: cell.id, token: updated });

      if (newDur >= 0.99 || !hasSubBeatMod) {
        const advanced = getNextCellAddress(nextScore, addr, true);
        return {
          ...recordCommandHistory(state, advanced.score, action.type, `Pukulan kendhang ${action.kode}`),
          activeCell: advanced.address,
          pendingModifiers: [],
          toast: null,
        };
      }
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Pukulan kendhang ${action.kode}`),
        pendingModifiers: state.pendingModifiers.filter((m) => isDurationModifier(m)),
        toast: null,
      };
    }

    case 'INSERT_TEKS': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, state.activeCell);
      if (action.jenis === 'sistem') {
        const gtr =
          nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx];
        gtr.teksSistem = action.isi;
        return recordCommandHistory(state, nextScore, action.type, `Teks sistem "${action.isi}"`);
      }
      const cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      const existing = [...getCellLayerTokens(cell, addr)];
      const clean: Token[] = existing.filter((t) => t.tipe !== 'teks');
      if (action.isi.trim()) {
        clean.push({ tipe: 'teks', isi: action.isi.trim(), jenis: 'staf' });
      }
      setCellLayerTokens(cell, clean, addr);
      return recordCommandHistory(state, nextScore, action.type, `Teks staf "${action.isi}"`);
    }

    case 'SHIFT_ACTIVE_OCTAVE': {
      const addr = { ...state.activeCell, lapisan: state.activeLayer };
      const nextScore = cloneScore(state.score);
      let cell =
        nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
          ?.sel[addr.selIdx];
      let tokens = cell ? getCellLayerTokens(cell, addr) : [];
      let targetAddr: CellAddress = addr;

      if (tokens.length === 0) {
        targetAddr = getPrevCellAddress(nextScore, addr);
        cell =
          nextScore.bagian[targetAddr.bagianIdx].instrumen[targetAddr.instrumenIdx].gatra[
            targetAddr.gatraIdx
          ].sel[targetAddr.selIdx];
        tokens = getCellLayerTokens(cell, targetAddr);
      }

      const last = tokens[tokens.length - 1];
      if (!last || last.tipe !== 'nada') return state;

      const minOct = nextScore.notasi === 'angka' ? -2 : -1;
      const maxOct = nextScore.notasi === 'angka' ? 2 : 1;
      const nextOct = Math.max(minOct, Math.min(maxOct, last.oktaf + action.delta)) as Octave;
      last.oktaf = nextOct;
      last.oktafAlt7 = false;
      setCellLayerTokens(cell, tokens, targetAddr);
      return recordCommandHistory(state, nextScore, action.type, `Ubah oktaf (${nextOct})`);
    }

    case 'RE_PITCH_ACTIVE': {
      // F01.3: Ubah derajat sel aktif dalam laras dengan panah atas/bawah
      const addr = { ...state.activeCell, lapisan: state.activeLayer };
      const nextScore = cloneScore(state.score);
      const cell =
        nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
          ?.sel[addr.selIdx];
      if (!cell) return state;
      const tokens = [...getCellLayerTokens(cell, addr)];
      const noteIdx = tokens.findIndex((t) => t.tipe === 'nada');
      if (noteIdx === -1) {
        // Jika sel kosong / bukan nada, fallback ke navigasi baris agar panah atas/bawah tetap intuitif
        return editorReducer(state, {
          type: 'NAVIGATE',
          direction: action.delta > 0 ? 'up' : 'down',
        });
      }
      const note = { ...(tokens[noteIdx] as NoteToken) };
      const sectionLaras = nextScore.bagian[addr.bagianIdx]?.laras ?? nextScore.laras;
      const repitched = repitchNoteInLaras(
        note.derajat,
        note.oktaf,
        action.delta,
        sectionLaras,
        nextScore.notasi
      );
      note.derajat = repitched.derajat;
      note.oktaf = repitched.oktaf;
      note.oktafAlt7 = false;
      note.invalidSlendro = false;
      tokens[noteIdx] = note;
      setCellLayerTokens(cell, tokens, addr);
      return recordCommandHistory(
        state,
        nextScore,
        action.type,
        `Ubah nada menjadi ${repitched.derajat}`
      );
    }

    case 'TOGGLE_ACTIVE_UNDERLINE': {
      const addr = { ...state.activeCell, lapisan: state.activeLayer };
      const nextScore = cloneScore(state.score);
      let targetAddr: CellAddress = addr;
      let cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      let tokens = getCellLayerTokens(cell, addr);
      if (tokens.length === 0) {
        targetAddr = getPrevCellAddress(nextScore, addr);
        cell =
          nextScore.bagian[targetAddr.bagianIdx].instrumen[targetAddr.instrumenIdx].gatra[
            targetAddr.gatraIdx
          ].sel[targetAddr.selIdx];
        tokens = getCellLayerTokens(cell, targetAddr);
      }
      const last = tokens[tokens.length - 1];
      if (!last || last.tipe === 'penanda' || last.tipe === 'teks') return state;
      const modCode: ModifierCode = action.level === 2 ? 'U2' : 'J';
      const mods = last.mod ? [...last.mod] : [];
      if (mods.includes(modCode)) {
        last.mod = mods.filter((m) => m !== modCode);
      } else {
        last.mod = [...mods.filter((m) => !isDurationModifier(m)), modCode];
      }
      setCellLayerTokens(cell, tokens, targetAddr);
      return recordCommandHistory(state, nextScore, action.type, `Tanda harga ${modCode}`);
    }

    case 'UPDATE_SELECTED_NOTE_PROPS': {
      const addresses = getAllSelectedAddresses(state);
      const nextScore = cloneScore(state.score);
      let changed = 0;

      for (const addr of addresses) {
        const cell =
          nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
            ?.sel[addr.selIdx];
        if (!cell) continue;
        const toks = [...getCellLayerTokens(cell, addr)];
        const updated = toks.map((tok) => {
          if (tok.tipe !== 'nada') return tok;
          changed += 1;
          return { ...tok, ...action.patch };
        });
        setCellLayerTokens(cell, updated, addr);
      }
      if (changed === 0) return state;
      return recordCommandHistory(state, nextScore, action.type, `Ubah properti ${changed} nada`);
    }

    case 'NUDGE_SELECTION': {
      const addresses = getAllSelectedAddresses(state);
      const nextScore = cloneScore(state.score);
      for (const addr of addresses) {
        const cell =
          nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[addr.gatraIdx]
            ?.sel[addr.selIdx];
        if (!cell) continue;
        if (action.dx !== 0) {
          cell.offsetX = Math.max(-16, Math.min(16, (cell.offsetX ?? 0) + action.dx));
        }
        if (action.dy !== 0) {
          const toks = [...getCellLayerTokens(cell, addr)];
          const updated = toks.map((t) =>
            t.tipe === 'nada'
              ? { ...t, offsetY: Math.max(-16, Math.min(16, (t.offsetY ?? 0) + action.dy)) }
              : t
          );
          setCellLayerTokens(cell, updated, addr);
        }
      }
      return recordCommandHistory(state, nextScore, action.type, 'Geser posisi elemen');
    }

    case 'SET_CELL_LIRIK': {
      const nextScore = cloneScore(state.score);
      const cell =
        nextScore.bagian[action.address.bagianIdx]?.instrumen[action.address.instrumenIdx]
          ?.gatra[action.address.gatraIdx]?.sel[action.address.selIdx];
      if (!cell) return state;
      cell.lirik = action.lirik;
      const cKey = `lirik-${action.address.bagianIdx}-${action.address.instrumenIdx}-${action.address.gatraIdx}-${action.address.selIdx}`;
      return recordCommandHistory(state, nextScore, action.type, 'Sunting cakepan vokal', undefined, cKey);
    }

    case 'SET_CELL_JARI_REBAB': {
      const nextScore = cloneScore(state.score);
      const cell =
        nextScore.bagian[action.address.bagianIdx]?.instrumen[action.address.instrumenIdx]
          ?.gatra[action.address.gatraIdx]?.sel[action.address.selIdx];
      if (!cell) return state;
      cell.jariRebab = action.jari;
      const cKey = `jari-${action.address.bagianIdx}-${action.address.instrumenIdx}-${action.address.gatraIdx}-${action.address.selIdx}`;
      return recordCommandHistory(state, nextScore, action.type, 'Sunting jari rebab', undefined, cKey);
    }

    case 'SET_GATRA_NAMA_TABUHAN': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]?.gatra[action.gatraIdx];
      if (!gtr) return state;
      gtr.namaTabuhan = action.nama;
      const cKey = `tabuhan-${action.bagianIdx}-${action.instrumenIdx}-${action.gatraIdx}`;
      return recordCommandHistory(state, nextScore, action.type, 'Sunting nama tabuhan', undefined, cKey);
    }

    case 'TOGGLE_GATRA_BREAK': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]?.gatra[action.gatraIdx];
      if (!gtr) return state;
      if (action.kind === 'baris') {
        gtr.pemisahBaris = !gtr.pemisahBaris;
      } else {
        gtr.pemisahHalaman = !gtr.pemisahHalaman;
      }
      return recordCommandHistory(
        state,
        nextScore,
        action.type,
        action.kind === 'baris' ? 'Pemisah baris (system break)' : 'Pemisah halaman (page break)'
      );
    }

    case 'NAVIGATE': {
      const addr = state.activeCell;
      let nextAddr = addr;
      if (action.direction === 'right') {
        nextAddr = getNextCellAddress(state.score, addr, false).address;
      } else if (action.direction === 'left') {
        nextAddr = getPrevCellAddress(state.score, addr);
      } else if (action.direction === 'down' || action.direction === 'up') {
        const ins = state.score.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx];
        const isTwoHand = ['bonangan', 'gambangan', 'gendheran', 'sitheran'].includes(ins.jenis);
        if (isTwoHand && action.direction === 'down' && addr.barisTangan !== 'kiri') {
          nextAddr = { ...addr, barisTangan: 'kiri' };
        } else if (isTwoHand && action.direction === 'up' && addr.barisTangan === 'kiri') {
          nextAddr = { ...addr, barisTangan: 'kanan' };
        } else {
          const stepGatra = state.score.gatraPerBaris;
          const delta = action.direction === 'down' ? stepGatra : -stepGatra;
          const targetGatra = addr.gatraIdx + delta;
          if (targetGatra >= 0 && targetGatra < ins.gatra.length) {
            nextAddr = clampAddress(state.score, { ...addr, gatraIdx: targetGatra });
          }
        }
      }
      return {
        ...state,
        activeCell: nextAddr,
        selectionAnchor: action.extendSelection
          ? state.selectionAnchor ?? state.activeCell
          : null,
        explicitSelection: null,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'ADVANCE_CELL': {
      const advanced = getNextCellAddress(state.score, state.activeCell, true);
      if (advanced.score !== state.score) {
        return {
          ...recordCommandHistory(state, advanced.score, action.type, 'Tambah gatra akhir'),
          activeCell: advanced.address,
          pendingSequence: null,
          pendingModifiers: [],
          pendingPlesedan: null,
          waitingKempyung: false,
        };
      }
      return {
        ...state,
        activeCell: advanced.address,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'BACKSPACE': {
      if (
        state.pendingSequence ||
        state.pendingModifiers.length > 0 ||
        state.pendingPlesedan ||
        state.waitingKempyung
      ) {
        return {
          ...state,
          pendingSequence: null,
          pendingModifiers: [],
          pendingPlesedan: null,
          waitingKempyung: false,
          toast: null,
        };
      }

      const nextScore = cloneScore(state.score);
      let addr = clampAddress(nextScore, { ...state.activeCell, lapisan: state.activeLayer });
      let cell =
        nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
          addr.selIdx
        ];
      let tokens = [...getCellLayerTokens(cell, addr)];

      if (tokens.length === 0) {
        addr = getPrevCellAddress(nextScore, addr);
        cell =
          nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx].gatra[addr.gatraIdx].sel[
            addr.selIdx
          ];
        tokens = [...getCellLayerTokens(cell, addr)];
      }

      if (tokens.length > 0) {
        tokens.pop();
        setCellLayerTokens(cell, tokens, addr);
        return {
          ...recordCommandHistory(state, nextScore, action.type, 'Hapus token'),
          activeCell: addr,
        };
      }
      return { ...state, activeCell: addr };
    }

    case 'DELETE_SELECTION': {
      const nextScore = cloneScore(state.score);
      const targets = getAllSelectedAddresses(state);
      const filter = state.selectionFilter;

      for (const item of targets) {
        const c =
          nextScore.bagian[item.bagianIdx]?.instrumen[item.instrumenIdx]?.gatra[item.gatraIdx]
            ?.sel[item.selIdx];
        if (!c) continue;
        if (filter.lirik && c.lirik) c.lirik = undefined;
        const toks = getCellLayerTokens(c, item);
        const remaining = toks.filter((tok) => {
          if (tok.tipe === 'nada' && filter.nada) return false;
          if (tok.tipe === 'kendhang' && filter.kendhang) return false;
          if (tok.tipe === 'penanda' && filter.penanda) return false;
          if ((tok.tipe === 'sela' || tok.tipe === 'perpanjangan') && filter.nada) return false;
          return true;
        });
        setCellLayerTokens(c, remaining, item);
      }

      return {
        ...recordCommandHistory(state, nextScore, action.type, `Hapus ${targets.length} sel`),
        selectionAnchor: null,
        explicitSelection: null,
      };
    }

    case 'DUPLICATE_GATRA': {
      const nextScore = cloneScore(state.score);
      const addr = state.activeCell;
      const ins = nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx];
      const source = ins.gatra[addr.gatraIdx];
      if (!source) return state;
      const copy: Gatra = {
        ...(JSON.parse(JSON.stringify(source)) as Gatra),
        id: genId('gtr'),
        sel: source.sel.map((c) => ({
          ...(JSON.parse(JSON.stringify(c)) as Cell),
          id: genId('sel'),
        })),
      };
      ins.gatra.splice(addr.gatraIdx + 1, 0, copy);
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Gandakan gatra ${addr.gatraIdx + 1}`),
        activeCell: { ...addr, gatraIdx: addr.gatraIdx + 1, selIdx: 0 },
      };
    }

    case 'INSERT_GATRA_AFTER': {
      const nextScore = cloneScore(state.score);
      const addr = state.activeCell;
      const ins = nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx];
      ins.gatra.splice(addr.gatraIdx + 1, 0, createEmptyGatra());
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Sisipkan gatra sesudah'),
        activeCell: { ...addr, gatraIdx: addr.gatraIdx + 1, selIdx: 0 },
      };
    }

    case 'INSERT_GATRA_BEFORE': {
      const nextScore = cloneScore(state.score);
      const addr = state.activeCell;
      const ins = nextScore.bagian[addr.bagianIdx].instrumen[addr.instrumenIdx];
      ins.gatra.splice(addr.gatraIdx, 0, createEmptyGatra());
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Sisipkan gatra sebelum'),
        activeCell: { ...addr, selIdx: 0 },
      };
    }

    case 'REMOVE_GATRA': {
      const nextScore = cloneScore(state.score);
      const ins = nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx];
      if (!ins || ins.gatra.length <= 1) {
        return {
          ...state,
          toast: { type: 'warning', message: 'Minimal harus tersisa satu gatra pada setiap baris.' },
        };
      }
      ins.gatra.splice(action.gatraIdx, 1);
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Hapus gatra ${action.gatraIdx + 1}`),
        activeCell: clampAddress(nextScore, state.activeCell),
      };
    }

    case 'ADD_SECTION': {
      const nextScore = cloneScore(state.score);
      nextScore.bagian.push({
        id: genId('sec'),
        label: action.label || `Bagian ${nextScore.bagian.length + 1}`,
        instrumen: [
          {
            id: genId('ins'),
            jenis: 'balungan',
            gatra: [createEmptyGatra(), createEmptyGatra(), createEmptyGatra(), createEmptyGatra()],
          },
        ],
      });
      const newIdx = nextScore.bagian.length - 1;
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Tambah bagian "${action.label}"`),
        activeCell: {
          bagianIdx: newIdx,
          instrumenIdx: 0,
          gatraIdx: 0,
          selIdx: 0,
          barisTangan: 'kanan',
          lapisan: 1,
        },
      };
    }

    case 'REMOVE_SECTION': {
      if (state.score.bagian.length <= 1) {
        return {
          ...state,
          toast: { type: 'warning', message: 'Partitur harus memiliki minimal satu bagian.' },
        };
      }
      const nextScore = cloneScore(state.score);
      nextScore.bagian.splice(action.bagianIdx, 1);
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Hapus bagian'),
        activeCell: clampAddress(nextScore, state.activeCell),
      };
    }

    case 'MOVE_SECTION': {
      const target = action.bagianIdx + action.delta;
      if (target < 0 || target >= state.score.bagian.length) return state;
      const nextScore = cloneScore(state.score);
      const [item] = nextScore.bagian.splice(action.bagianIdx, 1);
      nextScore.bagian.splice(target, 0, item);
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Pindahkan bagian "${item.label}"`),
        activeCell: { ...state.activeCell, bagianIdx: target },
      };
    }

    case 'ADD_INSTRUMENT': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      if (!bag) return state;
      const refLength = Math.max(1, bag.instrumen[0]?.gatra.length ?? 4);
      bag.instrumen.push({
        id: genId('ins'),
        jenis: action.jenis,
        gatra: Array.from({ length: refLength }, () => createEmptyGatra()),
      });
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Tambah instrumen ${action.jenis}`),
        activeCell: {
          bagianIdx: action.bagianIdx,
          instrumenIdx: bag.instrumen.length - 1,
          gatraIdx: 0,
          selIdx: 0,
          barisTangan: 'kanan',
          lapisan: 1,
        },
      };
    }

    case 'REMOVE_INSTRUMENT': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      if (!bag || bag.instrumen.length <= 1) {
        return {
          ...state,
          toast: { type: 'warning', message: 'Minimal harus tersisa satu baris instrumen per bagian.' },
        };
      }
      bag.instrumen.splice(action.instrumenIdx, 1);
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Hapus instrumen'),
        activeCell: clampAddress(nextScore, state.activeCell),
      };
    }

    case 'REORDER_INSTRUMENT': {
      const bag = state.score.bagian[action.bagianIdx];
      const target = action.instrumenIdx + action.delta;
      if (!bag || target < 0 || target >= bag.instrumen.length) return state;
      const nextScore = cloneScore(state.score);
      const list = nextScore.bagian[action.bagianIdx].instrumen;
      const [moved] = list.splice(action.instrumenIdx, 1);
      list.splice(target, 0, moved);
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Ubah urutan instrumen'),
        activeCell: { ...state.activeCell, instrumenIdx: target },
      };
    }

    case 'CHANGE_INSTRUMENT_TYPE': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      const track = bag?.instrumen[action.instrumenIdx];
      if (!track) return state;
      bag.instrumen[action.instrumenIdx] = convertInstrumentTrackType(track, action.nextType);
      return recordCommandHistory(
        state,
        nextScore,
        action.type,
        `Ubah jenis instrumen ke ${action.nextType}`
      );
    }

    case 'AUTOFILL_KOLOTOMIK': {
      const res = autofillKolotomikByBentuk(cloneScore(state.score));
      return {
        ...recordCommandHistory(state, res.score, action.type, 'Isi otomatis kolotomik'),
        toast: {
          type: 'info',
          message:
            res.appliedCount > 0
              ? `${res.appliedCount} penanda kolotomik diisi otomatis sesuai bentuk gendhing.`
              : 'Semua penanda kolotomik sudah terisi sesuai bentuk gendhing.',
        },
      };
    }

    case 'REPLACE_MODIFIER': {
      const res = replaceModifierInScore(
        cloneScore(state.score),
        action.fromMod,
        action.toMod,
        action.onlyActiveSection ? state.activeCell.bagianIdx : undefined
      );
      if (res.count === 0) {
        return {
          ...state,
          toast: { type: 'info', message: `Tidak ditemukan simbol ${action.fromMod} untuk diganti.` },
        };
      }
      return {
        ...recordCommandHistory(
          state,
          res.score,
          action.type,
          `Ganti ${res.count} simbol ${action.fromMod} -> ${action.toMod}`
        ),
        toast: {
          type: 'info',
          message: `${res.count} simbol berhasil diganti menjadi ${action.toMod}.`,
        },
      };
    }

    case 'INSERT_PARSED_CELLS': {
      if (action.cells.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let cursor = clampAddress(nextScore, state.activeCell);
      action.cells.forEach((src, idx) => {
        const dst =
          nextScore.bagian[cursor.bagianIdx].instrumen[cursor.instrumenIdx].gatra[cursor.gatraIdx]
            .sel[cursor.selIdx];
        dst.token = JSON.parse(JSON.stringify(src.token)) as Token[];
        if (idx < action.cells.length - 1) {
          cursor = getNextCellAddress(nextScore, cursor, true).address;
        }
      });
      return {
        ...recordCommandHistory(state, nextScore, action.type, `Tempel ${action.cells.length} not teks`),
        activeCell: cursor,
        toast: { type: 'info', message: `${action.cells.length} not teks ditempel ke partitur.` },
      };
    }

    case 'INSERT_MOTIF_GATRA': {
      const nextScore = cloneScore(state.score);
      const addr = state.activeCell;
      const ins = nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
      if (!ins) return state;
      const copy: Gatra = {
        ...(JSON.parse(JSON.stringify(action.gatra)) as Gatra),
        id: genId('gtr'),
        sel: action.gatra.sel.map((c) => ({
          ...(JSON.parse(JSON.stringify(c)) as Cell),
          id: genId('sel'),
        })),
      };
      ins.gatra.splice(addr.gatraIdx + 1, 0, copy);
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Sisipkan motif gatra'),
        activeCell: { ...addr, gatraIdx: addr.gatraIdx + 1, selIdx: 0 },
      };
    }

    case 'COPY_SELECTION': {
      const addr = state.activeCell;
      const ins = state.score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
      if (!ins) return state;
      const selected = getSelectedCellIndices(state.score, state.selectionAnchor, addr);
      const indices = selected && selected.length > 0 ? selected : [{ gatraIdx: addr.gatraIdx, selIdx: addr.selIdx }];
      const copied = indices.map((item) => {
        const c = ins.gatra[item.gatraIdx].sel[item.selIdx];
        return JSON.parse(JSON.stringify(c)) as Cell;
      });
      return {
        ...state,
        clipboard: copied,
        toast: { type: 'info', message: `${copied.length} sel disalin ke papan klip.` },
      };
    }

    case 'CUT_SELECTION': {
      const copiedState = editorReducer(state, { type: 'COPY_SELECTION' });
      return editorReducer(copiedState, { type: 'DELETE_SELECTION' });
    }

    case 'PASTE_AT_ACTIVE': {
      if (!state.clipboard || state.clipboard.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let cursor = clampAddress(nextScore, state.activeCell);

      if (action.mode === 'insert') {
        const ins = nextScore.bagian[cursor.bagianIdx].instrumen[cursor.instrumenIdx];
        const neededGatra = Math.max(1, Math.ceil(state.clipboard.length / 4));
        const newGatra = Array.from({ length: neededGatra }, (_, gOffset) => {
          const g = createEmptyGatra();
          for (let s = 0; s < 4; s += 1) {
            const clip = state.clipboard![gOffset * 4 + s];
            if (clip) {
              g.sel[s] = {
                ...(JSON.parse(JSON.stringify(clip)) as Cell),
                id: genId('sel'),
              };
            }
          }
          return g;
        });
        ins.gatra.splice(cursor.gatraIdx + 1, 0, ...newGatra);
      } else {
        state.clipboard.forEach((srcCell, idx) => {
          const dstCell =
            nextScore.bagian[cursor.bagianIdx].instrumen[cursor.instrumenIdx].gatra[cursor.gatraIdx]
              .sel[cursor.selIdx];
          dstCell.token = JSON.parse(JSON.stringify(srcCell.token)) as Token[];
          if (srcCell.tanganKiri) {
            dstCell.tanganKiri = JSON.parse(JSON.stringify(srcCell.tanganKiri)) as Token[];
          }
          if (srcCell.lapisan) {
            dstCell.lapisan = JSON.parse(JSON.stringify(srcCell.lapisan)) as Cell['lapisan'];
          }
          if (srcCell.lirik !== undefined) dstCell.lirik = srcCell.lirik;
          if (srcCell.jariRebab !== undefined) dstCell.jariRebab = srcCell.jariRebab;
          if (idx < state.clipboard!.length - 1) {
            const adv = getNextCellAddress(nextScore, cursor, true);
            cursor = adv.address;
          }
        });
      }

      const reloc = relocateKolotomikFromSela(
        nextScore.bagian[state.activeCell.bagianIdx].instrumen[state.activeCell.instrumenIdx].gatra
      );
      nextScore.bagian[state.activeCell.bagianIdx].instrumen[state.activeCell.instrumenIdx].gatra =
        reloc.gatra;

      return {
        ...recordCommandHistory(
          state,
          nextScore,
          action.type,
          `Tempel ${state.clipboard.length} sel`
        ),
        activeCell: cursor,
        selectionAnchor: null,
        explicitSelection: null,
        toast:
          reloc.relocatedCount > 0
            ? {
                type: 'warning',
                message: `${reloc.relocatedCount} simbol kolotomik pada sela dipindahkan ke nada berikutnya.`,
              }
            : null,
      };
    }

    case 'SELECT_ALL_TRACK': {
      const addr = state.activeCell;
      const ins = state.score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
      if (!ins || ins.gatra.length === 0) return state;
      const lastG = ins.gatra.length - 1;
      const lastS = Math.max(0, ins.gatra[lastG].sel.length - 1);
      return {
        ...state,
        selectionAnchor: { ...addr, gatraIdx: 0, selIdx: 0 },
        activeCell: { ...addr, gatraIdx: lastG, selIdx: lastS },
        explicitSelection: null,
      };
    }

    case 'SELECT_ALL_SCORE': {
      const all: CellAddress[] = [];
      state.score.bagian.forEach((b, bIdx) => {
        b.instrumen.forEach((ins, iIdx) => {
          ins.gatra.forEach((g, gIdx) => {
            g.sel.forEach((_c, sIdx) => {
              all.push({
                bagianIdx: bIdx,
                instrumenIdx: iIdx,
                gatraIdx: gIdx,
                selIdx: sIdx,
                barisTangan: 'kanan',
                lapisan: state.activeLayer,
              });
            });
          });
        });
      });
      return {
        ...state,
        explicitSelection: all,
        toast: { type: 'info', message: `Seluruh partitur dipilih (${all.length} sel).` },
      };
    }

    case 'UNDO': {
      if (state.past.length === 0) return state;
      const cmd = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      return {
        ...state,
        score: cmd.inverse,
        past: nextPast,
        future: [cmd, ...state.future].slice(0, MAX_UNDO_HISTORY),
        activeCell: clampAddress(cmd.inverse, state.activeCell),
        selectionAnchor: null,
        explicitSelection: null,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'REDO': {
      if (state.future.length === 0) return state;
      const cmd = state.future[0];
      const nextFuture = state.future.slice(1);
      return {
        ...state,
        score: cmd.after,
        past: [...state.past, cmd].slice(-MAX_UNDO_HISTORY),
        future: nextFuture,
        activeCell: clampAddress(cmd.after, state.activeCell),
        selectionAnchor: null,
        explicitSelection: null,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'JUMP_TO_HISTORY': {
      if (action.historyIndex < -1 || action.historyIndex >= state.past.length) {
        return state;
      }
      if (action.historyIndex === -1) {
        if (state.past.length === 0) return state;
        const targetScore = state.past[0].inverse;
        return {
          ...state,
          score: targetScore,
          future: [...state.past, ...state.future].slice(0, MAX_UNDO_HISTORY),
          past: [],
          activeCell: clampAddress(targetScore, state.activeCell),
          selectionAnchor: null,
          explicitSelection: null,
        };
      }
      const targetCmd = state.past[action.historyIndex];
      const remainingPast = state.past.slice(0, action.historyIndex + 1);
      const movedToFuture = state.past.slice(action.historyIndex + 1);
      return {
        ...state,
        score: targetCmd.after,
        past: remainingPast,
        future: [...movedToFuture, ...state.future].slice(0, MAX_UNDO_HISTORY),
        activeCell: clampAddress(targetCmd.after, state.activeCell),
        selectionAnchor: null,
        explicitSelection: null,
      };
    }

    case 'SWAP_LAYERS_1_2': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, state.activeCell);
      const ins = nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
      if (!ins) return state;
      const gatra = ins.gatra[addr.gatraIdx];
      if (!gatra) return state;

      const selected = getSelectedCellIndices(nextScore, state.selectionAnchor, addr);
      const targetCells =
        selected && selected.length > 1
          ? selected.map((s) => ins.gatra[s.gatraIdx].sel[s.selIdx])
          : gatra.sel;

      targetCells.forEach((c) => {
        const l1 = JSON.parse(JSON.stringify(c.token)) as Token[];
        const l2 = JSON.parse(JSON.stringify(c.lapisan?.[2] ?? [])) as Token[];
        c.token = l2;
        c.lapisan = c.lapisan ?? {};
        if (l1.length > 0) {
          c.lapisan[2] = l1;
        } else {
          delete c.lapisan[2];
        }
      });

      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Tukar Lapisan 1 & 2'),
        toast: { type: 'info', message: 'Lapisan 1 dan Lapisan 2 berhasil ditukar.' },
      };
    }

    case 'TRANSFORM_SELECTION': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, state.activeCell);
      const bag = nextScore.bagian[addr.bagianIdx];
      const ins = bag?.instrumen[addr.instrumenIdx];
      const gatra = ins?.gatra[addr.gatraIdx];
      if (!bag || !ins || !gatra) return state;

      const selected = getSelectedCellIndices(nextScore, state.selectionAnchor, addr);
      const coords =
        selected && selected.length > 1
          ? selected
          : gatra.sel.map((_, selIdx) => ({ gatraIdx: addr.gatraIdx, selIdx }));
      const cells = coords.map((co) => ins.gatra[co.gatraIdx].sel[co.selIdx]);

      if (action.kind === 'retrograde') {
        const clonedTokens = cells.map((c) => JSON.parse(JSON.stringify(c.token)) as Token[]);
        clonedTokens.reverse();
        cells.forEach((c, i) => {
          c.token = clonedTokens[i];
        });
      } else if (action.kind === 'invert') {
        const sectionLaras = bag.laras ?? nextScore.laras;
        const scale = sectionLaras === 'slendro' ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6, 7];
        const firstNote = cells.flatMap((c) => c.token).find((t): t is NoteToken => t.tipe === 'nada');
        if (firstNote) {
          const anchorPos =
            firstNote.oktaf * scale.length + Math.max(0, scale.indexOf(firstNote.derajat));
          cells.forEach((c) => {
            c.token.forEach((t) => {
              if (t.tipe === 'nada') {
                const pos = t.oktaf * scale.length + Math.max(0, scale.indexOf(t.derajat));
                const invPos = 2 * anchorPos - pos;
                const oct = Math.max(-2, Math.min(2, Math.floor(invPos / scale.length))) as Octave;
                const idx = ((invPos % scale.length) + scale.length) % scale.length;
                t.derajat = scale[idx] as Degree;
                t.oktaf = oct;
              }
            });
          });
        }
      } else {
        const stepUp: Partial<Record<ModifierCode, ModifierCode | null>> = {
          L: 'K',
          K: 'J',
          J: null,
        };
        const stepDown: Partial<Record<ModifierCode, ModifierCode>> = {
          J: 'K',
          K: 'L',
        };
        cells.forEach((c) => {
          c.token.forEach((t) => {
            if (t.tipe === 'nada' || t.tipe === 'sela' || t.tipe === 'perpanjangan' || t.tipe === 'kendhang') {
              const mods = t.mod ? [...t.mod] : [];
              const curHarga = mods.find((m) => m === 'J' || m === 'K' || m === 'L');
              const restMods = mods.filter((m) => !isDurationModifier(m));
              if (action.kind === 'doubleDuration') {
                const nextH = curHarga ? stepUp[curHarga] : undefined;
                t.mod = nextH ? [...restMods, nextH] : restMods;
              } else {
                const nextH = curHarga ? stepDown[curHarga] ?? 'L' : 'J';
                t.mod = [...restMods, nextH];
              }
            }
          });
        });
      }

      const labelMap = {
        retrograde: 'Balik urutan nada gatra',
        invert: 'Inversi kontur melodi dalam laras',
        doubleDuration: 'Gandakan nilai durasi',
        halfDuration: 'Bagi dua nilai durasi',
      } as const;

      return {
        ...recordCommandHistory(state, nextScore, action.type, labelMap[action.kind]),
        toast: { type: 'info', message: `${labelMap[action.kind]} diterapkan.` },
      };
    }

    case 'RESPACE_RESET': {
      const nextScore = cloneScore(state.score);
      const addr = clampAddress(nextScore, state.activeCell);
      const ins = nextScore.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
      if (!ins) return state;
      ins.gatra.forEach((g) => {
        g.sel.forEach((c) => {
          delete c.offsetX;
          c.token.forEach((t) => {
            if (t.tipe === 'nada') {
              delete t.offsetX;
              delete t.offsetY;
            }
          });
        });
      });
      return {
        ...recordCommandHistory(state, nextScore, action.type, 'Reset jarak spasi not'),
        toast: { type: 'info', message: 'Jarak posisi manual seluruh gatra direset ke bawaan.' },
      };
    }

    case 'SET_GATRA_KOMENTAR': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]?.gatra[action.gatraIdx];
      if (!gtr) return state;
      const trimmed = action.komentar.trim();
      if (trimmed) {
        gtr.komentar = trimmed;
      } else {
        delete gtr.komentar;
      }
      return recordCommandHistory(state, nextScore, action.type, 'Ubah komentar tinjauan gatra');
    }

    default:
      return state;
  }
}
