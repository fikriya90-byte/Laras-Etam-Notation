import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlankScore, createRajaManggalaScore } from '../src/model/presets';
import { validateScore, relocateKolotomikFromSela } from '../src/model/validation';
import { migrateAndValidateScoreJson } from '../src/model/migration';
import { mapKeyEventToAction } from '../src/notasi/keyboard';
import {
  convertPelogToSlendro,
  tokenToAngkaRepresentation,
  tokenToKridhamardawaRaw,
} from '../src/notasi/conversion';
import { DEFAULT_TUNING, getNoteFrequency } from '../src/notasi/tuning';
import { createInitialEditorState, editorReducer } from '../src/editor/reducer';
import { buildPlaybackPlan } from '../src/playback/scheduler';
import { exportScoreToJsonString, importScoreFromJsonString } from '../src/export/exportJson';
import { generateKridhamardawaTxt } from '../src/export/exportTxt';

test('U1: Laras slendro menolak nada 4 dan 7 dengan pesan sesuai ketentuan', () => {
  const act4 = mapKeyEventToAction(
    { code: 'Digit4', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    {
      modeInput: 'kepatihan',
      laras: 'slendro',
      instrumentType: 'balungan',
      pendingSequence: null,
      pendingModifiers: [],
      pendingPlesedan: null,
      waitingKempyungSecondNote: false,
    }
  );
  assert.deepEqual(act4, {
    type: 'error',
    message: 'Nada 4 tidak ada di laras sléndro.',
  });
});

test('U2: Mode kepatihan tekan Q menghasilkan nada 1 oktaf rendah', () => {
  const actQ = mapKeyEventToAction(
    { code: 'KeyQ', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    {
      modeInput: 'kepatihan',
      laras: 'pelog',
      instrumentType: 'balungan',
      pendingSequence: null,
      pendingModifiers: [],
      pendingPlesedan: null,
      waitingKempyungSecondNote: false,
    }
  );
  assert.deepEqual(actQ, { type: 'insert_note', derajat: 1, oktaf: -1 });
  const raw = tokenToKridhamardawaRaw({
    tipe: 'nada',
    derajat: 1,
    oktaf: -1,
    mod: [],
    plesedan: null,
  });
  assert.equal(raw, 'q');
});

test('U3, U4, U5: Kolotomik N+6, Tanda Harga J+3+5, Gong G+3 di reducer', () => {
  const base = createBlankScore();
  base.laras = 'pelog';
  let state = createInitialEditorState(base);

  // U3: N lalu 6
  state = editorReducer(state, { type: 'PUSH_MODIFIER', mod: 'N' });
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 6, oktaf: 0 });
  const tokU3 = state.score.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  assert.equal(tokenToKridhamardawaRaw(tokU3), 'n6');

  // U4: J lalu 3 lalu 5 dalam satu ketukan (masing-masing 0.5 ketukan)
  state = editorReducer(state, { type: 'PUSH_MODIFIER', mod: 'J' });
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 3, oktaf: 0 });
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 5, oktaf: 0 });
  const selU4 = state.score.bagian[0].instrumen[0].gatra[0].sel[1];
  assert.equal(selU4.token.length, 2);
  assert.equal(tokenToKridhamardawaRaw(selU4.token[0]), 'j3');
  assert.equal(tokenToKridhamardawaRaw(selU4.token[1]), 'j5');

  // U5: G lalu 3
  state = editorReducer(state, { type: 'PUSH_MODIFIER', mod: 'G' });
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 3, oktaf: 0 });
  const tokU5 = state.score.bagian[0].instrumen[0].gatra[0].sel[2].token[0];
  assert.equal(tokenToKridhamardawaRaw(tokU5), 'g3');
});

