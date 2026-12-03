# Prompt Lengkap: Aplikasi Penulisan Partitur Not Angka dan Kepatihan Jawa

| Item | Keterangan |
|---|---|
| Tujuan | Aplikasi web untuk menulis, memutar, dan mencetak partitur not angka dan kepatihan Jawa (sléndro dan pélog) |
| Platform pembuatan | Google AI Studio (React + TypeScript) |
| Bahasa antarmuka | Bahasa Indonesia, istilah Jawa dipertahankan |
| Acuan simbol | Petunjuk Teknis Font Kridhamardawa v1.0 (Lampiran A) |
| Versi dokumen | 2.0, 2 Desember 2026 |

> **Credit wajib.** Simbol kepatihan dalam dokumen dan aplikasi ini bersumber dari font **Kridhamardawa** versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Credit harus tampil di aplikasi, di hasil ekspor, dan di README. Lihat Bagian 15.

---

## Cara memakai dokumen ini

1. Tempel isi dokumen mulai dari **Bagian 1** sampai **Bagian 18** ke prompt Google AI Studio. Jika terlalu panjang, kirim bertahap: Bagian 1 sampai 6 dulu, lalu Bagian 7 sampai 12, lalu Bagian 13 sampai 18 dan lampiran.
2. Lampirkan file font asli: `kridhamardawa-regular.ttf` dan `kridhamardawa-bold.ttf`. Pastikan file yang dilampirkan adalah font sungguhan, bukan file metadata.
3. Simbol tambahan dari pengguna akan dimasukkan ke **Lampiran B**. Jika isinya bertentangan dengan Lampiran A, pakai Lampiran B dan tulis perbedaannya sebagai `ASUMSI` di kode.

---

## Bagian 1. Ringkasan

Buat aplikasi web single-page untuk menulis, memutar, dan mencetak partitur. Pengalaman penggunanya meniru MuseScore dan Avid Sibelius: ada palet, input keyboard, seleksi, salin dan tempel, undo dan redo, serta playback. Bedanya, sistem notasinya adalah **not angka** dan **kepatihan Jawa** (sléndro dan pélog), bukan notasi balok.

Setiap partitur punya pilihan notasi:
- **Not Angka**: notasi angka Indonesia.
- **Kepatihan**: notasi kepatihan Jawa lengkap dengan simbol kolotomik, tanda harga, plèsèdan, dan simbol instrumen.
- **Ganda**: dua notasi ditampilkan berdampingan untuk isi yang sama.

---

## Bagian 2. Pengguna dan tujuan

- **Guru dan siswa** seni karawitan, seni tari, dan seni teater yang belajar membaca dan menulis notasi kepatihan.
- **Musisi karawitan** yang butuh transkripsi cepat dan cetak siap pakai.
- **Peneliti dan pengkaji budaya** yang mendokumentasikan gendhing atau bentuk tabuhan.

Prioritas desain:
1. Mudah dipakai pemula dalam lima menit pertama.
2. Lengkap untuk kebutuhan notasi kepatihan yang sebenarnya.
3. Hasil cetak rapi dan benar secara tipografi.

---

## Bagian 3. Ruang lingkup

### 3.1 Fitur inti (kerjakan lebih dulu)

- Pilihan notasi per partitur: Not Angka, Kepatihan, Ganda.
- Header partitur: judul, pengarang atau sumber, laras, pathet, irama, tempo, birama, nada dasar (untuk angka 1), jumlah gatra per baris.
- Editor input keyboard dan palet klik, sesuai Bagian 8 dan 10.
- Struktur gatra 4 ketukan dengan pembatas gatra yang jelas.
- Balungan sebagai baris utama.
- Penanda gong, kenong, kempul, dan kethuk sebagai simbol di atas nada balungan.
- Playback dengan kontrol play, stop, loop, dan tempo, serta sorotan sel yang sedang berbunyi.
- Simpan dan muat proyek (localStorage dan file `.json`).
- Ekspor PDF siap cetak, dan teks `.txt`.
- Panel bantuan berisi daftar simbol, tombol, dan credit.

### 3.2 Fitur lanjutan (opsional, tandai di kode dengan komentar `OPSIONAL`)

- Multi-instrumen: bonangan, gambangan, gendèran, sitèran, rebaban, kendhangan, dan vokal koor, masing-masing sebagai bagian terpisah (Bagian 7.4).
- Baris lirik (cakepan) di bawah nada (Bagian 7.5).
- Lane kolotomik terpisah di atas atau di bawah balungan, sebagai alternatif dari simbol yang menempel pada nada.
- Transposisi satu derajat dalam laras yang sama.
- Ekspor MIDI dan PNG.
- Dark mode.

---

## Bagian 4. Glosarium istilah

Gunakan istilah ini untuk label antarmuka dan dokumentasi. Tulis ejaan Jawa sesuai sumber.

| Istilah | Arti singkat |
|---|---|
| Notasi angka (not angka) | Notasi nada memakai angka 1 sampai 7 |
| Kepatihan | Sistem notasi Jawa dengan angka, simbol kolotomik, dan tanda harga |
| Laras | Tangga nada. Sléndro memakai 5 nada, pélog memakai 7 nada |
| Pathet | Wilayah tonal dalam laras yang menentukan nada dasar dan fungsi tangga nada. Sléndro: Nem, Sanga, Manyura. Pélog: Lima, Nem, Barang, Bem |
| Irama | Tingkat kerapatan gerak balungan. Irama I, II, III |
| Gendhing | Komposisi karawitan |
| Ladrang, Ketawang, Lancaran | Bentuk gendhing menurut panjang gongan |
| Balungan | Melodi pokok (kerangka) gendhing |
| Gatra | Satuan 4 ketukan |
| Gongan | Satu siklus lengkap yang ditutup gong |
| Kenong, kempul, kethuk, gong | Instrumen kolotomik, pembagi bentuk gendhing |
| Bonang, gambang, gendèr, sitèr, rebab | Instrumen pengisi atau pembawa balungan (garap) |
| Plèsèdan | Nada alternatif pada kenong dan kempul, ditulis sebagai angka kecil di atas |
| Kempyung, gembyung, gembyang | Teknik tabuhan dua nada pada bonang atau gambang |
| Tabuhan, nama tabuhan | Pola pukulan instrumen, misalnya mipil, nglagu, gembyung |
| Ngelik | Bagian gendhing dengan balungan yang lebih rapat dan tinggi |
| Dados, Umpak, Buka, Jineman, Sekar | Bagian bentuk gendhing dan vokal |
| Suwuk | Penutupan gendhing |
| Wiwitan | Penanda awal bagian |
| Cakepan | Teks lirik vokal |
| Sindhenan, gerong | Vokal solo dan koor |
| Ulu, sela | Ketukan tanpa nada (istirahat) |
| Tanda harga | Penanda durasi nada (setengah, seperempat, seperdelapan ketukan) |
| Suwuk, grĕgĕl, andhĕgan | Ornamen dan penanda teknik |

