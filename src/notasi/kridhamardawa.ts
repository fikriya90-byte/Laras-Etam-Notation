import { Degree, KendhangCode, ModifierCode, PenandaCode } from '../model/types';

export const KRIDHAMARDAWA_CREDIT =
  'Simbol notasi kepatihan dalam aplikasi ini menggunakan font Kridhamardawa versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Tata letak tombol dan nama simbol mengacu pada Petunjuk Teknis Font Kridhamardawa.';

// Lampiran A.1 — Tiga Oktaf Nada (hlm. 3)
export const KEPATIHAN_LOW_RAW: Record<Degree, string> = {
  1: 'q',
  2: 'w',
  3: 'e',
  4: 'r',
  5: 't',
  6: 'y',
  7: 'u',
};

export const KEPATIHAN_MID_RAW: Record<Degree, string> = {
  1: '1',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
};

export const KEPATIHAN_HIGH_RAW: Record<Degree, string> = {
  1: '!',
  2: '@',
  3: '#',
  4: '$',
  5: '%',
  6: '^',
  7: '&',
};

export const PLESEDAN_RAW: Record<Degree, string> = {
  1: 'Q',
  2: 'W',
  3: 'E',
  4: 'R',
  5: 'T',
  6: 'Y',
  7: 'U',
};

export interface ModifierMeta {
  code: ModifierCode;
  nama: string;
  tombol: string;
  rawChar: string;
  simbolTeks: string;
  kategori: 'kolotomik' | 'harga' | 'vokal' | 'rebab';
  halaman: number;
  keterangan: string;
}