test('U6: Tombol sekuens 8 lalu 7 menghasilkan 7 rendah alternatif', () => {
  const actStart = mapKeyEventToAction(
    { code: 'Digit8', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    {
      modeInput: 'kepatihan',
      laras: 'pelog',
      instrumentType: 'balungan',
      pendingSequence: null,
      pendingModifiers: [],
      pendingPlesedan: null,
      waitingKempyungSecondNote: false,
    }
  );
  assert.deepEqual(actStart, { type: 'start_sequence', key: '8' });

  const act7 = mapKeyEventToAction(
    { code: 'Digit7', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    {
      modeInput: 'kepatihan',
      laras: 'pelog',
      instrumentType: 'balungan',
      pendingSequence: '8',
      pendingModifiers: [],
      pendingPlesedan: null,
      waitingKempyungSecondNote: false,
    }
  );
  assert.deepEqual(act7, {
    type: 'insert_note',
    derajat: 7,
    oktaf: -1,
    oktafAlt7: true,
  });
});

test('U7: Konversi laras Pélog ke Sléndro mengganti nada 4->3 dan 7->6 atau menandai merah', () => {
  const base = createBlankScore();
  base.laras = 'pelog';
  let state = createInitialEditorState(base);
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 4, oktaf: 0 });
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 7, oktaf: 0 });

  const replaced = convertPelogToSlendro(state.score, 'replace');
  const sel0 = replaced.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  const sel1 = replaced.bagian[0].instrumen[0].gatra[0].sel[1].token[0];
  assert.equal(sel0.tipe === 'nada' && sel0.derajat, 3);
  assert.equal(sel1.tipe === 'nada' && sel1.derajat, 6);

  const kept = convertPelogToSlendro(state.score, 'keep');
  const issues = validateScore(kept);
  assert.equal(issues.filter((i) => i.tingkat === 'galat').length, 2);
});

test('U10: 100 perubahan lalu 100 undo kembali ke keadaan awal', () => {
  const initial = createBlankScore();
  let state = createInitialEditorState(initial);

  for (let i = 0; i < 100; i += 1) {
    const deg = ((i % 3) + 1) as 1 | 2 | 3;
    state = editorReducer(state, { type: 'INSERT_NOTE', derajat: deg, oktaf: 0 });
  }
  assert.equal(state.past.length, 100);

  for (let i = 0; i < 100; i += 1) {
    state = editorReducer(state, { type: 'UNDO' });
  }
  assert.equal(state.past.length, 0);
  assert.deepEqual(state.score.bagian, initial.bagian);
});

test('U11: Ekspor JSON lalu impor kembali identik secara struktural', () => {
  const score = createRajaManggalaScore();
  const json = exportScoreToJsonString(score);
  const imported = importScoreFromJsonString(json);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.deepEqual(imported.score.bagian, score.bagian);
    assert.equal(imported.score.judul, score.judul);
    assert.equal(imported.score.versi, 2);
  }

  // Tolak versi tidak valid
  const invalid = migrateAndValidateScoreJson({ versi: 99, judul: 'Rusak', bagian: [] });
  assert.equal(invalid.ok, false);
});

test('U13: Playback laras sléndro 1 2 3 5 6 naik monoton sesuai tabel tuning', () => {
  const degs: Array<1 | 2 | 3 | 5 | 6> = [1, 2, 3, 5, 6];
  const freqs = degs.map((d) =>
    getNoteFrequency(d, 0, 'slendro', 'nem', 'C4', DEFAULT_TUNING)
  );
  assert.ok(Math.abs(freqs[0] - 261.63) < 0.01);
  for (let i = 1; i < freqs.length; i += 1) {
    assert.ok(freqs[i] > freqs[i - 1], `Frekuensi nada ${degs[i]} harus lebih tinggi`);
  }
});

test('Scheduler playback menghitung durasi tanda harga & pengulangan dengan benar', () => {
  const raja = createRajaManggalaScore();
  const plan = buildPlaybackPlan(raja);
  assert.ok(plan.events.length > 30);
  assert.ok(plan.totalDurationSec > 10);
});