---

## Bagian 5. Arsitektur teknis

### 5.1 Stack

- React 18 atau lebih baru, TypeScript dengan mode `strict`, Vite, Tailwind CSS.
- State: `useReducer` atau Zustand. Undo dan redo memakai tumpukan snapshot dengan batas 100 langkah.
- Audio: Web Audio API. Tone.js boleh dipakai bila lebih mudah.
- Penyimpanan: localStorage dengan debounce 2 detik untuk auto-save. Impor dan ekspor `.json`.
- Font: tempatkan file font di `/public/fonts/` dan daftarkan dengan `@font-face`.
- Ekspor PDF: gunakan `window.print()` dengan CSS `@media print`. Dengan cara ini font ikut tertanam di hasil cetak. Jangan memakai jsPDF untuk notasi berbasis font karena posisi simbol gabungan akan rusak.

### 5.2 Struktur folder yang disarankan

```
src/
  model/          tipe data, validasi, migrasi versi JSON
  notasi/         konversi angka <-> kepatihan, pemetaan tombol, aturan laras
  editor/         reducer, perintah undo/redo, seleksi, palet
  playback/       sintesis, tabel tuning, penjadwalan sel
  render/         komponen tampilan partitur (angka, kepatihan, ganda)
  export/         PDF (print), TXT, JSON
  ui/             header, palet, panel bantuan, dialog
public/fonts/     kridhamardawa-regular.ttf, kridhamardawa-bold.ttf
```

### 5.3 Prinsip

- Model data menyimpan **simbol logis** (derajat, oktaf, modifier), bukan karakter tampilan. Karakter font dihasilkan oleh renderer.
- Semua fungsi konversi dan validasi berada di `notasi/` dan dapat diuji tanpa UI.
- Setiap file ekspor dan impor membawa nomor versi.

---

## Bagian 6. Model data

### 6.1 Proyek (`Score`)

```json
{
  "versi": 2,
  "judul": "Ladrang Contoh",
  "pengarang": "",
  "sumber": "",
  "notasi": "kepatihan",
  "laras": "pelog",
  "pathet": "nem",
  "irama": "I",
  "nadaDasar": "C4",
  "tempo": 60,
  "birama": "4/4",
  "gatraPerBaris": 4,
  "bentukGendhing": {
    "gatraPerKenong": 4,
    "gatraPerKempul": 2,
    "gatraPerKethuk": 1
  },
  "bagian": [
    {
      "label": "Buka",
      "instrumen": [
        {
          "jenis": "balungan",
          "gatra": [ { "token": [] } ]
        }
      ]
    }
  ]
}
```

Nilai yang diizinkan:
- `notasi`: `"angka"`, `"kepatihan"`, `"ganda"`
- `laras`: `"slendro"`, `"pelog"`
- `pathet` untuk sléndro: `"nem"`, `"sanga"`, `"manyura"`
- `pathet` untuk pélog: `"lima"`, `"nem"`, `"barang"`, `"bem"`
- `irama`: `"I"`, `"II"`, `"III"`, atau kosong
- `jenis` instrumen: `"balungan"`, `"bonangan"`, `"gambangan"`, `"gendheran"`, `"sitheran"`, `"rebaban"`, `"kendhangan"`, `"vokal"`

### 6.2 Token

Setiap sel dalam gatra berisi daftar token. Token dibagi menjadi tiga jenis:

```json
{ "tipe": "nada", "derajat": 6, "oktaf": 0, "mod": ["N"], "plesedan": null }
{ "tipe": "nada", "derajat": 3, "oktaf": 0, "mod": ["G", "J"], "plesedan": null }
{ "tipe": "nada", "derajat": 5, "oktaf": -1, "mod": ["N", "P"], "plesedan": 6 }
{ "tipe": "sela" }
{ "tipe": "penanda", "kode": "suwuk" }
```

Aturan:
- `derajat`: 1 sampai 7.
- `oktaf`: untuk kepatihan -1, 0, atau +1. Untuk not angka -2 sampai +2 (satu titik untuk satu oktaf, dua titik untuk dua oktaf).
- `mod`: daftar modifier yang ditulis sebelum nada, sesuai Bagian 7.2. Urutan dalam array mengikuti urutan penulisan.
- `plesedan`: angka 1 sampai 7 atau `null`. Hanya berlaku bila `mod` berisi `N` atau `P`.
- `tipe: "sela"` adalah ketukan tanpa nada. Dalam kepatihan tampil sebagai `•`.
- `tipe: "penanda"` untuk simbol struktur dan teknik (suwuk, wiwitan, andhegan, pengulangan, dan sejenisnya).
- Batas gatra dan batas baris tidak disimpan sebagai token. Keduanya dihitung dari indeks gatra dan `gatraPerBaris`.

### 6.3 Validasi (wajib)

- Sléndro tidak boleh berisi derajat 4 atau 7. Jika ada, tampilkan peringatan dan jangan menyimpan nada itu.
- Jumlah ketukan per gatra harus 4. Ketukan dihitung dari nada biasa (1 ketukan), tanda harga J (½), K (¼), L (⅛), dan sela (1). Jika tidak tepat 4, tampilkan peringatan kuning. Jangan memblokir penyimpanan.
- Simbol kolotomik hanya boleh menempel pada nada. Jika dipasang pada sela, pindahkan ke nada berikutnya dan beri peringatan.

---

## Bagian 7. Sistem notasi

### 7.1 Not Angka

- Nada 1 sampai 7 setara dengan do, re, mi, fa, sol, la, si.
- Header menampilkan tangga nada, misalnya `1 = C`, lalu birama dan tempo.
- Oktaf: titik di atas nada berarti satu oktaf naik, titik di bawah berarti satu oktaf turun. Dua titik berarti dua oktaf.
- Perpanjangan: tanda hubung `-` untuk setiap ketukan tambahan.
- Durasi lebih pendek: garis bawah tunggal untuk 1/8 ketukan, garis bawah ganda untuk 1/16 ketukan. `ASUMSI`: ini konvensi umum not angka Indonesia. Tidak ada di sumber kepatihan.
- Istirahat ditulis `0`. `ASUMSI`: konvensi not angka.
- Tampilkan dengan font sans biasa (misalnya Inter atau Noto Sans). Titik di atas memakai karakter gabung U+0307, dan titik di bawah memakai U+0323. Font Kridhamardawa tidak dipakai di mode ini.

### 7.2 Kepatihan Jawa

Kepatihan memakai font Kridhamardawa. Tombol dan karakter mengikuti Lampiran A.

#### 7.2.1 Laras dan nada

| Laras | Nada yang tersedia | Pathet yang tersedia |
|---|---|---|
| Sléndro | 1, 2, 3, 5, 6 (5 nada) | Nem, Sanga, Manyura |
| Pélog | 1, 2, 3, 4, 5, 6, 7 (7 nada) | Lima, Nem, Barang, Bem |