export const MODIFIER_META: Record<ModifierCode, ModifierMeta> = {
  N: {
    code: 'N',
    nama: 'Kĕnòng',
    tombol: 'N',
    rawChar: 'n',
    simbolTeks: '⌒',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Di atas nada',
  },
  P: {
    code: 'P',
    nama: 'Kĕmpùl',
    tombol: 'P',
    rawChar: 'p',
    simbolTeks: '⌣',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Di atas nada',
  },
  '=': {
    code: '=',
    nama: 'Kĕthùk',
    tombol: '=',
    rawChar: '=',
    simbolTeks: '+',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Di atas nada',
  },
  '-': {
    code: '-',
    nama: 'Kĕmpyang',
    tombol: '-',
    rawChar: '-',
    simbolTeks: '–',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Di atas nada',
  },
  G: {
    code: 'G',
    nama: 'Gòng Hagĕng',
    tombol: 'G',
    rawChar: 'g',
    simbolTeks: '○',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Lingkaran besar mengitari nada',
  },
  S0: {
    code: 'S0',
    nama: 'Gòng Suwukan (1)',
    tombol: 'Shift+0',
    rawChar: ')',
    simbolTeks: ')',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Sisi kanan nada',
  },
  S9: {
    code: 'S9',
    nama: 'Gòng Suwukan (2)',
    tombol: 'Shift+9',
    rawChar: '(',
    simbolTeks: '( )',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Mengitari nada',
  },
  SG: {
    code: 'SG',
    nama: 'Gòng Suwukan (3)',
    tombol: 'Shift+G',
    rawChar: 'G',
    simbolTeks: '⌒⌣',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Dua lengkung atas-bawah mengitari nada',
  },
  SJ: {
    code: 'SJ',
    nama: 'Kĕnòng Japan',
    tombol: 'Shift+=',
    rawChar: '+',
    simbolTeks: '~ᵖ',
    kategori: 'kolotomik',
    halaman: 4,
    keterangan: 'Di atas nada',
  },
  J: {
    code: 'J',
    nama: 'Tanda Harga ½ Ketukan',
    tombol: 'J',
    rawChar: 'j',
    simbolTeks: '—',
    kategori: 'harga',
    halaman: 7,
    keterangan: 'Satu garis di atas nada (½ ketukan)',
  },
  K: {
    code: 'K',
    nama: 'Tanda Harga ¼ Ketukan',
    tombol: 'K',
    rawChar: 'k',
    simbolTeks: '═',
    kategori: 'harga',
    halaman: 7,
    keterangan: 'Dua garis di atas nada (¼ ketukan)',
  },
  L: {
    code: 'L',
    nama: 'Tanda Harga ⅛ Ketukan',
    tombol: 'L',
    rawChar: 'l',
    simbolTeks: '≡',
    kategori: 'harga',
    halaman: 7,
    keterangan: 'Tiga garis di atas nada (⅛ ketukan)',
  },
  U2: {
    code: 'U2',
    nama: 'Garis Bawah Ganda (1/16)',
    tombol: 'Alt+_',
    rawChar: 'l',
    simbolTeks: '‗',
    kategori: 'harga',
    halaman: 7,
    keterangan: 'Khusus Not Angka 1/16 ketukan (ASUMSI)',
  },
  Z: {
    code: 'Z',
    nama: 'Lengkung Buka Vokal',
    tombol: 'Z',
    rawChar: 'z',
    simbolTeks: '╰',
    kategori: 'vokal',
    halaman: 7,
    keterangan: 'Awal rentang melisma di bawah nada',
  },
  X: {
    code: 'X',
    nama: 'Garis Bawah Vokal',
    tombol: 'X',
    rawChar: 'x',
    simbolTeks: '_',
    kategori: 'vokal',
    halaman: 7,
    keterangan: 'Penghubung melisma di bawah nada',
  },
  C: {
    code: 'C',
    nama: 'Lengkung Tutup Vokal',
    tombol: 'C',
    rawChar: 'c',
    simbolTeks: '╯',
    kategori: 'vokal',
    halaman: 7,
    keterangan: 'Akhir rentang melisma di bawah nada',
  },
  GR: {
    code: 'GR',
    nama: 'Grĕgĕl',
    tombol: '`',
    rawChar: '`',
    simbolTeks: 'ʿ',
    kategori: 'vokal',
    halaman: 7,
    keterangan: 'Ornamen lengkung kecil di bawah nada',
  },
  JV: {
    code: 'JV',
    nama: 'Jeda Vokal',
    tombol: ',',
    rawChar: ',',
    simbolTeks: ',',
    kategori: 'vokal',
    halaman: 7,
    keterangan: 'Koma jeda untuk notasi vokal',
  },
  KM: {
    code: 'KM',
    nama: 'Kòsòk Maju',
    tombol: 'Shift+/',
    rawChar: '?',
    simbolTeks: '/',
    kategori: 'rebab',
    halaman: 9,
    keterangan: 'Arah gesekan rebab maju di atas nada',
  },
  KR: {
    code: 'KR',
    nama: 'Kòsòk Mundùr',
    tombol: 'Shift+\\',
    rawChar: '|',
    simbolTeks: '\\',
    kategori: 'rebab',
    halaman: 9,
    keterangan: 'Arah gesekan rebab mundùr di atas nada',
  },
};

export interface PenandaMeta {
  kode: PenandaCode;
  nama: string;
  tombol: string;
  rawChar: string;
  simbolTeks: string;
  halaman: number;
  keterangan: string;
}