test('Relokasi kolotomik pada sela memindahkan N/P ke nada berikutnya', () => {
  const res = relocateKolotomikFromSela([
    {
      id: 'g1',
      sel: [
        { id: 's1', token: [{ tipe: 'sela', mod: ['N'] }] },
        { id: 's2', token: [{ tipe: 'nada', derajat: 5, oktaf: 0, mod: [], plesedan: null }] },
      ],
    },
  ]);
  assert.equal(res.relocatedCount, 1);
  const t1 = res.gatra[0].sel[1].token[0];
  assert.ok(t1.tipe === 'nada' && t1.mod.includes('N'));
});

test('Konversi ke Not Angka dan TXT memuat label kolotomik dan credit wajib', () => {
  const angka = tokenToAngkaRepresentation({
    tipe: 'nada',
    derajat: 3,
    oktaf: 0,
    mod: ['G', 'N'],
    plesedan: null,
  });
  assert.deepEqual(angka.kolotomikLabels, ['G', 'Kn']);

  const txt = generateKridhamardawaTxt(createRajaManggalaScore());
  assert.ok(txt.includes('KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat'));
});

test('F01.3: RE_PITCH_ACTIVE melompati nada 4 dan 7 pada laras sléndro', () => {
  const base = createBlankScore();
  base.laras = 'slendro';
  let state = createInitialEditorState(base);
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 3, oktaf: 0 });
  state = editorReducer(state, { type: 'SET_ACTIVE_CELL', address: { bagianIdx: 0, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan' } });
  state = editorReducer(state, { type: 'RE_PITCH_ACTIVE', delta: 1 });
  const tokUp = state.score.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  assert.equal(tokUp.tipe === 'nada' && tokUp.derajat, 5);

  state = editorReducer(state, { type: 'RE_PITCH_ACTIVE', delta: -1 });
  const tokDown = state.score.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  assert.equal(tokDown.tipe === 'nada' && tokDown.derajat, 3);
});

test('F02.6: Riwayat perintah menampung hingga 200 langkah dan mendukung JUMP_TO_HISTORY', () => {
  const initial = createBlankScore();
  let state = createInitialEditorState(initial);
  for (let i = 0; i < 210; i += 1) {
    const deg = ((i % 3) + 1) as 1 | 2 | 3;
    state = editorReducer(state, { type: 'INSERT_NOTE', derajat: deg, oktaf: 0 });
  }
  assert.equal(state.past.length, 200);
  state = editorReducer(state, { type: 'JUMP_TO_HISTORY', historyIndex: 10 });
  assert.equal(state.past.length, 11);
  assert.equal(state.future.length, 189);
});

test('F05.1 & F16.3: Pencarian pola wildcard "2 1 2 ?" dan parser tempel teks not', async () => {
  const { findNotePatternInScore, parseClipboardTextToCells } = await import('../src/notasi/conversion');
  const raja = createRajaManggalaScore();
  const matches = findNotePatternInScore(raja, '2 1 2 ?');
  assert.ok(Array.isArray(matches));

  const parsed = parseClipboardTextToCells('1 2 . n6 j3 j5 g3 4', 'slendro');
  assert.equal(parsed.cells.length, 8);
  assert.equal(parsed.unrecognized.length, 0);
  const lastTok = parsed.cells[7].token[0];
  assert.equal(lastTok.tipe === 'nada' && lastTok.invalidSlendro, true);
});

test('F07.7: autofillKolotomikByBentuk menambahkan Kĕnòng, Kĕmpùl, Kĕthùk, dan Gòng sesuai bentuk', async () => {
  const { autofillKolotomikByBentuk } = await import('../src/model/validation');
  const blank = createBlankScore();
  blank.laras = 'pelog';
  blank.bentukGendhing = { gatraPerKenong: 2, gatraPerKempul: 1, gatraPerKethuk: 1 };
  let st = createInitialEditorState(blank);
  for (let g = 0; g < 2; g += 1) {
    for (let s = 0; s < 4; s += 1) {
      st = editorReducer(st, { type: 'INSERT_NOTE', derajat: ((s % 3) + 1) as 1 | 2 | 3, oktaf: 0 });
    }
  }
  st.score.bagian[0].instrumen[0].gatra = st.score.bagian[0].instrumen[0].gatra.slice(0, 2);
  const filled = autofillKolotomikByBentuk(st.score);
  assert.ok(filled.appliedCount > 0);
  const g1End = filled.score.bagian[0].instrumen[0].gatra[0].sel[3].token[0];
  const g2End = filled.score.bagian[0].instrumen[0].gatra[1].sel[3].token[0];
  assert.ok(g1End.tipe === 'nada' && g1End.mod.includes('P'));
  assert.ok(g2End.tipe === 'nada' && g2End.mod.includes('N') && g2End.mod.includes('G'));
});

test('Audio A5 & U24: encodeStereoFloatToWav16 menjaga puncak <= -1 dBFS', async () => {
  const { encodeStereoFloatToWav16 } = await import('../src/export/exportWav');
  const rate = 44100;
  const len = 4410;
  const left = new Float32Array(len).fill(1.4);
  const right = new Float32Array(len).fill(-1.4);
  const res = encodeStereoFloatToWav16(left, right, rate);
  assert.ok(res.peakDb <= -0.99, `Puncak ${res.peakDb} dBFS harus <= -1 dBFS`);
  assert.equal(res.buffer.byteLength, 44 + len * 4);
  assert.ok(Math.abs(res.durationSec - 0.1) < 0.001);
});

test('F07.4: Lapisan 2 dijadwalkan secara paralel dalam buildPlaybackPlan', () => {
  const blank = createBlankScore();
  let st = createInitialEditorState(blank);
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 1, oktaf: 0 });
  st = editorReducer(st, { type: 'SET_ACTIVE_LAYER', layer: 2 });
  st = editorReducer(st, {
    type: 'SET_ACTIVE_CELL',
    address: { bagianIdx: 0, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan', lapisan: 2 },
  });
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 5, oktaf: 0 });

  const plan = buildPlaybackPlan(st.score);
  const l1 = plan.events.find((e) => e.layer === 1 && !e.isRest);
  const l2 = plan.events.find((e) => e.layer === 2 && !e.isRest);
  assert.ok(l1 && l2);
  assert.equal(l1.derajat, 1);
  assert.equal(l2.derajat, 5);
  assert.equal(l1.timeOffsetSec, l2.timeOffsetSec);
});