- Contoh pathet di sumber: Pélog Nem, Pélog Barang, Sléndro Sanga, Sléndro Manyura, dan Sléndro Nem. Pathet Lima dan Bem tidak ada di sumber. `ASUMSI`: tetap disediakan sesuai pengetahuan umum.
- Sléndro: nada 4 dan 7 tidak bisa dimasukkan. Tombol 4 dan 7 ditolak dengan pesan: "Nada 4 tidak ada di laras sléndro."
- Jika laras diganti dan partitur sudah berisi nada yang tidak tersedia, tampilkan dialog: jumlah nada yang bermasalah, dan tawaran "ganti ke derajat terdekat" (lihat 7.6).

#### 7.2.2 Pathet

- Pathet dipilih di header dan tampil di judul partitur, misalnya "Laras Pélog Pathet Nem".
- Pathet tidak mengubah derajat nada yang ditulis. Pathet hanya metadata dan memengaruhi tuning di playback (Bagian 11).

#### 7.2.3 Gatra dan ketukan

- Satu gatra berisi 4 ketukan.
- Nada tanpa tanda harga = 1 ketukan.
- Tanda harga J membuat nada setengah ketukan. K membuat seperempat, L membuat seperdelapan (lihat 7.2.7).
- Sela `•` adalah ketukan kosong = 1 ketukan.
- Perpanjangan dalam kepatihan ditulis dengan mengulang nada atau dengan sela `•`. Sumber tidak menyebut simbol perpanjangan khusus. `ASUMSI`: tombol `-` di mode kepatihan dipakai untuk kempyang (lihat 7.2.5), sehingga tidak dipakai sebagai perpanjangan.
- Pembatas gatra ditampilkan sebagai spasi lebar atau garis tipis di antara gatra. Jangan menulis karakter pembatas ke dalam teks font.

#### 7.2.4 Balungan

- Balungan adalah baris utama. Setiap gatra ditulis dalam satu baris.
- Gatra per baris diatur di header. Default 4 gatra per baris.
- Label bagian ditampilkan di sisi kiri bagian. Daftar label dari sumber: Buka, Umpak, Dados, Ngelik, Jineman, Transisi, Kebar, Pangkat Dhawah, Suwuk, Ngelik 5, Sekar Tengahan.
- Irama (I, II, III) tampil di header dan pada setiap bagian yang berganti irama.

#### 7.2.5 Simbol kolotomik (penanda instrumen)

Kolotomik ditulis sebelum nada yang dimaksud. Tombol dan simbol lengkap ada di Lampiran A.2.

| Nama | Simbol | Tombol | Posisi tampilan |
|---|---|---|---|
| Kĕnòng | ⌒ | N | Di atas nada |
| Kĕmpùl | ⌣ | P | Di atas nada |
| Kĕmpùl Kĕnòng | ⌒ dan ⌣ digabung | N lalu P | Di atas nada |
| Kĕthùk | + | = | Di atas nada |
| Kĕmpyang | – | - | Di atas nada |
| Gòng Hagĕng | Lingkaran besar mengitari nada | G | Mengitari nada |
| Gòng Suwukan | ")", "( )", atau dua lengkung | Shift+0, Shift+9, Shift+G | Sisi kanan atau mengitari nada |
| Kĕnòng Japan | ~ dengan superskrip p | Shift+= | Di atas nada |

Catatan:
- Tombol `-` pada mode kepatihan adalah kempyang. Ini berbeda dengan tanda hubung perpanjangan di not angka.
- Gong (gòng hagĕng) dan kenong menentukan bentuk gendhing. Aplikasi boleh menampilkan kolotomik sebagai lane terpisah di atas atau di bawah balungan (opsional).
- Bentuk gendhing diatur di header: `gatraPerKenong`, `gatraPerKempul`, `gatraPerKethuk`. Pada playback, instrumen ini dibunyikan sesuai bentuk tersebut. `ASUMSI`: default kenong tiap 4 gatra, kempul tiap 2 gatra, kethuk tiap 1 gatra. Pengguna boleh mengubahnya.

#### 7.2.6 Plèsèdan (nada alternatif kenong dan kempul)

- Plèsèdan adalah angka kecil 1 sampai 7 yang tampil sebagai superskrip di sisi kanan atas kenong atau kempul.
- Tombol plèsèdan: Shift+Q (1), Shift+W (2), Shift+E (3), Shift+R (4), Shift+T (5), Shift+Y (6), Shift+U (7).
- Urutan penulisan: `N` atau `P`, lalu tombol plèsèdan, lalu nada. Lihat Lampiran C untuk satu catatan verifikasi pada contoh di sumber.
- Render superskrip dengan ukuran 55 sampai 65 persen dari ukuran nada, dan aktifkan stylistic set 2 (lihat Bagian 9).

#### 7.2.7 Tanda harga dan notasi vokal