export const PENANDA_META: Record<PenandaCode, PenandaMeta> = {
  suwuk: {
    kode: 'suwuk',
    nama: 'Suwùk',
    tombol: 'F',
    rawChar: 'f',
    simbolTeks: 'swk',
    halaman: 14,
    keterangan: 'Penutupan gendhing',
  },
  wiwitan: {
    kode: 'wiwitan',
    nama: 'Wiwitan',
    tombol: 'S',
    rawChar: 's',
    simbolTeks: '¬',
    halaman: 14,
    keterangan: 'Penanda awal bagian',
  },
  andhegan: {
    kode: 'andhegan',
    nama: 'Andhĕgan',
    tombol: 'A',
    rawChar: 'a',
    simbolTeks: 'ᵃ‾',
    halaman: 14,
    keterangan: 'Penanda teknik berhenti sejenak',
  },
  kembali: {
    kode: 'kembali',
    nama: 'Kembali ke Tanda',
    tombol: 'O',
    rawChar: 'o',
    simbolTeks: '⊕',
    halaman: 13,
    keterangan: 'Lompat balik ke tanda wiwitan/tanda terkait',
  },
  diperlambat: {
    kode: 'diperlambat',
    nama: 'Diperlambat',
    tombol: 'D',
    rawChar: 'd',
    simbolTeks: '⟵',
    halaman: 13,
    keterangan: 'Tempo diturunkan bertahap',
  },
  dipercepat: {
    kode: 'dipercepat',
    nama: 'Dipercepat',
    tombol: 'H',
    rawChar: 'h',
    simbolTeks: '⟶',
    halaman: 13,
    keterangan: 'Tempo dinaikkan bertahap',
  },
  pemisah: {
    kode: 'pemisah',
    nama: 'Garis Pemisah Notasi',
    tombol: 'I',
    rawChar: 'i',
    simbolTeks: '—',
    halaman: 13,
    keterangan: 'Pemisah antarnotasi instrumen (gendèr, bonang, gambang, sitèr)',
  },
  menuju: {
    kode: 'menuju',
    nama: 'Menuju ke',
    tombol: 'Shift+,',
    rawChar: '<',
    simbolTeks: '⇒',
    halaman: 13,
    keterangan: 'Penanda lompatan ke bagian tujuan',
  },
  menuju_alt: {
    kode: 'menuju_alt',
    nama: 'Menuju ke Alternatif Notasi',
    tombol: 'Shift+.',
    rawChar: '>',
    simbolTeks: '⇘',
    halaman: 13,
    keterangan: 'Penanda lompatan ke versi/alternatif notasi',
  },
  ulang_buka: {
    kode: 'ulang_buka',
    nama: 'Tanda Pengulangan Buka',
    tombol: '[',
    rawChar: '[',
    simbolTeks: '⟦',
    halaman: 14,
    keterangan: 'Awal bagian yang diulang',
  },
  ulang_tutup: {
    kode: 'ulang_tutup',
    nama: 'Tanda Pengulangan Tutup',
    tombol: ']',
    rawChar: ']',
    simbolTeks: '⟧',
    halaman: 14,
    keterangan: 'Akhir bagian yang diulang',
  },
  geter: {
    kode: 'geter',
    nama: 'Gĕtĕr / Nitìr',
    tombol: 'Shift+`',
    rawChar: '~',
    simbolTeks: '~',
    halaman: 14,
    keterangan: 'Gĕtĕr atau nitìr',
  },
};

export interface KendhangMeta {
  kode: KendhangCode;
  nama: string;
  tombol: string;
  rawChar: string;
  simbolTeks: string;
  halaman: number;
}