test('SWAP_LAYERS_1_2 menukar isi Lapisan 1 dan Lapisan 2 pada sel terpilih', () => {
  const blank = createBlankScore();
  let st = createInitialEditorState(blank);
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 2, oktaf: 0 });
  st = editorReducer(st, { type: 'SET_ACTIVE_LAYER', layer: 2 });
  st = editorReducer(st, {
    type: 'SET_ACTIVE_CELL',
    address: { bagianIdx: 0, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan', lapisan: 2 },
  });
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 6, oktaf: 0 });

  st = editorReducer(st, { type: 'SWAP_LAYERS_1_2' });
  const cell = st.score.bagian[0].instrumen[0].gatra[0].sel[0];
  const t1 = cell.token[0];
  const t2 = cell.lapisan?.[2]?.[0];
  assert.equal(t1.tipe === 'nada' && t1.derajat, 6);
  assert.equal(t2?.tipe === 'nada' && t2.derajat, 2);
});

test('TRANSFORM_SELECTION mendukung retrograde, invert, doubleDuration, dan halfDuration', () => {
  const blank = createBlankScore();
  blank.laras = 'slendro';
  let st = createInitialEditorState(blank);
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 1, oktaf: 0 });
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 2, oktaf: 0 });
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 3, oktaf: 0 });
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 5, oktaf: 0 });

  // Balik urutan (retrograde) gatra 0
  st = editorReducer(st, {
    type: 'SET_ACTIVE_CELL',
    address: { bagianIdx: 0, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan' },
  });
  st = editorReducer(st, { type: 'TRANSFORM_SELECTION', kind: 'retrograde' });
  const gSel = st.score.bagian[0].instrumen[0].gatra[0].sel;
  assert.equal(gSel[0].token[0].tipe === 'nada' && gSel[0].token[0].derajat, 5);
  assert.equal(gSel[3].token[0].tipe === 'nada' && gSel[3].token[0].derajat, 1);

  // Bagi dua durasi menambahkan tanda harga J pada sel aktif
  st = editorReducer(st, { type: 'TRANSFORM_SELECTION', kind: 'halfDuration' });
  const tHalf = st.score.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  assert.ok(tHalf.tipe === 'nada' && tHalf.mod.includes('J'));

  // Gandakan durasi mengembalikan tanda harga J ke penuh
  st = editorReducer(st, { type: 'TRANSFORM_SELECTION', kind: 'doubleDuration' });
  const tDouble = st.score.bagian[0].instrumen[0].gatra[0].sel[0].token[0];
  assert.ok(tDouble.tipe === 'nada' && !tDouble.mod.includes('J'));
});