- **Tanda harga** adalah garis di atas nada. Satu garis (J) = setengah ketukan. Dua garis (K) = seperempat ketukan. Tiga garis (L) = seperdelapan ketukan.
- Contoh dari sumber: `[J][3][5]` menghasilkan "35" dengan garis di atas keduanya. `[J][2][K][.][1]` menghasilkan "2•1" dengan garis tunggal di atas 2 dan garis ganda di atas 1.
- **Lengkung buka (Z)** dan **lengkung tutup (C)** menandai rentang melisma. Z ditulis sebelum nada pertama, C ditulis sebelum nada terakhir rentang. `ASUMSI` berdasarkan contoh "2321" di sumber.
- **Garis bawah (X)** dipakai untuk menggabungkan nada pada notasi vokal, misalnya di sela nada.
- **Grĕgĕl** (tombol `` ` ``) dan **jeda untuk notasi vokal** (tombol `,`) adalah tanda di bawah nada.
- Aktifkan ligature agar notasi di bawah tanda harga mengecil dan area cetak lebih hemat. Lihat Bagian 9.

#### 7.2.8 Kempyung, gembyung, dan gembyang

- Kempyung dan gembyung ditulis dengan urutan: nada pertama, garis miring `/`, nada kedua. Contoh: `2/5`.
- Garis miring biasa (tombol `/`) dipakai sebagai pemisah. Jangan tertukar dengan kòsòk maju (Shift+/).
- Rendering memakai stylistic set 2 sehingga tampil sebagai pecahan bertumpuk (²⁄₅).
- Nama tabuhan (mipil, nglagu, gembyung, kempyung, gembyang, gètèran, sekaran, mrambat, lamba, nguthik) boleh ditulis sebagai teks kecil di kolom kanan pada notasi bonangan. Lihat Bagian 7.4.

#### 7.2.9 Penanda struktur dan teknik

| Penanda | Tombol | Fungsi |
|---|---|---|
| Suwuk | F | Penutupan (tampil sebagai "swk") |
| Wiwitan | S | Penanda awal |
| Andhĕgan | A | Penanda teknik |
| Kembali ke tanda | O | Lompat balik ke tanda |
| Diperlambat | D | Tempo turun (panah kiri panjang di bawah) |
| Dipercepat | H | Tempo naik (panah kanan panjang di bawah) |
| Garis pemisah notasi | I | Pemisah antarnotasi instrumen (gendèr, bonang, gambang, sitèr) |
| Menuju ke | Shift+, | Penanda lompatan (⇒) |
| Menuju ke alternatif notasi | Shift+. | Penanda lompatan ke versi lain (⇘) |
| Tanda pengulangan buka | `[` | Awal bagian diulang |
| Tanda pengulangan tutup | `]` | Akhir bagian diulang |

Playback harus mengikuti penanda struktur ini (lihat Bagian 11).

### 7.3 Mode Ganda

- Mode Ganda menampilkan dua baris notasi berdampingan: not angka di atas, kepatihan di bawah, untuk isi yang sama.
- `ASUMSI`: input dilakukan pada satu notasi aktif (pilih di header), dan baris lainnya mengikuti secara otomatis. Kedua baris berasal dari daftar token yang sama.
- Simbol kepatihan yang tidak punya padanan di not angka (kolotomik, tanda harga, vokal) tidak ditampilkan di baris angka. Sebagai gantinya, tampilkan label teks kecil. `ASUMSI`: Kn untuk kenong, Kp untuk kempul, Kt untuk kethuk, G untuk gong.
- Saat berpindah dari Kepatihan ke Ganda, tidak ada data yang hilang karena model datanya sama.

### 7.4 Jenis notasi per instrumen

Setiap bagian dapat berisi beberapa instrumen. Setiap instrumen memakai salah satu jenis berikut:

**a. Balungan**
- Satu baris nada, gatra 4 ketukan. Lihat 7.2.3 dan 7.2.4.

**b. Bonangan, gambangan, gendèran, dan sitèran (dua baris tangan)**
- Baris atas ditabuh tangan kanan, baris bawah ditabuh tangan kiri. Garis di tengah memisahkan keduanya.
- Pada bonangan dan sitèran, titik di atas nada menunjukkan wilayah pencon brunjung atau lanang. Titik di bawah nada menunjukkan wilayah pencon dhempok atau wadon. Sumber: hlm. 27.
- Pada gambangan, angka di atas garis adalah tangan kanan dan angka di bawah garis adalah tangan kiri. Sumber: hlm. 34 dan 37.
- Setiap baris memiliki 4 kolom, satu per ketukan.
- Kolom kanan memuat nama tabuhan (lihat 7.2.8).
- Gunakan `I` (garis pemisah) untuk memisahkan notasi antarinstrumen dalam satu bagian.

**c. Rebaban**
- Baris atas: kòsòk maju (Shift+/) dan kòsòk mundùr (Shift+\).
- Baris tengah: nada balungan.
- Baris bawah: posisi jari dengan huruf `a`, `b`, `c`, `d`. Sumber: hlm. 26.

**d. Kendhangan**
- Gunakan simbol kendhang di Lampiran A.6 dengan tombol masing-masing. Sumber: hlm. 12 dan 13.
- Tampilkan sebagai baris teks dengan satu kolom per ketukan.

**e. Vokal dan koor**
- Baris atas: nada.
- Baris bawah: cakepan (lihat 7.5).
- Gunakan tanda harga dan notasi vokal (Lampiran A.4).

**f. Sitèran dan gendèran**
- Mengikuti pola bonangan (b), dengan label Buka atau Umpak di kolom kiri.

### 7.5 Lirik (cakepan)

- Lirik ditulis di baris bawah nada vokal.
- Pemisah suku kata: tanda hubung `-`. Contoh: "Sa - li - sìr ki - dung".
- Melisma (satu suku kata untuk banyak nada): garis panjang di bawah nada, sejajar dengan kolom nada.
- Lirik harus rata kiri dengan nada yang memegangnya. Jika satu suku kata lebih panjang dari kolom nada, lebarkan kolom, jangan memotong teks.

### 7.6 Konversi antarnotasi dan validasi laras

**Angka ke kepatihan:**
- Derajat dan oktaf sama. Nada tidak berubah.
- `0` (istirahat) menjadi `•`.
- `-` (perpanjangan) menjadi nada yang diulang atau `•`. `ASUMSI`.
- Oktaf: titik di atas menjadi tombol Shift dan angka. Titik di bawah menjadi tombol huruf (Q sampai U). Lihat Lampiran A.1.

**Kepatihan ke angka:**
- Kolotomik, tanda harga, vokal, dan penanda teknik ditampilkan sebagai label teks, lihat 7.3.
- Plèsèdan ditampilkan sebagai superskrip angka.

**Ganti laras:**
- Jika ada nada yang tidak tersedia di laras baru, tampilkan daftar nada tersebut dan tawarkan penggantian ke derajat terdekat berdasarkan tabel tuning di Bagian 11.
- Pengguna boleh memilih untuk membiarkan nada itu. Nada yang dibiarkan ditandai merah.

---

## Bagian 8. Input keyboard

### 8.1 Prinsip umum

- Gunakan `event.code` (posisi fisik tombol), bukan `event.key`. Dengan cara ini Shift+1 tetap terbaca sebagai tombol "1 dengan Shift", meskipun karakter yang dihasilkan adalah `!`.
- Layout yang diasumsikan adalah US. `ASUMSI`: sumber memakai tata letak yang mirip US. Jika pengguna memakai layout lain, tampilkan pilihan layout di pengaturan.
- Cegah perilaku default browser saat tombol editor ditekan.
- Matikan kapitalisasi otomatis dan pergantian teks otomatis pada kolom input. Sumber (hlm. 3 dan 17 sampai 18) menjelaskan bahwa autocorrect Word bisa mengubah notasi oktaf rendah.

### 8.2 Mode Not Angka

| Tombol | Hasil |
|---|---|
| 1 sampai 7 | Nada derajat 1 sampai 7, oktaf tengah |
| `'` (apostrof) | Naik satu oktaf untuk nada aktif |
| `,` (koma) | Turun satu oktaf untuk nada aktif |
| `-` | Perpanjangan satu ketukan |
| `0` | Istirahat |
| `_` (Shift+-) | Garis bawah tunggal (1/8). `ASUMSI` |
| Alt+_ | Garis bawah ganda (1/16). `ASUMSI` |

### 8.3 Mode Kepatihan (ikuti font)

Tombol di mode ini mengikuti font Kridhamardawa. Daftar lengkap ada di Lampiran A.

| Tombol | Hasil |
|---|---|
| 1 sampai 7 | Nada tengah (sesuai laras) |
| Shift+1 sampai Shift+7 | Nada tinggi |
| Q, W, E, R, T, Y, U | Nada rendah (1 sampai 7) |
| `.` | Sela `•` |
| `8` lalu `7` | Nada 7 rendah alternatif |
| `9` lalu `7` | Nada 7 tinggi alternatif |
| N, P, G, `=`, `-` | Kolotomik (Lampiran A.2) |
| Shift+Q sampai Shift+U | Plèsèdan 1 sampai 7 |
| J, K, L | Tanda harga |
| Z, X, C | Lengkung dan garis bawah vokal |
| `` ` `` | Grĕgĕl |
| `,` | Jeda untuk notasi vokal |
| `/` | Pemisah kempyung |
| Shift+/ | Kòsòk maju |
| Shift+\ | Kòsòk mundùr |
| Tombol lain | Lihat Lampiran A.6 dan A.7 |

**Peringatan:** di mode kepatihan, tombol `'` dan `,` tidak dipakai sebagai oktaf. Tombol itu dipakai font untuk Dlang atau Blang dan jeda vokal. Ini berbeda dengan mode not angka.

### 8.4 Tombol dua langkah (sequence)

- Tombol `8` dan `9` menunggu tombol berikutnya selama 800 ms. Jika tombol berikutnya `7`, hasilnya nada 7 alternatif. Jika tidak, `8` atau `9` dibatalkan.
- Tampilkan indikator kecil "menunggu tombol berikutnya" selama menunggu.

### 8.5 Modifier (prefix)

- Modifier seperti N, P, G, J, K, L, Z, X, C, dan simbol lain ditulis sebelum nada.
- Tekan modifier, lalu tekan nada. Modifier menempel pada nada berikutnya.
- Beberapa modifier boleh digabung sebelum satu nada. Contoh: `N`, `P`, `5` menghasilkan kempul-kenong pada nada 5.
- Jika modifier ditekan lalu tombol editor lain (misalnya Backspace), modifier yang belum selesai dibatalkan.

### 8.6 Tombol editor umum

| Tombol | Fungsi |
|---|---|
| Panah kiri, kanan, atas, bawah | Pindah sel |
| Spasi | Pindah ke sel berikutnya tanpa mengisi |
| Enter | Mulai baris baru (gatra berikutnya di baris baru) |
| Tab | Sisipkan pembatas gatra |
| Backspace | Hapus token di sel aktif |
| Delete | Hapus seleksi |
| Ctrl+Z, Ctrl+Y (atau Ctrl+Shift+Z) | Undo dan redo |
| Ctrl+C, Ctrl+V | Salin dan tempel seleksi |
| Ctrl+A | Pilih seluruh bagian aktif |
| Shift+panah | Perluas seleksi |
| Ctrl+Enter | Sisipkan gatra baru setelah gatra aktif |
| Ctrl+P | Cetak atau ekspor PDF |
| Ctrl+S | Simpan proyek ke localStorage |
| ? | Buka panel bantuan |

---

## Bagian 9. Rendering dan font

### 9.1 Font Kridhamardawa

- Ukuran font dasar 18 pt, sesuai contoh di sumber. Skala sesuai pengaturan zoom.
- Tiap token ditulis sebagai **satu teks** di dalam satu elemen. Contoh: `N6` ditulis sebagai satu span, bukan dua span. Font memakai tata letak GSUB dan GPOS untuk menempatkan simbol di atas atau di bawah nada. Jika dipisah, posisi akan rusak.
- Aktifkan `font-variant-ligatures: all` atau `font-feature-settings: "liga" 1` pada elemen yang memuat tanda harga. Ini membuat notasi yang diberi tanda harga mengecil. `ASUMSI`: setara dengan opsi "Ligature: All" di Word (sumber hlm. 8).
- Aktifkan `font-feature-settings: "ss02" 1` (stylistic set 2) hanya pada token yang memuat plèsèdan, kempyung, atau gembyung. Sumber: hlm. 6, 10, 11.
- Superskrip untuk plèsèdan: gunakan `<sup>` atau `vertical-align: super` dengan ukuran 55 sampai 65 persen.
- Jangan pakai `text-transform`. Atur `font-kerning: none` jika posisi simbol bergeser. `ASUMSI`.
- Line height: 0.6 sampai 0.7 untuk balungan biasa. 0.75 sampai 0.8 untuk notasi dengan banyak simbol. 0.75 sampai 1.0 untuk notasi sangat padat. Sumber hlm. 15 sampai 16. Tidak ada spasi sebelum atau sesudah paragraf.

### 9.2 Tampilan partitur

- Setiap gatra tampil dalam kotak dengan garis tipis sebagai pembatas.
- Setiap instrumen tampil sebagai baris tersendiri dengan label di sisi kiri.
- Nama bagian (Buka, Umpak, Dados, Ngelik) tampil di atas baris pertama bagian itu.
- Header menampilkan judul, pengarang, laras, pathet, irama, tempo, dan birama.
- Footer menampilkan credit (Bagian 15) dan nomor halaman.

### 9.3 Sorotan dan seleksi

- Sel aktif diberi garis luar biru.
- Seleksi diberi latar biru muda.
- Sel yang sedang berbunyi saat playback diberi latar kuning muda.

---

## Bagian 10. Editor dan palet

### 10.1 Palet klik (sisi kiri)

Kelompokkan tombol palet sebagai berikut:

1. **Nada**: tombol 1 sampai 7 (dengan pilihan oktaf rendah, tengah, tinggi).
2. **Durasi**: sela, tanda harga J, K, L, dan perpanjangan (sesuai notasi).
3. **Kolotomik**: kenong, kempul, kempul kenong, kethuk, kempyang, gong hagĕng, gong suwukan, kenong japan.
4. **Plèsèdan**: 1 sampai 7 (hanya aktif jika ada kenong atau kempul di sel aktif).
5. **Vokal**: lengkung buka, lengkung tutup, garis bawah, grĕgĕl, jeda.
6. **Rebab**: kòsòk maju, kòsòk mundùr.
7. **Kendhang**: kelompok simbol dari Lampiran A.6.
8. **Penanda**: suwuk, wiwitan, andhĕgan, O, D, H, I, ⇒, ⇘, pengulangan buka dan tutup.
9. **Laras dan pathet**: pilihan laras, pathet, irama.
10. **Struktur**: tambah bagian, tambah gatra, tambah instrumen, ubah birama.

Setiap tombol palet menampilkan tooltip berisi nama, tombol keyboard, dan simbol.

### 10.2 Perintah editor

- Pilih satu gatra atau beberapa gatra (klik, Shift+klik, atau drag).
- Salin, potong, tempel, dan hapus seleksi.
- Gandakan gatra (duplikat setelah gatra aktif).
- Undo dan redo, minimal 100 langkah.
- Transposisi satu derajat naik atau turun dalam laras yang sama (opsional). Nada yang keluar dari laras ditolak.
- Ubah jumlah gatra per baris dengan dialog atau drag.

### 10.3 Dialog dan peringatan

- Peringatan validasi (Bagian 6.3) tampil sebagai bilah kuning di atas partitur. Klik untuk melompat ke sel bermasalah.
- Dialog konfirmasi untuk penggantian laras yang mengubah nada.
- Tidak ada dialog di setiap langkah. Hanya untuk tindakan yang tidak bisa dibatalkan.

---

## Bagian 11. Playback

### 11.1 Sintesis

- Gunakan Web Audio API. Setiap nada dibunyikan dengan osilator sederhana dan envelope ADSR.
- `ASUMSI`: bunyi gong, kenong, kempul, dan kethuk adalah pendekatan sintetis. Gong memakai decay panjang, kenong dan kempul sedang, kethuk pendek.
- Balungan memakai timbre netral. Bonang dan gambang boleh memakai timbre sedikit berbeda (opsional).

### 11.2 Tuning

Tabel tuning dalam sen (cent) disimpan di `notasi/tuning.ts` dan bisa diedit pengguna.

| Derajat | Sléndro (perkiraan) | Pélog (placeholder) |
|---|---|---|
| 1 | 0 | 0 |
| 2 | 240 | 171 |
| 3 | 480 | 343 |
| 4 | (tidak dipakai) | 514 |
| 5 | 720 | 686 |
| 6 | 960 | 857 |
| 7 | (tidak dipakai) | 1029 |

- `ASUMSI`: sléndro dibuat ekuidistan lima nada, dengan langkah 240 cent. Pélog di atas adalah placeholder ekuidistan tujuh nada (langkah 171 cent). Tuning gamelan nyata tidak ekuidistan dan berbeda-beda antar perangkat. Sediakan file tuning yang bisa diganti.
- Nada dasar (nadaDasar) menentukan frekuensi derajat 1. Default C4 (261,63 Hz).

### 11.3 Kontrol

- Tombol play, stop, dan loop. Loop bisa dibatasi pada satu bagian atau satu gongan.
- Slider tempo 30 sampai 200 ketukan per menit.
- Sorotan sel aktif sinkron dengan audio.
- Penanda suwuk menghentikan playback di akhir bagian.
- Penanda lompat (O, ⇒, ⇘) diikuti saat playback. `OPSIONAL` jika terlalu rumit untuk tahap pertama.
- Penanda diperlambat (D) dan dipercepat (H): tempo bertahap. `OPSIONAL`.

### 11.4 Penjadwalan

- Jadwalkan nada dengan `AudioContext.currentTime`, bukan `setTimeout`, agar ritme tetap akurat.
- Hitung waktu tiap sel dari tempo dan durasi tanda harga.

---

## Bagian 12. Ekspor dan cetak

### 12.1 PDF

- Gunakan `window.print()` dengan CSS `@media print`.
- Kertas A4, margin 15 mm.
- Header berisi judul, pengarang, laras, pathet, irama, tempo, dan birama.
- Footer berisi credit font (Bagian 15) dan nomor halaman.
- Pastikan font Kridhamardawa tertanam di hasil cetak. Uji dengan pratinjau cetak Chrome.

### 12.2 TXT

- Ekspor berisi karakter sesuai font. Pengguna perlu membuka dengan font Kridhamardawa.
- Ekspor berisi header dalam bahasa Indonesia, misalnya `Laras: Pélog` dan `Pathet: Nem`.
- `OPSIONAL`: versi TXT dalam Unicode generik (1̣, 2̇, ⌒, dan seterusnya). Tandai dengan jelas bahwa simbol ini tidak selalu dapat ditampilkan di semua font.

### 12.3 JSON

- Ekspor file `.json` sesuai model di Bagian 6, lengkap dengan `versi`.
- Impor harus memvalidasi `versi` dan menjalankan migrasi bila perlu.
- Jika file tidak valid, tampilkan pesan jelas. Jangan memuat sebagian.

### 12.4 Opsional

- MIDI dari playback.
- PNG dari seleksi.

---

## Bagian 13. Antarmuka, bantuan, dan aksesibilitas

- Bahasa Indonesia. Istilah Jawa tidak diterjemahkan.
- Desktop sebagai prioritas. Layar tablet didukung. Layar ponsel hanya untuk melihat dan memutar.
- Kontras teks minimal WCAG AA.
- Semua tombol bisa diakses lewat keyboard. Fokus terlihat jelas.
- Panel bantuan berisi:
  - daftar simbol kepatihan (ringkasan Lampiran A),
  - tabel tombol untuk mode not angka dan kepatihan,
  - cara membuat kempyung, plèsèdan, dan tanda harga,
  - credit font.
- Tampilan kosong (proyek baru) memberi contoh singkat yang bisa dicoba.

---

## Bagian 14. Penyimpanan dan berkas

- Auto-save ke localStorage setiap 2 detik setelah perubahan terakhir.
- Simpan daftar proyek dengan ID unik. Tampilkan daftar proyek di layar awal.
- Batas localStorage tercapai: tampilkan peringatan dan sarankan ekspor JSON.
- Gunakan try/catch untuk setiap akses localStorage. Aplikasi tetap bisa dipakai bila penyimpanan diblokir.

---

## Bagian 15. Credit dan lisensi font

### 15.1 Credit wajib

Credit berikut harus tampil di aplikasi (footer atau halaman Tentang), di setiap hasil PDF dan TXT, serta di README:

> Simbol notasi kepatihan dalam aplikasi ini menggunakan font **Kridhamardawa** versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Tata letak tombol dan nama simbol mengacu pada *Petunjuk Teknis Font Kridhamardawa*.

Setiap tabel simbol di Lampiran A juga menyebut sumber dan nomor halaman.

### 15.2 Lisensi

- Petunjuk teknis tidak menyebut izin penggunaan font dalam perangkat lunak. Jangan menganggap font ini bebas dipakai untuk aplikasi publik.
- Sebelum aplikasi dipublikasikan, minta izin tertulis kepada KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat.
- Jangan menghapus credit dari kode, UI, atau ekspor, meskipun izin sudah diberikan.

### 15.3 Credit sumber tambahan

- Simbol dari Lampiran B (dari pengguna) harus memiliki credit sumbernya sendiri di tabel Lampiran B.
- Jika ada bagian yang berasal dari sumber lain, tulis sumbernya di panel Tentang.

---

## Bagian 16. Aturan implementasi dan ASUMSI

1. Jika ada kaidah atau simbol kepatihan yang tidak jelas di sumber, pilih yang paling umum, tandai dengan komentar `// ASUMSI:` di kode, dan jelaskan di akhir respons.
2. Jangan menambah simbol yang tidak ada di Lampiran A atau B.
3. Jangan mengubah tombol yang sudah ditetapkan font, meskipun terasa tidak intuitif. Jika ada konflik antara kebiasaan not angka dan font kepatihan, ikuti font di mode kepatihan dan pakai kebiasaan not angka di mode angka.
4. Tandai setiap fitur `OPSIONAL` di kode.
5. Tulis unit test untuk `notasi/` (konversi, validasi, pemetaan tombol). Tulis uji untuk playback penjadwalan.
6. Komentar kode boleh dalam bahasa Indonesia. Nama variabel dan fungsi dalam bahasa Inggris.
7. Jangan memakai dependensi berbayar atau layanan yang butuh kunci API.

---

## Bagian 17. Urutan pengerjaan

**Tahap 1 (inti)**
1. Model data dan validasi (Bagian 6).
2. Not angka: input, tampilan, dan konversi dasar (Bagian 7.1).
3. Kepatihan satu laras dengan input keyboard sesuai font (Bagian 7.2, 8.3).
4. Editor dasar: seleksi, undo dan redo, salin dan tempel (Bagian 10).
5. Simpan dan muat JSON, auto-save (Bagian 14).
6. Playback sederhana (Bagian 11).

**Tahap 2**
7. Kolotomik, plèsèdan, tanda harga, dan vokal dasar (Bagian 7.2.5 sampai 7.2.7).
8. Mode Ganda (Bagian 7.3).
9. Cetak PDF dan ekspor TXT (Bagian 12).
10. Panel bantuan dan credit (Bagian 13, 15).

**Tahap 3 (opsional)**
11. Multi-instrumen dan notasi dua baris (Bagian 7.4).
12. Lirik (Bagian 7.5).
13. Transposisi, lompat struktur, dan tempo bertahap (Bagian 11.3).
14. MIDI dan PNG.

---

## Bagian 18. Uji penerimaan

Setiap uji harus lulus sebelum aplikasi dianggap selesai.

| No | Langkah | Hasil yang diharapkan |
|---|---|---|
| U1 | Laras sléndro, tekan `4` | Ditolak. Muncul pesan "Nada 4 tidak ada di laras sléndro." |
| U2 | Mode kepatihan, tekan `Q` | Nada 1 rendah (1 dengan titik di bawah) |
| U3 | Tekan `N`, lalu `6` | Nada 6 dengan kenong (⌒ di atas 6) |
| U4 | Tekan `J`, `3`, `5` | Tanda harga setengah ketukan pada 3 dan 5, sesuai contoh hlm. 7 |
| U5 | Tekan `G`, `3` | Gòng hagĕng (lingkaran) mengitari 3 |
| U6 | Tekan `8`, lalu `7` | Nada 7 rendah alternatif, dalam satu sel |
| U7 | Ganti laras pélog ke sléndro saat ada nada 4 atau 7 | Dialog peringatan dan tawaran penggantian |
| U8 | Ketik Buka Ladrang Rajå Manggålå (laras pélog pathet nem): `•` `1` `2` `3` `5` `3` `2` `1` `6` `5` `3` `2` `5` `6` `5` `G` `3` | Tampil seperti hlm. 19. Playback memutar sesuai tempo |
| U9 | Mode Ganda, ubah nada di baris kepatihan | Baris angka ikut berubah |
| U10 | Ubah 100 kali, lalu undo 100 kali | Kembali ke keadaan awal |
| U11 | Ekspor JSON, lalu impor kembali | Data identik (deep equal) |
| U12 | Cetak PDF | Font Kridhamardawa tertanam. Credit tampil di footer |
| U13 | Playback laras sléndro, nada 1 2 3 5 6 | Tangga naik terdengar dengan interval sesuai tabel tuning |
| U14 | Tanda harga pada nada | Notasi di bawah tanda harga mengecil (ligature aktif) |
| U15 | Ketik huruf di sel kepatihan | Tidak ada kapitalisasi otomatis |

---

## Lampiran A. Tabel simbol Kridhamardawa

**Sumber seluruh lampiran ini:** *Petunjuk Teknis Font Kridhamardawa*, versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Nomor halaman disebut di setiap tabel.

### A.1 Tiga oktaf nada (hlm. 3)

| Derajat | Oktaf rendah (tombol) | Oktaf tengah (tombol) | Oktaf tinggi (tombol) |
|---|---|---|---|
| 1 | 1 dengan titik bawah (Q) | 1 (1) | 1 dengan titik atas (Shift+1) |
| 2 | 2 dengan titik bawah (W) | 2 (2) | 2 dengan titik atas (Shift+2) |
| 3 | 3 dengan titik bawah (E) | 3 (3) | 3 dengan titik atas (Shift+3) |
| 4 | 4 dengan titik bawah (R) | 4 (4) | 4 dengan titik atas (Shift+4) |
| 5 | 5 dengan titik bawah (T) | 5 (5) | 5 dengan titik atas (Shift+5) |
| 6 | 6 dengan titik bawah (Y) | 6 (6) | 6 dengan titik atas (Shift+6) |
| 7 | 7 dengan titik bawah (U) | 7 (7) | 7 dengan titik atas (Shift+7) |
| Alternatif 7 | 7 alternatif (8, lalu 7) | Sela • (.) | 7 alternatif (9, lalu 7) |

Catatan: sumber menulis tombol `[Q]`, `[W]`, dan seterusnya. Di tabel ini ditulis huruf tombolnya.

### A.2 Instrumen kolotomik (hlm. 4)

| Nama | Simbol | Tombol | Keterangan |
|---|---|---|---|
| Kĕnòng | ⌒ | N | Di atas nada |
| Kĕmpùl | ⌣ | P | Di atas nada |
| Kĕmpùl Kĕnòng | ⌒ dan ⌣ digabung | N, lalu P | Di atas nada |
| Kĕthùk | + | = | Di atas nada |
| Kĕmpyang | – | - | Di atas nada |
| Gòng Hagĕng | Lingkaran besar | G | Mengitari nada |
| Gòng Suwukan (1) | ) | Shift+0 | Sisi kanan nada |
| Gòng Suwukan (2) | ( ) | Shift+9 | Mengitari nada |
| Gòng Suwukan (3) | Dua lengkung (atas dan bawah) | Shift+G | Mengitari nada |
| Kĕnòng Japan | ~ dengan superskrip p | Shift+= | Di atas nada |

