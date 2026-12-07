export type NotationMode = 'angka' | 'kepatihan' | 'ganda';
export type Laras = 'slendro' | 'pelog';
export type SlendroPathet = 'nem' | 'sanga' | 'manyura';
export type PelogPathet = 'lima' | 'nem' | 'barang' | 'bem';
export type Pathet = SlendroPathet | PelogPathet;
export type Irama = 'I' | 'II' | 'III' | '';
export type PaperSize = 'A4' | 'F4' | 'Letter';
export type PageOrientation = 'portrait' | 'landscape';
export type BarNumberMode = 'lanjut' | 'reset' | 'mati';
export type LayerNumber = 1 | 2 | 3 | 4;

export type InstrumentType =
  | 'balungan'
  | 'bonangan'
  | 'gambangan'
  | 'gendheran'
  | 'sitheran'
  | 'rebaban'
  | 'kendhangan'
  | 'vokal';

export type Degree = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Octave = -2 | -1 | 0 | 1 | 2;

export type ModifierCode =
  | 'N'   // Kĕnòng (n)
  | 'P'   // Kĕmpùl (p)
  | '='   // Kĕthùk (=)
  | '-'   // Kĕmpyang (-)
  | 'G'   // Gòng Hagĕng (g)
  | 'S0'  // Gòng Suwukan 1: ) (Shift+0)
  | 'S9'  // Gòng Suwukan 2: () (Shift+9)
  | 'SG'  // Gòng Suwukan 3: dua lengkung (Shift+G)
  | 'SJ'  // Kĕnòng Japan: ~p (Shift+=)
  | 'J'   // Tanda harga 1/2 ketukan (J)
  | 'K'   // Tanda harga 1/4 ketukan (K)
  | 'L'   // Tanda harga 1/8 ketukan (L)
  | 'U2'  // Garis bawah ganda Not Angka 1/16 ketukan (Alt+_) // ASUMSI
  | 'Z'   // Lengkung buka vokal (Z)
  | 'X'   // Garis bawah vokal (X)
  | 'C'   // Lengkung tutup vokal (C)
  | 'GR'  // Grĕgĕl (`)
  | 'JV'  // Jeda vokal (,)
  | 'KM'  // Kòsòk Maju (Shift+/)
  | 'KR'; // Kòsòk Mundùr (Shift+\)

export type PenandaCode =
  | 'suwuk'        // F -> swk
  | 'wiwitan'      // S -> ¬
  | 'andhegan'     // A -> ᵃ‾
  | 'kembali'      // O -> ⊕
  | 'diperlambat'  // D -> panah kiri
  | 'dipercepat'   // H -> panah kanan
  | 'pemisah'      // I -> garis pemisah notasi
  | 'menuju'       // Shift+, -> ⇒
  | 'menuju_alt'   // Shift+. -> ⇘
  | 'ulang_buka'   // [ -> ⟦
  | 'ulang_tutup'  // ] -> ⟧
  | 'geter';       // Shift+` -> ~

export type KendhangCode =
  | 'dlang'        // '
  | 'dhen'         // Shift+B
  | 'dhah_ageng'   // Shift+C
  | 'dhang_kalih'  // Shift+X
  | 'dhet'         // V
  | 'dlong'        // Shift+N
  | 'ket'          // Shift+K
  | 'kret'         // Shift+M
  | 'lang'         // ;
  | 'lung'         // Shift+L
  | 'tak'          // Shift+I
  | 'tong'         // Shift+O
  | 'tok'          // Shift+Z
  | 'teg'          // Shift+]
  | 'thung'        // Shift+P
  | 'tlung'        // Shift+J
  | 'trang'        // Shift+A
  | 'tlong'        // Shift+;
  | 'tlok'         // B
  | 'sut'          // Shift+S
  | 'hut'          // Shift+8
  | 'hen'          // Shift+H
  | 'ndak'         // Shift+[
  | 'ndong'        // Shift+-
  | 'ndang'        // Shift+D
  | 'ndout'        // M
  | 'ndlok'        // Shift+V
  | 'plak';        // Shift+'