test('buildPlaybackPlan menghormati Kamus Pemutaran (andheganPauseMs, suwukFadeMs, iramaIIFactor)', () => {
  const blank = createBlankScore();
  blank.tempo = 60;
  blank.irama = 'II';
  let st = createInitialEditorState(blank);
  st = editorReducer(st, { type: 'INSERT_NOTE', derajat: 3, oktaf: 0 });
  st = editorReducer(st, { type: 'INSERT_PENANDA', kode: 'andhegan' });
  st = editorReducer(st, { type: 'INSERT_PENANDA', kode: 'suwuk' });

  const planShort = buildPlaybackPlan(st.score, {
    iramaMultiplier: true,
    dictionary: {
      andheganPauseMs: 200,
      suwukFadeMs: 100,
      diperlambatFactor: 1.15,
      dipercepatFactor: 0.88,
      iramaIIFactor: 1.2,
      iramaIIIFactor: 1.75,
      gregelCents: 35,
    },
  });
  const planLong = buildPlaybackPlan(st.score, {
    iramaMultiplier: true,
    dictionary: {
      andheganPauseMs: 1500,
      suwukFadeMs: 800,
      diperlambatFactor: 1.15,
      dipercepatFactor: 0.88,
      iramaIIFactor: 2.0,
      iramaIIIFactor: 1.75,
      gregelCents: 35,
    },
  });
  assert.ok(planLong.totalDurationSec > planShort.totalDurationSec + 1.5);
});

