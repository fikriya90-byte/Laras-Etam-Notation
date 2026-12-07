# Panduan Lengkap Arsitektur, Sistem, Fitur, dan Shortcut Avid Sibelius

**Avid Sibelius** adalah perangkat lunak notasi musik dan *music engraving* standar industri yang digunakan oleh komposer film, arranger orkestra, pendidik musik, dan penerbit partitur profesional.

---

## 1. Tautan Resmi & Ekosistem Pendukung

* **Situs Resmi Avid Sibelius:** [https://www.avid.com/sibelius](https://www.avid.com/sibelius)
* **Perbandingan Versi (First, Artist, Ultimate):** [https://www.avid.com/sibelius/comparison](https://www.avid.com/sibelius/comparison)
* **Dokumentasi & Panduan Pengguna Resmi (Avid Knowledge Base):** [https://www.avid.com/resource-center](https://www.avid.com/resource-center)
* **Sibelius Cloud Publishing & Scorch:** [https://www.avid.com/sibelius/cloud-sharing](https://www.avid.com/sibelius/cloud-sharing)
* **Neuratron PhotoScore & AudioScore (OCR & Transkripsi Audio):** [https://www.neuratron.com](https://www.neuratron.com)
* **NotePerformer (AI Playback Engine Khusus Sibelius):** [https://www.noteperformer.com](https://www.noteperformer.com)
* **Standar Tipografi Musik SMuFL:** [https://www.smufl.org](https://www.smufl.org)

---

## 2. Hierarki Tingkatan Versi (Tier System)

| Fitur Utama | Sibelius First (Gratis) | Sibelius Artist | Sibelius Ultimate |
| :--- | :--- | :--- | :--- |
| **Jumlah Maksimal Paranada (*Staves*)** | 4 Paranada | 16 Paranada | **Tidak Terbatas** |
| **Dynamic Parts** | Hanya baca/cetak | Edit penuh | Edit penuh + Kustomisasi |
| **Engraving Rules & House Style** | Terkunci | Dasar | **Akses Penuh (100%)** |
| **ManuScript Plug-ins** | Terbatas | Terbatas | **Penuh + Custom Script Editor** |
| **Advanced Filter & Find** | Tidak tersedia | Tidak tersedia | **Tersedia** |
| **Sinkronisasi Video & Hit Points** | Tidak tersedia | Tidak tersedia | **Tersedia** |

---

## 3. Arsitektur Tampilan & Antarmuka Pengguna (UI System)

Sibelius menggunakan antarmuka berbasis **Ribbon (Microsoft Fluent UI)** yang dipadukan dengan kanvas vektor dan panel mengambang (*Floating Panels*).

### A. Komponen Visual Utama
1. **Quick Start Dialog (`Ctrl/Cmd + N`):**
   * *Learn:* Tutorial interaktif dan skor contoh orkestra/band.
   * *New Score:* Ratusan template *Manuscript Paper* berdasarkan kategori ansambel, dilengkapi panel **Document Setup** langsung di sisi kanan (ukuran kertas, orientasi, *House Style*, instrumen, *Time Signature*, *Key Signature*, dan tempo).
   * *Recent:* Riwayat proyek dengan pratinjau visual halaman pertama.
   * *Import:* Pintu masuk untuk file MIDI, MusicXML, PhotoScore, dan AudioScore.
2. **Multi-Document Tabs & Canvas:**
   * Satu jendela aplikasi menampung banyak tab terbuka (baik proyek berbeda maupun tab *Full Score* + *Dynamic Parts*).
   * **Page View:** Menampilkan halaman sesuai ukuran cetak fisik lengkap dengan tekstur meja kerja (*Desk*) yang dapat diganti (kayu, abu-abu gelap, kertas klasik).
   * **Panorama View (`Shift + P`):** Membentangkan seluruh partitur dalam satu garis horizontal panjang tanpa pembagian halaman, dilengkapi **Margin Ruler** mengambang di sisi kiri yang selalu menampilkan nama instrumen, *clef*, dan *key signature*.
3. **The Ribbon (11 Tab Alur Kerja):**
   * **File:** Metadata skor, *Teaching* (*Worksheet Creator*), *Preferences*, *Import*, *Export*, *Print*, dan *Cloud Sharing*.
   * **Home:** Manajemen instrumen (`I`), birama (`Ctrl/Cmd + B`), *Clipboard*, *Select / Advanced Filter*, dan *Plug-ins*.
   * **Note Input:** Pengaturan kursor (*Caret*), *Flexi-time*, konversi *Voices 1–4*, *Cross-staff beaming*, *Arrange* (orkestrasi otomatis), dan *Transformations* (inversi, retrograde, augmentasi).
   * **Notations:** *Clef* (`Q`), *Key Signature* (`K`), *Time Signature* (`T`), *Lines* (`L`), *Symbols* (`Z`), *Noteheads*, *Chord Symbols* (`Ctrl/Cmd + K`), dan *Guitar Tab/Fretboard*.
   * **Text:** Sistem hierarki gaya teks yang terbagi menjadi **System Text** (berlaku untuk semua instrumen: Tempo, Rehearsal Marks, Title) dan **Staff Text** (khusus satu instrumen: Expression, Technique, Lyrics).
   * **Play:** *Playback Configuration*, *Live Tempo*, *Interpretation* (Espressivo, Rubato, Swing), *Mixer*, dan *Video*.
   * **Layout:** *Document Setup*, *Staff Spacing*, *Breaks* (*System/Page Break*), *Format Locks*, dan **Magnetic Layout**.
   * **Appearance:** *Engraving Rules* (`Ctrl/Cmd + Shift + E`), *House Style*, *Design & Position*, dan *Reset Spacing*.
   * **Parts:** Pembuatan, penyalinan, dan pengaturan cetak *Dynamic Parts*.
   * **Review:** *Sticky Notes* (komentar kolaborasi), *Versions* (kontrol revisi internal), dan *Compare*.
   * **View:** Visibilitas elemen tersembunyi (*Hidden Objects*, *Attachment Lines*, *Handles*, *Rulers*) dan panel mengambang.

### B. Panel Mengambang (*Floating Panels*)
* **Keypad (`Ctrl/Cmd + Alt + K`):** Terdiri dari 6 *layout* yang berpindah menggunakan `F7`–`F12` atau tombol `+` di Numpad:
  1. *Layout 1 (F7):* Nilai not umum (seperenam puluh empat hingga *Breve*), *dot*, *tie*, dan *cue-size*.
  2. *Layout 2 (F8):* Not ke-128, *double/triple dot*, *fermata*, *tenuto*, *marcato*, *staccatissimo*, dan *arpeggio*.
  3. *Layout 3 (F9):* Pengaturan *beam* (*beam breaks*, *feathered beams*) dan *tremolo* (1–4 garis).
  4. *Layout 4 (F10):* *Repeat bars* (1, 2, 4 birama), *slash notation*, dan simbol *bowing* (*up/down bow*).
  5. *Layout 5 (F11):* *Double sharp/flat*, *quarter-tone* (mikrotonal), dan *cautionary accidentals* (dalam kurung).
  6. *Layout 6 (F12):* *Grace notes* (*acciaccatura/appoggiatura*) dan artikulasi Jazz (*scoop, plop, doit, fall-off*).
* **Inspector (`Ctrl/Cmd + Shift + I`):** Mengatur koordinat X/Y (dalam satuan *spaces*), skala persentase objek, properti pemutaran (*Play on pass*), serta visibilitas terpisah antara *Score* dan *Parts*.
* **Navigator (`Ctrl/Cmd + Alt + N`):** Peta mini seluruh halaman untuk navigasi cepat.
* **Transport (`Ctrl/Cmd + Alt + Y`):** Kontrol pemutaran, perekaman, dan indikator *timecode*/birama.

---

## 4. Sistem Internal & Mesin Pengolahan Notasi (*Core Engine*)

### A. Sistem Koordinat & Tipografi (*Engraving Rules*)
* **Satuan Ukur *Spaces*:** Seluruh proporsi grafis diukur dalam **Space** (jarak antar dua garis paranada yang berdekatan). Standar global adalah `Staff Size = 7.0 mm` (1 *space* = 1.75 mm).
* **SMuFL Support:** Mendukung font standar SMuFL (*Bravura*, *Petaluma*) di samping font klasik bawaan (*Opus*, *Helsinki*, *Inkpen2*, *Norfolk*).
* **Attachment System:** Setiap simbol non-not memiliki **garis jangkar (*attachment line*)** yang terikat pada posisi ritmis spesifik di paranada, sehingga tetap mengikuti ketukan saat birama digeser.

### B. Mekanisme *Magnetic Layout*
* Setiap objek memiliki *bounding box* kontur. Mesin *Magnetic Layout* memindai halaman secara *real-time* untuk mencegah tabrakan antar-simbol (misalnya antara teks lirik, dinamika, *slur*, dan garis bantu not) tanpa mengubah titik jangkar aslinya.

### C. Arsitektur *Dynamic Parts*
* Satu file `.sib` menyimpan **satu basis data notasi tunggal**.
* *Full Score* dan *Parts* adalah dua tampilan dari data yang sama: perubahan nada/ritme langsung tersinkronisasi, sedangkan perubahan posisi visual di *Part* (ditandai warna oranye) tidak merusak tata letak *Full Score*.
* Birama istirahat berurutan di *Parts* otomatis digabung menjadi **Multi-rests**, dan otomatis terpecah jika terdapat perubahan tanda birama, tanda mula, tempo, atau *Rehearsal Mark*.

### D. Sistem Keamanan, Kontrol Versi & Edukasi
* **Auto-Save & Backup Folder:** Menyimpan salinan cadangan otomatis secara berkala di folder `Backup Scores`.
* **Embedded Versions:** Menyimpan beberapa *snapshot* revisi di dalam satu file `.sib` dan membandingkannya secara visual dengan sorotan warna perbedaan.
* **Wildcards (Metadata Otomatis):** Kode variabel teks seperti `\$Title\`, `\$Composer\`, `\$PartName\`, `\$PageNum\`, dan `\$Date\` yang otomatis terisi dari informasi dokumen.
* **Worksheet Creator:** Modul di tab *File > Teaching* untuk membuat soal latihan teori musik dan lembar kerja siswa lengkap dengan kunci jawaban.

---

## 5. Cara Pengerjaan & Metode Input Notasi

1. **Step-Time via Computer Keyboard (Tercepat):**
   * Tekan `N` untuk mengaktifkan kursor input not.
   * Pilih nilai not melalui angka di **Numpad** (`1`–`6`).
   * Tekan huruf nada (`A`–`G`) pada keyboard utama.
   * Tekan `0` di Numpad untuk memasukkan tanda diam (*rest*).
2. **Sistem 4 Voices (Polifoni dalam Satu Paranada):**
   * **Voice 1 (Biru):** Tangkai ke atas (`Alt/Option + 1`).
   * **Voice 2 (Hijau):** Tangkai ke bawah (`Alt/Option + 2`).
   * **Voice 3 (Oranye):** Tangkai ke atas (`Alt/Option + 3`).
   * **Voice 4 (Merah Muda):** Tangkai ke bawah (`Alt/Option + 4`).
3. **MIDI Input (Step-Time & Flexi-Time):**
   * **Step-Time:** Pilih durasi not di Numpad, lalu tekan tuts atau akor pada MIDI controller.
   * **Flexi-Time (`Ctrl/Cmd + Shift + F`):** Perekaman *real-time* dengan algoritma *tempo-tracking* adaptif yang mengikuti perubahan tempo permainan (*rubato/ritardando*) secara otomatis, dilengkapi fitur **Split Point** untuk memisahkan tangan kanan dan kiri piano.
4. **ManuScript Plug-ins:** Bahasa pemrograman internal untuk otomatisasi tugas kompleks (pengecekan rentang nada instrumen, analisis harmoni, hingga penambahan penjarian otomatis).

---

## 6. Sistem Audio, Playback & Integrasi MIDI

* **Playback Configurations & Sound Sets (`.xml`):** Menghubungkan simbol ekspresi visual di partitur (seperti *pizz.*, *arco*, *con sordino*, *trill*) ke *Keyswitch* atau pesan *MIDI CC* pada pustaka suara bawaan (*Sibelius 7 Sounds*) maupun **VST2 / VST3 / AU** pihak ketiga (*NotePerformer, Kontakt, Spitfire Audio, EastWest*).
* **Dictionary (`Ctrl/Cmd + Shift + D`):** Kamus pengaturan perilaku pemutaran untuk teks ekspresi dan tempo.
* **Live Playback:** Setiap not menyimpan *Notated Position* (tampilan kertas) dan *Live Start/Duration* (waktu picu MIDI dalam satuan *ticks*, di mana 1 not seperempat = `256 ticks`).
* **Sinkronisasi Video (`Ctrl/Cmd + Alt + V`):** Memuat video `.mp4`/`.mov` yang terkunci dengan garis waktu skor, dilengkapi fitur **Hit Points** (penanda adegan film) dan **Find Tempo** (kalkulator BPM otomatis agar ketukan jatuh tepat pada *Hit Points*).
* **Integrasi Pro Tools & Sibelius Connect:** Mendukung pengiriman proyek maupun *Copy-Paste* data MIDI langsung ke **Avid Pro Tools** beserta *Tempo/Meter Map*, serta kontrol eksternal melalui **Avid Control / EuCon** dan **Stream Deck**.

---

## 7. Sistem Impor & Ekspor File

### A. Cara Impor (`File > Open` / `File > Import`)
* **MusicXML (`.xml` / `.mxl`):** Membuka file dari MuseScore, Dorico, Finale, atau Guitar Pro dengan pilihan mempertahankan tata letak asli atau menerapkan *House Style* Sibelius.
* **Standard MIDI File (`.mid`):** Dilengkapi pengaturan kuantisasi ritmik (*Minimum Note Duration*), pemisahan suara polifonik, dan penggabungan trek ke *Grand Staff*.
* **PDF & Gambar (via *PhotoScore*):** Memindai partitur fisik atau PDF menjadi skor Sibelius yang dapat diedit menggunakan teknologi *Optical Music Recognition (OMR)*.
* **Audio (via *AudioScore*):** Mentranskripsikan rekaman audio `.wav`/`.mp3` menjadi notasi balok.
* **House Style (`.lib`):** Mengimpor aturan desain dan font dari proyek lain tanpa mengubah isi not.

### B. Cara Ekspor (`File > Export`)
* **PDF Vektor:** Mendukung ekspor *Full Score*, gabungan seluruh *Parts*, atau file terpisah otomatis per instrumen menggunakan penamaan variabel (`\$Title\ - \$PartName\.pdf`).
* **Audio (`WAV`, `MP3`, `AIFF`):** *Offline bounce* hingga `32-bit float / 96 kHz` menggunakan VST3 atau *Sibelius Sounds*.
* **Video (`MP4`, `MOV`):** Merender video partitur HD/4K dengan garis penunjuk waktu (*playhead*) yang berjalan mengikuti musik.
* **Graphics (`SVG`, `EPS`, `PNG`, `TIFF`):** Menggunakan alat seleksi grafis (`Alt/Option + G`) untuk mengekspor potongan birama hingga resolusi `1200 DPI` (mendukung latar transparan).
* **MusicXML & MIDI (`Format 0` & `Format 1`):** Pertukaran data ke aplikasi notasi lain atau DAW.
* **Sibelius Cloud Sharing:** Mengunggah skor ke web untuk diputar, ditransposisi, dan dibagikan lewat tautan browser tanpa perlu menginstal aplikasi.

---

## 8. Daftar Lengkap Keyboard Shortcuts Terpenting

### A. Navigasi & Tampilan
| Fungsi | Windows | macOS |
| :--- | :--- | :--- |
| Buka / Tutup Keypad | `Ctrl + Alt + K` | `Cmd + Option + K` |
| Buka / Tutup Inspector | `Ctrl + Shift + I` | `Cmd + Shift + I` |
| Buka / Tutup Mixer | `M` | `M` |
| Buka / Tutup Navigator | `Ctrl + Alt + N` | `Cmd + Option + N` |
| Buka / Tutup Video Window | `Ctrl + Alt + V` | `Cmd + Option + V` |
| Panorama View (On/Off) | `Shift + P` | `Shift + P` |
| Transposing Score (On/Off) | `Ctrl + Shift + T` | `Cmd + Shift + T` |
| Zoom In / Zoom Out | `Ctrl + +` / `Ctrl + -` | `Cmd + +` / `Cmd + -` |
| Fit Page to Window | `Ctrl + 0` | `Cmd + 0` |
| Lompat ke Birama Tertentu (*Go to Bar*) | `Ctrl + Alt + G` | `Cmd + Option + G` |

### B. Input Notasi & Numpad (Keypad)
| Fungsi | Windows | macOS |
| :--- | :--- | :--- |
| Aktifkan / Matikan Mode Input Not | `N` | `N` |
| Input Nada (C hingga B) | `C`, `D`, `E`, `F`, `G`, `A`, `B` | `C`, `D`, `E`, `F`, `G`, `A`, `B` |
| Pilih Nilai Not (Numpad) | `1` (1/64) s/d `6` (Whole) | `1` (1/64) s/d `6` (Whole) |
| Tanda Diam (*Rest*) | `0` (Numpad) | `0` (Numpad) |
| Titik (*Dotted Note*) | `.` (Numpad) | `.` (Numpad) |
| Tie (Garis Lengkung Penahan Nada) | `Enter` (Numpad) | `Enter` (Numpad) |
| Sharp (`#`) / Flat (`b`) / Natural | `8` / `9` / `7` (Numpad) | `8` / `9` / `7` (Numpad) |
| Staccato / Accent / Tenuto | `*` / `/` / `-` (Numpad) | `*` / `/` / `-` (Numpad) |
| Pindah Layout Keypad (1–6) | `F7` – `F12` atau `+` (Numpad) | `F7` – `F12` atau `+` (Numpad) |
| Naik / Turun 1 Oktaf | `Ctrl + Panah Atas/Bawah` | `Cmd + Panah Atas/Bawah` |
| Tambah Interval di Atas Not (2–9) | `2` – `9` (Baris Angka Atas) | `2` – `9` (Baris Angka Atas) |
| Tambah Interval di Bawah Not | `Shift + 2` – `9` | `Shift + 2` – `9` |
| Buat Triplet | `Ctrl + 3` | `Cmd + 3` |
| Ganti Suara (*Voices 1–4*) | `Alt + 1` / `2` / `3` / `4` | `Option + 1` / `2` / `3` / `4` |
| Tukar Voice 1 & Voice 2 | `Shift + V` | `Shift + V` |
| Ulangi Not / Seleksi (*Repeat*) | `R` | `R` |

### C. Simbol, Teks & Notasi Lanjutan
| Fungsi | Windows | macOS |
| :--- | :--- | :--- |
| Tambah / Hapus Instrumen | `I` | `I` |
| Ganti Clef | `Q` | `Q` |
| Ganti Key Signature | `K` | `K` |
| Ganti Time Signature | `T` | `T` |
| Tambah Garis (*Lines*: Slur, Hairpin, 8va) | `L` | `L` |
| Tambah Slur Otomatis pada Not Terpilih | `S` | `S` |
| Tambah Crescendo / Diminuendo Hairpin | `H` / `Shift + H` | `H` / `Shift + H` |
| Tambah Simbol (*Fermata, Breath, dll.*) | `Z` | `Z` |
| Input Teks Ekspresi (*p, mf, ff, dolce*) | `Ctrl + E` | `Cmd + E` |
| Input Teks Teknik (*pizz., arco, muted*) | `Ctrl + T` | `Cmd + T` |
| Input Teks Tempo | `Ctrl + Alt + T` | `Cmd + Option + T` |
| Input Lirik Lagu | `Ctrl + L` | `Cmd + L` |
| Input Simbol Akor (*Chord Symbols*) | `Ctrl + K` | `Cmd + K` |
| Tambah Rehearsal Mark | `Ctrl + R` | `Cmd + R` |
| Cross-Staff Beaming (Ke Atas / Bawah) | `Ctrl + Shift + Atas/Bawah` | `Cmd + Shift + Atas/Bawah` |

### D. Manajemen Birama, Seleksi, Layout & Playback
| Fungsi | Windows | macOS |
| :--- | :--- | :--- |
| Tambah Birama di Akhir Skor | `Ctrl + B` | `Cmd + B` |
| Sisipkan Birama Tunggal | `Ctrl + Shift + B` | `Cmd + Shift + B` |
| Hapus Birama Terpilih secara Permanen | `Ctrl + Backspace/Delete` | `Cmd + Backspace/Delete` |
| Pilih Seluruh Baris Instrumen (*Triple Click*) | Klik 3x pada paranada | Klik 3x pada paranada |
| Pilih Satu Sistem Penuh | `Ctrl + Shift + A` | `Cmd + Shift + A` |
| Advanced Filter | `Ctrl + Shift + Alt + F` | `Cmd + Shift + Option + F` |
| Sembunyikan / Tampilkan Objek (*Hide/Show*) | `Ctrl + Shift + H` | `Cmd + Shift + H` |
| System Break (Pindah Baris) | `Enter` (Main Keyboard) | `Return` |
| Page Break (Pindah Halaman) | `Ctrl + Enter` | `Cmd + Return` |
| Make Into System | `Alt + Shift + M` | `Option + Shift + M` |
| Lock Format | `Ctrl + Shift + L` | `Cmd + Shift + L` |
| Reset Note Spacing | `Ctrl + Shift + N` | `Cmd + Shift + N` |
| Reset Position | `Ctrl + Shift + P` | `Cmd + Shift + P` |
| Engraving Rules | `Ctrl + Shift + E` | `Cmd + Shift + E` |
| Select Graphic (Ekspor Gambar Area) | `Alt + G` | `Option + G` |
| Play / Stop Playback | `Spacebar` | `Spacebar` |
| Rekam Flexi-Time | `Ctrl + Shift + F` | `Cmd + Shift + F` |