export interface NoteToken {
  tipe: 'nada';
  derajat: Degree;
  oktaf: Octave;
  oktafAlt7?: boolean; // 8->7 atau 9->7 pada Kepatihan
  mod: ModifierCode[];
  plesedan: Degree | null;
  kempyung?: {
    derajat: Degree;
    oktaf: Octave;
  } | null;
  invalidSlendro?: boolean;
  kolotomikPosisi?: 'atas' | 'bawah' | 'lane'; // F03.1
  offsetX?: number; // F02.5 / F03.1
  offsetY?: number; // F02.5 / F03.1
  catatan?: string; // F03.1
}

export interface SelaToken {
  tipe: 'sela';
  mod?: ModifierCode[];
}

export interface PerpanjanganToken {
  tipe: 'perpanjangan';
  mod?: ModifierCode[];
}

export interface PenandaToken {
  tipe: 'penanda';
  kode: PenandaCode;
}

export interface KendhangToken {
  tipe: 'kendhang';
  kode: KendhangCode;
  mod?: ModifierCode[];
}

export interface TeksToken {
  tipe: 'teks';
  isi: string;
  jenis: 'staf' | 'sistem';
  tebal?: boolean;
  miring?: boolean;
  ukuranPt?: number;
  perataan?: 'kiri' | 'tengah' | 'kanan';
}

export type Token =
  | NoteToken
  | SelaToken
  | PerpanjanganToken
  | PenandaToken
  | KendhangToken
  | TeksToken;

export interface Cell {
  id: string;
  token: Token[]; // Lapisan 1 / baris utama
  tanganKiri?: Token[]; // Baris bawah untuk bonangan, gambangan, gendheran, sitheran
  lapisan?: Partial<Record<LayerNumber, Token[]>>; // F01.6: Lapisan 2–4
  lirik?: string;       // Baris cakepan untuk vokal
  jariRebab?: string;   // Baris posisi jari (a, b, c, d) untuk rebaban
  offsetX?: number;     // F02.5: Geser horizontal sel
}

export interface Gatra {
  id: string;
  sel: Cell[];
  namaTabuhan?: string; // Nama tabuhan/cengkòk di kolom kanan
  pemisahBaris?: boolean; // F07.6 System break setelah gatra ini
  pemisahHalaman?: boolean; // F07.6 Page break setelah gatra ini
  teksSistem?: string; // F09.2 System text di atas gatra
  komentar?: string; // Catatan tinjauan / komentar per gatra
}

export interface InstrumentTrack {
  id: string;
  jenis: InstrumentType;
  label?: string;
  notasiTampil?: NotationMode; // F08.1 Notasi per instrumen
  lapisanAktif?: LayerNumber; // F01.6 Lapisan 1–4 aktif
  gatra: Gatra[];
}

export interface Section {
  id: string;
  label: string;
  irama?: Irama;
  laras?: Laras;   // F07.2
  pathet?: Pathet; // F07.2
  instrumen: InstrumentTrack[];
}

export interface BentukGendhing {
  gatraPerKenong: number;
  gatraPerKempul: number;
  gatraPerKethuk: number;
}

export interface EngravingRules {
  jarakMinimumSimbol: boolean;
  cegahTabrakanLirik: boolean;
  kunciKolotomikDalamKotak: boolean;
}

export interface Score {
  id: string;
  versi: number;
  judul: string;
  pengarang: string;
  sumber: string;
  notasi: NotationMode;
  inputAktif?: 'angka' | 'kepatihan'; // ASUMSI: Untuk mode ganda
  laras: Laras;
  pathet: Pathet;
  irama: Irama;
  nadaDasar: string;
  tempo: number;
  birama: string;
  gatraPerBaris: number;
  kertas?: PaperSize; // F10.1
  orientasi?: PageOrientation; // F10.1
  marginMm?: number; // F10.1
  nomorGatra?: BarNumberMode; // F07.4
  cetakHitamPutih?: boolean; // F10.6
  jarakBarisPx?: number; // F10.2
  jarakSistemPx?: number; // F10.2
  fontSizePt?: number; // Ukuran teks not (Engraving Rules)
  gayaStaf?: string; // F10.3
  formatTerkunci?: boolean; // Lock Format (Ctrl+Shift+L)
  aturanPenulisan?: EngravingRules; // F10.5
  bentukGendhing: BentukGendhing;
  bagian: Section[];
  diperbarui?: string;
}