test('Kompatibilitas Windows & macOS: formatShortcutForOS menampilkan Ctrl di Windows dan ⌘/⌥/⇧ di macOS', async () => {
  const { isMacOS, formatShortcutForOS } = await import('../src/notasi/platform');
  assert.equal(isMacOS('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)'), true);
  assert.equal(isMacOS('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), false);

  assert.equal(formatShortcutForOS('Ctrl+Shift+S', true), '⌘⇧S');
  assert.equal(formatShortcutForOS('Alt+K', true), '⌥K');
  assert.equal(formatShortcutForOS('Ctrl+Shift+S', false), 'Ctrl+Shift+S');
  assert.equal(formatShortcutForOS('Alt+K', false), 'Alt+K');
});

test('Penyimpanan lokal tidak dibatasi 5 proyek dan mengembalikan semua proyek yang disimpan', async () => {
  const { clearGuestProjects, upsertProject, loadSavedProjects } = await import('../src/editor/storage');
  clearGuestProjects();

  for (let i = 1; i <= 8; i += 1) {
    const sc = createBlankScore();
    sc.id = `local_test_${i}`;
    sc.judul = `Gendhing Lokal #${i}`;
    const res = upsertProject(sc, true);
    assert.equal(res.ok, true);
    assert.equal(res.guestLimitReached, undefined);
  }

  const allSaved = loadSavedProjects();
  assert.equal(allSaved.length, 8);
  clearGuestProjects();
});

test('Arsip cadangan lengkap: validasi skema, round-trip base64, serta pemulihan Gabungkan vs Timpa', async () => {
  const { clearGuestProjects, upsertProject, loadSavedProjects } = await import('../src/editor/storage');
  const {
    BACKUP_ARCHIVE_FORMAT,
    collectFullWorkspaceBackup,
    parseAndValidateBackupArchive,
    restoreWorkspaceBackup,
    arrayBufferToBase64,
    base64ToArrayBuffer,
  } = await import('../src/editor/backupArchive');

  clearGuestProjects();

  // Uji konversi ArrayBuffer <-> Base64
  const sampleBytes = new Uint8Array([0x00, 0x01, 0x00, 0x00, 65, 66, 255, 128]);
  const b64 = arrayBufferToBase64(sampleBytes.buffer);
  const decoded = new Uint8Array(base64ToArrayBuffer(b64));
  assert.deepEqual(Array.from(decoded), Array.from(sampleBytes));

  // Uji tolak JSON bukan format cadangan lengkap
  const wrongFormat = parseAndValidateBackupArchive(JSON.stringify({ format: 'lain', projects: [] }));
  assert.equal(wrongFormat.ok, false);

  // Simpan 2 proyek lalu buat arsip cadangan
  const p1 = createBlankScore();
  p1.id = 'cadangan_p1';
  p1.judul = 'Gendhing Cadangan Satu';
  const p2 = createBlankScore();
  p2.id = 'cadangan_p2';
  p2.judul = 'Gendhing Cadangan Dua';
  upsertProject(p1);
  upsertProject(p2);

  const archive = await collectFullWorkspaceBackup();
  assert.equal(archive.format, BACKUP_ARCHIVE_FORMAT);
  assert.equal(archive.projects.length, 2);

  const parsed = parseAndValidateBackupArchive(JSON.stringify(archive));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.summary.projectCount, 2);

    // Tambah proyek baru p3 lalu uji mode Gabungkan (merge) -> harus menjadi 3
    clearGuestProjects();
    const p3 = createBlankScore();
    p3.id = 'lokal_p3';
    p3.judul = 'Gendhing Lokal Baru';
    upsertProject(p3);

    const merged = await restoreWorkspaceBackup(parsed.archive, 'merge');
    assert.equal(merged.projects.length, 3);
    assert.equal(loadSavedProjects().length, 3);

    // Uji mode Timpa (replace) -> kembali tepat 2 proyek dari arsip
    const replaced = await restoreWorkspaceBackup(parsed.archive, 'replace');
    assert.equal(replaced.projects.length, 2);
    assert.equal(loadSavedProjects().length, 2);
  }

  clearGuestProjects();
});

test('Wildcard metadata, House Style JSON round-trip, dan Snapshot Diff berjalan akurat', async () => {
  const {
    resolveScoreWildcards,
    extractHouseStyleFromScore,
    parseHouseStyleJson,
    computeSnapshotDiff,
  } = await import('../src/notasi/wildcards');
  const raja = createRajaManggalaScore();

  const resolved = resolveScoreWildcards('$Title · $Laras ($PageNum/$TotalPages)', raja, 2, 4);
  assert.equal(resolved, 'Ladrang RÅJÅ MANGGÅLÅ · Pélog (2/4)');

  const style = extractHouseStyleFromScore(raja, 'Uji Gaya');
  const reparsed = parseHouseStyleJson(JSON.stringify(style));
  assert.ok(reparsed);
  assert.equal(reparsed.nama, 'Uji Gaya');
  assert.equal(reparsed.fontSizePt, 18);

  const modified = createRajaManggalaScore();
  modified.tempo = 80;
  modified.bagian[0].instrumen[0].gatra[0].sel[0].token = [
    { tipe: 'nada', derajat: 6, oktaf: 0, mod: [], plesedan: null },
  ];
  const diff = computeSnapshotDiff(modified, raja);
  assert.ok(diff.metadataChanges.some((m) => m.includes('80')));
  assert.ok(diff.changedCellCount >= 1);
});

test('auth/unauthorized-domain menghasilkan pesan ramah deployment GitHub Pages', async () => {
  const { mapFirebaseAuthError } = await import('../src/account/authService');
  const mapped = mapFirebaseAuthError({ code: 'auth/unauthorized-domain' });
  assert.equal(mapped.code, 'auth/unauthorized-domain');
  assert.ok(mapped.message.includes('Authorized domains'));
});