**Plèsèdan kĕnòng dan kĕmpùl (hlm. 4):**

| Nada | Tombol | Nada | Tombol |
|---|---|---|---|
| 1 | Shift+Q | 5 | Shift+T |
| 2 | Shift+W | 6 | Shift+Y |
| 3 | Shift+E | 7 | Shift+U |
| 4 | Shift+R | | |

### A.3 Contoh penulisan kolotomik (hlm. 5)

| Hasil | Tombol yang diketik |
|---|---|
| 2126 dengan ⌒ di atas 6 | 2, 1, 2, N, 6 |
| 6535 dengan ⌣ di atas 5 | 6, 5, 3, P, 5 |
| 3216 dengan lingkaran pada 6 | 3, 2, 1, G, 6 |
| 5676 dengan ")" | 5, 6, 7, Shift+0, 6 |
| 6563 dengan ~ᵖ di atas 3 | 6, 5, 6, Shift+=, 3 |

Catatan: tiga contoh pada hlm. 5 baris 9 dan 10 belum jelas (lihat Lampiran C).

### A.4 Simbol vokal dan tanda harga (hlm. 7)

| Nama | Simbol | Tombol | Posisi |
|---|---|---|---|
| Tanda harga setengah ketukan | — (satu garis) | J | Di atas nada |
| Tanda harga seperempat ketukan | ═ (dua garis) | K | Di atas nada |
| Tanda harga seperdelapan ketukan | ≡ (tiga garis) | L | Di atas nada |
| Lengkung buka | ⌣ kecil | Z | Di bawah nada |
| Garis bawah | _ | X | Di bawah nada |
| Lengkung tutup | ⌣ | C | Di bawah nada |
| Grĕgĕl | ʿ melengkung kecil | ` | Di bawah nada |
| Jeda untuk notasi vokal | , kecil | , | Di bawah nada |

### A.5 Rebab (hlm. 9)

| Nama | Simbol | Tombol | Posisi |
|---|---|---|---|
| Kòsòk maju | / | Shift+/ | Di atas nada |
| Kòsòk mundùr | \ | Shift+\ | Di atas nada |

### A.6 Kĕndhang (hlm. 12 sampai 13)

| Nama | Tombol |
|---|---|
| Dlang / Blang | ' |
| Dhĕn | Shift+B |
| Dhah (Kĕndhang Agĕng) | Shift+C |
| Dhang / Dhah (Kĕndhang Kalìh) | Shift+X |
| Dhĕt | V |
| Dlòng | Shift+N |
| Kĕt | Shift+K |
| Krĕt | Shift+M |
| Lang | ; |
| Lung | Shift+L |
| Tak | Shift+I |
| Tòng | Shift+O |
| Tòk | Shift+Z |
| Tĕg | Shift+] |
| Thung | Shift+P |
| Tlung / Trung | Shift+J |
| Trang / Tlang | Shift+A |
| Tlòng / Tròng | Shift+; |
| Tlòk | B |
| Sut | Shift+S |
| Hut | Shift+8 |
| Hĕn | Shift+H |
| Ndak / Ndag | Shift+[ |
| Ndòng | Shift+- |
| Ndang | Shift+D |
| Ndòut / Ndòt | M |
| Dlòng / Ndlòk | Shift+V |
| Plak | Shift+' |

### A.7 Simbol lain-lain (hlm. 13 sampai 14)

| Nama | Simbol | Tombol | Keterangan |
|---|---|---|---|
| Kembali ke tanda | ϕ-like (lingkaran dengan garis) | O | Kembali ke tanda |
| Diperlambat | Panah kiri panjang di bawah | D | Diperlambat |
| Dipercepat | Panah kanan panjang di bawah | H | Dipercepat |
| Garis pemisah notasi | – | I | Gendèr, bonang, gambang, dan sitèr |
| Menuju ke | ⇒ | Shift+, | Menuju ke |
| Menuju ke alternatif notasi | ⇘ | Shift+. | Menuju ke alternatif notasi |
| Tanda pengulangan buka | ⟦ | [ | Tanda pengulangan buka |
| Tanda pengulangan tutup | ⟧ | ] | Tanda pengulangan tutup |
| Andhĕgan | ᵃ‾ | A | Andhĕgan |
| Wiwitan | ¬ | S | Wiwitan |
| Gĕtĕr / Nitìr | ~ | Shift+` | Gĕtĕr atau nitìr |
| Suwùk | swk | F | Suwùk |