export interface CellAddress {
  bagianIdx: number;
  instrumenIdx: number;
  gatraIdx: number;
  selIdx: number;
  barisTangan?: 'kanan' | 'kiri';
  lapisan?: LayerNumber;
}

export interface ValidationIssue {
  id: string;
  tingkat: 'peringatan' | 'galat';
  pesan: string;
  lokasi: CellAddress;
}

export interface TuningMap {
  slendro: Record<1 | 2 | 3 | 5 | 6, number>;
  pelog: Record<Degree, number>;
}

export interface PerangkatProfile {
  id: string;
  nama: string;
  keterangan: string;
  tuning: TuningMap;
  soundMode?: 'sintesis' | 'gm-placeholder' | 'sampel-kustom';
}

export interface SelectionFilter {
  nada: boolean;
  kolotomik: boolean;
  harga: boolean;
  vokal: boolean;
  rebab: boolean;
  kendhang: boolean;
  penanda: boolean;
  lirik: boolean;
}

export interface UndoCommandEntry {
  id: string;
  type: string;
  label: string;
  timestamp: string;
  payload?: unknown;
  coalesceKey?: string;
  inverse: Score;
  after: Score;
}

export interface AudioMixerChannelState {
  volume: number;      // 0..1.2
  pan: number;         // -1..1
  mute: boolean;
  solo: boolean;
  reverbSend: number;  // 0..1
  soundProfile: string;
}

export type MixerStateMap = Record<InstrumentType, AudioMixerChannelState>;

export interface MotifItem {
  id: string;
  nama: string;
  laras: Laras;
  gatra: Gatra;
  dibuatPada: string;
}

export type EditorShortcutId =
  | 'undo'
  | 'redo'
  | 'copy'
  | 'cut'
  | 'paste'
  | 'selectAll'
  | 'playPause'
  | 'stop'
  | 'findReplace'
  | 'gotoGatra'
  | 'focusMode'
  | 'print'
  | 'save';

export type EditorShortcutMap = Record<EditorShortcutId, string>;

export interface PlaybackDictionaryConfig {
  andheganPauseMs: number;
  diperlambatFactor: number;
  dipercepatFactor: number;
  suwukFadeMs: number;
  iramaIIFactor: number;
  iramaIIIFactor: number;
  gregelCents: number;
}

export interface ScoreVersionSnapshot {
  id: string;
  scoreId: string;
  nama: string;
  dibuatPada: string;
  score: Score;
}

export interface EditorPreferences {
  notasiDefault: NotationMode;
  larasDefault: Laras;
  pathetDefault: Pathet;
  tempoDefault: number;
  kertasDefault: PaperSize;
  zoomDefault: number;
  tema: 'light' | 'dark';
  layoutKeyboard: 'US';
  kualitasAudio: 'standar' | 'tinggi';
  aktifkanSs01: boolean; // fontVerification: ss01 opsional hanya jika dipilih pengguna
  istirahatPanjangOtomatis: boolean; // F07.5
  saatMulai: 'partiturTerakhir' | 'beranda' | 'partiturKosong';
  tampilkanStatusBar: boolean;
  modeInputDurasi: 'durasiSebelumNada' | 'nadaSebelumDurasi';
  pengingatLarasBaris: boolean;
  deskTexture?: 'klasik' | 'jati' | 'slate';
  tampilkanPenandaTersembunyi?: boolean;
  kamusPemutaran: PlaybackDictionaryConfig;
  pintasan: EditorShortcutMap;
}