// Lampiran A.6 — 28 Simbol Kĕndhang (hlm. 12–13)
export const KENDHANG_META: Record<KendhangCode, KendhangMeta> = {
  dlang: { kode: 'dlang', nama: 'Dlang / Blang', tombol: "'", rawChar: "'", simbolTeks: 'ꦨ', halaman: 12 },
  dhen: { kode: 'dhen', nama: 'Dhĕn', tombol: 'Shift+B', rawChar: 'B', simbolTeks: 'ɓ', halaman: 12 },
  dhah_ageng: { kode: 'dhah_ageng', nama: 'Dhah (Kĕndhang Agĕng)', tombol: 'Shift+C', rawChar: 'C', simbolTeks: 'β', halaman: 12 },
  dhang_kalih: { kode: 'dhang_kalih', nama: 'Dhang / Dhah (Kĕndhang Kalìh)', tombol: 'Shift+X', rawChar: 'X', simbolTeks: 'ß', halaman: 12 },
  dhet: { kode: 'dhet', nama: 'Dhĕt', tombol: 'V', rawChar: 'v', simbolTeks: 'ƅ', halaman: 12 },
  dlong: { kode: 'dlong', nama: 'Dlòng', tombol: 'Shift+N', rawChar: 'N', simbolTeks: 'ꦯ', halaman: 12 },
  ket: { kode: 'ket', nama: 'Kĕt', tombol: 'Shift+K', rawChar: 'K', simbolTeks: 'k', halaman: 12 },
  kret: { kode: 'kret', nama: 'Krĕt', tombol: 'Shift+M', rawChar: 'M', simbolTeks: 'k̄', halaman: 12 },
  lang: { kode: 'lang', nama: 'Lang', tombol: ';', rawChar: ';', simbolTeks: 'L', halaman: 12 },
  lung: { kode: 'lung', nama: 'Lung', tombol: 'Shift+L', rawChar: 'L', simbolTeks: 'ℓ', halaman: 12 },
  tak: { kode: 'tak', nama: 'Tak', tombol: 'Shift+I', rawChar: 'I', simbolTeks: 't', halaman: 12 },
  tong: { kode: 'tong', nama: 'Tòng', tombol: 'Shift+O', rawChar: 'O', simbolTeks: 'o', halaman: 12 },
  tok: { kode: 'tok', nama: 'Tòk', tombol: 'Shift+Z', rawChar: 'Z', simbolTeks: '•', halaman: 12 },
  teg: { kode: 'teg', nama: 'Tĕg', tombol: 'Shift+]', rawChar: '}', simbolTeks: 'I', halaman: 12 },
  thung: { kode: 'thung', nama: 'Thung', tombol: 'Shift+P', rawChar: 'P', simbolTeks: 'P', halaman: 12 },
  tlung: { kode: 'tlung', nama: 'Tlung / Trung', tombol: 'Shift+J', rawChar: 'J', simbolTeks: 'ŧ', halaman: 12 },
  trang: { kode: 'trang', nama: 'Trang / Tlang', tombol: 'Shift+A', rawChar: 'A', simbolTeks: 'tᵖ', halaman: 12 },
  tlong: { kode: 'tlong', nama: 'Tlòng / Tròng', tombol: 'Shift+;', rawChar: ':', simbolTeks: 'P₀', halaman: 12 },
  tlok: { kode: 'tlok', nama: 'Tlòk', tombol: 'B', rawChar: 'b', simbolTeks: 'k̇', halaman: 13 },
  sut: { kode: 'sut', nama: 'Sut', tombol: 'Shift+S', rawChar: 'S', simbolTeks: 'p', halaman: 13 },
  hut: { kode: 'hut', nama: 'Hut', tombol: 'Shift+8', rawChar: '*', simbolTeks: 'k', halaman: 13 },
  hen: { kode: 'hen', nama: 'Hĕn', tombol: 'Shift+H', rawChar: 'H', simbolTeks: 'h', halaman: 13 },
  ndak: { kode: 'ndak', nama: 'Ndak / Ndag', tombol: 'Shift+[', rawChar: '{', simbolTeks: 'd', halaman: 13 },
  ndong: { kode: 'ndong', nama: 'Ndòng', tombol: 'Shift+-', rawChar: '_', simbolTeks: 'b', halaman: 13 },
  ndang: { kode: 'ndang', nama: 'Ndang', tombol: 'Shift+D', rawChar: 'D', simbolTeks: 'd', halaman: 13 },
  ndout: { kode: 'ndout', nama: 'Ndòut / Ndòt', tombol: 'M', rawChar: 'm', simbolTeks: 'k', halaman: 13 },
  ndlok: { kode: 'ndlok', nama: 'Dlòng / Ndlòk', tombol: 'Shift+V', rawChar: 'V', simbolTeks: 'b', halaman: 13 },
  plak: { kode: 'plak', nama: 'Plak', tombol: "Shift+'", rawChar: '"', simbolTeks: 'R', halaman: 13 },
};