Catatan: tabel sumber menulis tombol pengulangan sebagai `[ [ ]` (buka) dan `[ ] ]` (tutup). Dibaca di sini sebagai `[` dan `]`. Lihat Lampiran C.

### A.8 Contoh sesuai notasi vokal (hlm. 7)

| Hasil | Tombol yang diketik |
|---|---|
| 35 dengan garis di atas | J, 3, 5 |
| 2•1 dengan garis tunggal dan ganda | J, 2, K, ., 1 |
| 3553 dengan tiga tanda harga | K, 3, J, 5, K, 5, K, 3 |
| 2321 dengan lengkung bawah | Z, 2, 2, X, 3, X, 2, C, 1 |

---

## Lampiran B. Simbol tambahan dari pengguna (menunggu)

Isi lampiran ini setelah pengguna mengirim daftar simbol. Format yang disarankan:

| Simbol | Tombol | Nama | Keterangan | Sumber dan credit |
|---|---|---|---|---|
| (diisi) | (diisi) | (diisi) | (diisi) | (diisi) |

Aturan untuk Lampiran B:
- Simbol di Lampiran B menambah atau mengganti Lampiran A. Penggantian harus dicatat sebagai `ASUMSI`.
- Setiap simbol wajib memiliki sumber dan credit.

---

## Lampiran C. Catatan verifikasi

Catatan berikut perlu dicek sebelum dokumen ini dipakai untuk produksi.

1. **File font yang diunggah bukan font.** File `._kridhamardawa-regular.ttf` dan `._kridhamardawa-bold.ttf` berukuran 214 byte dan berformat AppleDouble (metadata macOS). Unggah ulang file font asli dari berkas `kridhamardawa.zip` yang disebut pada hlm. 1 petunjuk.
2. **Contoh plèsèdan di hlm. 5 baris 9 dan 10.** Hasilnya tampil sebagai nada 5 dan 3, tetapi tombol yang tertulis (`N`, `Shift+Y`, `6` dan `P`, `Shift+Y`, `6`) tidak memuat tombol nada 5 atau 3. Kemungkinan ada tombol nada yang terlewat. Perlu konfirmasi.
3. **Tombol pengulangan.** Tabel hlm. 14 menulis `[ [ ]` dan `[ ] ]`. Dibaca sebagai `[` dan `]`. Perlu konfirmasi.
4. **Tombol Gĕtĕr atau Nitìr.** Tabel hlm. 14 menulis `[Shift][`]`. Dibaca sebagai Shift+backtick. Perlu konfirmasi.
5. **Perpanjangan nada di kepatihan.** Petunjuk tidak menyebut simbol perpanjangan. Dokumen ini memakai sela `•` dan pengulangan nada. Tombol `-` dipakai untuk kempyang.
6. **Penentuan durasi.** Petunjuk menulis tanda harga sebagai setengah, seperempat, dan seperdelapan ketukan, sesuai nama di tabel. Tidak ada contoh perhitungan lengkap per gatra.
7. **Pathet Lima dan Bem.** Tidak ada di petunjuk. Ditambahkan sebagai `ASUMSI` berdasarkan pengetahuan umum.
8. **Tuning.** Nilai sen di Bagian 11.2 tidak ada di sumber. Semuanya `ASUMSI`.
9. **Lisensi.** Petunjuk tidak menyebut izin penggunaan font dalam aplikasi. Lihat Bagian 15.2.
10. **Layout keyboard.** Gambar hlm. 2 menunjukkan tata letak keyboard, tetapi tombol yang dipakai dalam tabel diambil dari tabel teks. Jika layout pengguna berbeda, sesuaikan pemetaan `event.code`.
