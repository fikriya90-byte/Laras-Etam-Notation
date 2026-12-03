# Riset Fitur Avid Sibelius

Dokumen ini mengumpulkan fitur Avid Sibelius dari sumber resmi Avid dan manual referensi. Tujuannya sebagai bahan acuan konsep untuk prompt aplikasi notasi kepatihan. Sesuai aturan prompt (R5), Sibelius hanya dipakai sebagai acuan konsep. Tampilan, ikon, dan nama dagang tidak ditiru.

Tanggal riset: 3 Desember 2026.

## 0. Sumber dan batasan

| Sumber | Cakupan | Catatan |
|---|---|---|
| Sibelius Reference Guide 2020.3 (resources.avid.com) | Daftar isi lengkap, bab Note Input (Keypad, Mouse, Alphabetic input), tabel shortcut | Versi manual lebih lama. Fitur yang tidak ada di manual ini belum tentu tidak ada di versi terbaru. |
| What's New in Sibelius 2025.4 sampai 2025.12 | Fitur per versi | Versi 2025.4 sampai 2025.12. |
| What's New in Sibelius 2026.2 sampai 2026.8 | Fitur per versi terbaru yang tercatat | 2026.8 adalah versi terbaru dalam sumber yang saya temukan (dokumen dibuat 18 Agustus 2026). |
| avid.com/sibelius | Ringkasan produk | Halaman pemasaran. |

Batasan:
- Tidak ada tanggal rilis yang tercantum dalam dokumen What's New. Urutan versi mengikuti nomor versi.
- Daftar shortcut berasal dari ringkasan halaman sumber. Versi Mac di sumber memakai karakter simbol font, sehingga tidak saya salin. Kolom Windows perlu dicek ulang terhadap manual sebelum dipakai sebagai spesifikasi.
- Istilah "Speedy Entry", "Score Explorer", "Properties", dan "Find and Replace" tidak ditemukan sebagai fitur Sibelius dalam sumber ini. Lihat bagian 16.

---

## 1. Tingkatan produk

| Tingkatan | Batas staf | Jumlah plug-in | Catatan |
|---|---|---|---|
| Sibelius First | 8 staf (naik dari 4 pada 2025.7) | Tidak ada | Fitur ribbon tetap tampil, yang belum berlisensi berwarna abu-abu. Pilihan upgrade muncul bila diklik. Dua voice per staf. |
| Sibelius Artist | 24 staf (naik dari 16 pada 2025.7) | Tidak disebut | Tingkatan ini disebut dalam What's New 2025.7. |
| Sibelius | Tidak disebut | 38 | Empat voice per staf. |
| Sibelius Ultimate | Tidak disebut | Lebih dari 140 | Semua fitur, termasuk tab Parts, Inspector, Timeline, Playback Dictionary, dan Classroom Control. |

Perbandingan lain:
- Sibelius First: playback tetap untuk hairpin, ritardando, dan fermata. Tingkatan lebih tinggi bisa menyesuaikannya.
- Sound library: Sibelius Sounds sekitar 10 GB. Sibelius Ultimate Sounds sekitar 36 GB.
- Trial Sibelius Ultimate tersedia dalam periode terbatas, dan pengguna First atau Artist bisa upgrade kapan saja.

Fitur yang bertanda "Ultimate only" di manual 2020.3 ditandai pada bagian di bawah.

---

## 2. Antarmuka

### 2.1 Tab ribbon (menurut manual 2020.3)

| Tab | Isi utama |
|---|---|
| File | Berkas, berbagi, impor MIDI dan MusicXML, PhotoScore Lite, AudioScore Lite, pisah dan gabung partitur (Ultimate), cetak, ekspor, plug-in, preferensi, pengaturan tampilan, shortcut |
| Home | Pilihan dan passage, Cues (Ultimate), Ideas, Instruments, Staves, Edit Instruments (Ultimate), Bars dan bar rests, Color, Filters and Find, Hiding objects, Inspector (Ultimate), Cloud Sharing, Plug-ins, Batch Processing (Ultimate) |
| Note Input | Pengantar input, Keypad, mouse input, alphabetic dan step-time input, Keyboard window, guitar tab, Fretboard, tuplet, transposing, input devices, Flexi-time, Voices, Arrange, Edit Arrange Styles (Ultimate), Transformations, plug-in terkait nada (Ultimate), HyperControl |
| Notations | Clefs, key signatures, time signatures, free rhythm (Ultimate), barlines, lines, hairpins, slurs, Edit Lines (Ultimate), symbols, Edit Symbols (Ultimate), noteheads, percussion, Edit Noteheads (Ultimate), beam groups, beam positions, beamed rests dan stemlets (Ultimate), import graphics, brackets dan braces, accidentals, arpeggios, articulations, grace notes, jazz articulations, repeat bars, stems dan leger lines, ties, tremolos |
| Text | Working with text, common text styles, figured bass dan Roman numerals, instrument names, typography, Edit Text Styles (Ultimate), lyrics, chord symbols, Edit Chord Symbols, Chord Symbols plug-ins (Ultimate), guitar scale diagrams (Ultimate), rehearsal marks, bar numbers, page numbers, text plug-ins (Ultimate), wildcards, font equivalents (Ultimate) |
| Play | Working with playback, Playback Devices, Mixer, Live Tempo, Live Playback, Interpretation, Performance, Playback Dictionary (Ultimate), Repeats, Video, Timecode dan hit points, playback plug-ins (Ultimate), Sibelius Sounds, MIDI for beginners, virtual instruments, ReWire, MIDI messages, SoundWorld (Ultimate) |
| Layout | Document Setup, title dan blank pages, staff spacing, Focus on Staves (Ultimate), Magnetic Layout, Auto Breaks, Breaks, Multirests, Layout and formatting (Ultimate), Attachment |
| Appearance | Music engraving, House Style, note spacing, Default Positions (Ultimate), Order (Ultimate), music fonts |
| Parts | Working with parts, editing parts, Multiple Part Appearance, extracting parts (semua Ultimate) |
| Review | Annotations, comments, highlight, versions, restrictions, analysis plug-ins (Ultimate), proof-reading plug-ins (Ultimate) |
| View | Document view, Timeline (Ultimate), zoom, invisibles, panels, window options |

Tab Parts disebut "Sibelius | Ultimate Only" di manual.

### 2.2 Elemen antarmuka lain
- Status Bar (bilah status): sejak 2025.7 bisa disembunyikan lewat Command Search atau Commands. Item yang ditampilkan bisa dipilih di File > Preferences > Status Bar (Ultimate). Tingkatan lisensi yang aktif tampil di sisi kanan.
- Quick Action Buttons di sudut kanan atas (diperbarui 2025.10).
- Command Search: pencarian perintah lewat kotak pencarian.
- Panel dan jendela: Navigator, Keypad, Keyboard, Fretboard, Playback, Mixer, Ideas, Parts, Compare, Video, Inspector (Ultimate), Timeline (Ultimate).
- Dua tema warna sejak 2026.2: Light dan Dark (File > Preferences > Appearance).
- Peluncuran (sejak 2025.10): buka partitur terakhir, buka partitur kosong, atau tampilkan Quick Start. Pengaturan ada di File > Preferences > Other > When Sibelius starts.
- Jendela "Welcome to Sibelius" saat pertama kali dibuka (2025.10).
- Sibelius untuk mobile dan web: Mac, PC, iPad, iPhone, Chromebook (dari halaman produk).

### 2.3 Zoom dan tampilan
- Zoom: Ctrl+= dan Ctrl+- (Windows), 100% (Ctrl+1), fit to page (Ctrl+0).
- Panorama: Shift+P (satu sistem).
- Full Screen: Ctrl+U.
- Hidden objects, object rulers, staff rulers, Transposing Score (Ctrl+Shift+T), Navigator (Ctrl+Alt+N).
- Switch antara partitur penuh dan parts: W.
- Next part: Ctrl+#. Previous part: Ctrl+Shift+#.

---

## 3. Input notasi

### 3.1 Metode input (menurut manual 2020.3, hlm. 243)
Ada empat metode, dari yang paling lambat ke paling cepat: mouse, alphabetic, step-time, dan flexi-time. Keypad dipakai untuk tiga metode pertama.

### 3.2 Keypad
- Menampilkan dan mengedit properti nada yang dipilih, atau nada berikutnya yang akan dimasukkan.
- Tampil atau sembunyi: Ctrl+Alt+K.
- Layout Keypad (pindah dengan klik tab, klik untuk berganti, atau tombol F7 sampai F12):

| Tombol | Layout | Isi |
|---|---|---|
| F7 | Common notes | Nilai nada umum dan tanda kres atau mol |
| F8 | More notes | Nilai sangat pendek atau panjang, titik ganda dan rangkap tiga, grace note dan cue note |
| F9 | Beams and tremolos | Kelompok balok, tremolo, buzz roll |
| F10 | Articulations | Artikulasi, ditambah tiga slot artikulasi kustom |
| F11 | Jazz articulations | Artikulasi jazz, garis arpeggio, repeat bar |
| F12 | Accidentals | Tanda kres atau mol yang jarang dipakai |

- Tie: Enter pada F7. Cue note: Enter pada F8. Tanda * menambah staccato. Titik desimal menambah titik ritmik.
- Tombol 0 untuk "bukan nada": istirahat, atau menghapus artikulasi dan tanda kres atau mol.
- Nilai default: 4 untuk not seperempat, 7/8/9 untuk natural, kres, dan mol. Ada opsi bergaya Finale yang memindahkan not seperempat ke tombol 5.
- Tombol Keypad berikutnya: + (keypad). Kembali ke layout pertama: F7.
- Baris tombol di bagian bawah Keypad juga menentukan voice yang aktif untuk nada dan teks yang melekat pada staf.

### 3.3 Mouse input
1. Tekan Esc untuk menghapus seleksi.
2. Tekan N.
3. Pilih nilai nada di Keypad.
4. Klik di partitur.
- Bayangan abu-abu menunjukkan posisi klik. Garis bantu muncul bila perlu. Posisi horizontal menempel pada ketukan.
- Klik pada posisi ritmik nada yang sudah ada akan menggantinya.
- Untuk membuat akor, klik di atas atau di bawah nada yang baru dibuat.
- Bila nada berikutnya menimpa nada panjang, Sibelius menggantinya dengan istirahat secara default. Preferensi dapat memindahkan nada baru ke voice 2.
- Esc mengakhiri input. Preferensi dapat mematikan input lewat klik mouse.

### 3.4 Alphabetic input (mode default: duration before pitch, hlm. 251–252)
Alur kerja:
1. Pilih istirahat, atau objek lain sebagai titik awal.
2. Tekan N.
3. Pilih nilai nada. Opsional: tandai artikulasi atau tanda lain.
4. Ketik huruf A sampai G untuk nada, R untuk mengulang nada sebelumnya, atau mainkan nada di keyboard MIDI.

| Tugas | Tombol |
|---|---|
| Mulai input | N |
| Durasi | Tombol angka di Keypad (4 = seperempat secara default) |
| Nada | Huruf A sampai G. R mengulang nada sebelumnya |
| Oktaf naik atau turun | Panah atas dan bawah (sumber menulis 3 dan 2), tahan Ctrl (Cmd di Mac) |
| Setengah nada naik atau turun | Shift+Page Up dan Shift+Page Down |
| Kres, natural, mol | 8, 7, 9 pada layout pertama |
| Istirahat | 0 pada F7 |
| Istirahat satu birama | 0 pada F8 |
| Nada akor di atas atau bawah | Shift+huruf, atau 1 sampai 9 dan Shift+1 sampai 9 untuk interval |
| Tie | Enter |
| Titik ritmik | Titik desimal |
| Grace note | Titik koma (;) pada nada yang dipilih |
| Respell | Return (tombol utama) |
| Hapus | Mengubah nada menjadi istirahat. Delete mengelompokkan istirahat. 0 membuat istirahat per nada. |
| Pindah ke voice 1 sampai 4 | Alt+1 sampai Alt+4 |
| Berhenti | Esc atau N |

Tombol di atas dan layout Keypad dapat berubah. Verifikasi terhadap versi terbaru bila dibutuhkan.

### 3.5 Pitch before duration (hlm. 253–254)
- Diaktifkan di File > Preferences > Note Input.
- Dengan keyboard MIDI: mainkan nada dulu, lalu pilih durasi di Keypad. Shift+Alt+L mengunci durasi untuk nada berulang.
- Dengan keyboard komputer: pindahkan bayangan nada dengan tombol panah atau huruf, lalu pilih durasi.

### 3.6 Flexi-time
- Mulai: Ctrl+Shift+F. Berhenti: Space. Opsi: Ctrl+Shift+O.
- Konsep: bermain secara real-time di keyboard MIDI mengikuti metronom. Bagian khusus di manual tidak termuat dalam sumber yang saya ekstrak.

### 3.7 Voices
- Sibelius dan Ultimate: empat voice per staf. Sibelius First: dua voice.
- Mulai voice baru: N, lalu Alt+2, Alt+3, atau Alt+4.
- Pindah voice: Alt+1 sampai Alt+4. Semua voice: Alt+5.
- Tukar voice 1 dan 2: Shift+V.
- Keterangan bagian Voices (3.15) tidak termuat dalam ekstrak sumber.

### 3.8 Keyboard window (layar piano)
- Tampil atau sembunyi: Ctrl+Alt+B.
- Toggle input QWERTY: Shift+Alt+Q.
- Tombol QWERTY: X untuk oktaf naik, Z untuk oktaf turun, lalu A (C), W (C#), S (D), E (Eb), D (E), F (F), T (F#), G (G), Y (Ab), H (A), U (Bb), J (B), K (C di atasnya).

### 3.9 Guitar tab dan Fretboard
- Ganti fret: angka 0, 1, 2, 3, dan seterusnya, atau dua digit.
- Gerak kiri dan kanan dalam birama: 0 dan 1.
- Gerak naik dan turun senar: 3 dan 2. Ke senar atas atau bawah: Ctrl+3 dan Ctrl+2.
- Bend: J. Pre-bend, slide, dan notehead dalam kurung: -, titik, dan 1 pada layout kedua.
- Kres seperempat nada: = (tombol utama).
- Fretboard: Ctrl+Alt+E.
- Guitar notation dan tab (3.8) serta lute tablature (Ultimate, 3.9) juga tersedia.

### 3.10 Tuplet
- Triplet: Ctrl+3. Tuplet lain: Ctrl+2 sampai Ctrl+9.

### 3.11 Transposing dan transformasi
- Transpose (Note Input > Transpose): Shift+T.
- Arrange (Note Input > Arrange > Arrange): Ctrl+Shift+V.
- Arrange Styles: Edit Arrange Styles (Ultimate, 3.17).
- Transformations (3.18): mengubah notasi dengan aturan tertentu.
- HyperControl (3.24): kontrol berbasis keyboard untuk mengedit.
- Plug-in Ultimate di Note Input: Accidentals (3.19), Composing Tools (3.20), Notes and Rests (3.21), Simplify Notation (3.22), Tuplets (3.23).

### 3.12 Ideas
- Simpan potongan musik ke Ideas: Shift+I (Capture Idea).
- Tampilkan Ideas: Ctrl+Alt+I.

### 3.13 Cues (Ultimate)
- Paste as Cue: Ctrl+Shift+Alt+V.
- Enter pada F8 untuk cue note.

---

## 4. Seleksi, pengeditan, dan pencarian

### 4.1 Seleksi
- Pilih satu bar: klik staf (hindari nada).
- Pilih bar di semua staf: Ctrl+klik staf.
- Pilih semua bar di satu staf (satu sistem): klik ganda staf.
- Pilih semua bar di semua staf (satu sistem): Ctrl+klik ganda staf.
- Pilih semua bar di satu staf seluruh partitur: klik tiga kali staf.
- Select Bars (Home > Bars): Ctrl+Alt+A.
- System passage: Shift+Alt+A.
- Perpanjang passage ke objek: Shift+klik.
- Perpanjang passage per nada: Shift+0 dan Shift+1.
- Perpanjang passage per birama: Ctrl+Shift+0 dan Ctrl+Shift+1.
- Perpanjang passage per staf: Shift+3 dan Shift+2.
- Pilih semua: Ctrl+A.
- Pilih semua notehead dalam akor (Select More): Ctrl+Shift+A atau klik ganda.
- Pilih teks dengan gaya sama di staf (Select More): Ctrl+Shift+A.
- Pilih dengan marquee: Shift+seret di kertas.
- Tambah atau hapus dari seleksi: Ctrl+klik.
- Pilih graphic (Home > Clipboard): Alt+G.
- Kosongkan seleksi: Esc.

### 4.2 Filters and Find (Home > Select, Home > Filters and Find)
- Advanced Filter: Ctrl+Shift+Alt+F.
- Filter Dynamics: Shift+Alt+D.
- Filter Voice 1 sampai 4: Ctrl+Shift+Alt+1 sampai 4.
- Filter nada atas, kedua, ketiga, bawah, atau nada tunggal: Ctrl+Alt+1, 2, 3 dan Ctrl+Shift+Alt+B.
- Find: Ctrl+F. Find Next: Ctrl+G.

### 4.3 Staff Filters (Ultimate, sejak 2025.4)
- Menampilkan satu voice atau satu pemain saja di staf. Jenis filter: Voices 1 sampai 4 dan Players 1 sampai 2.
- Tambah filter: Home > Instruments > Add Staff Filter, atau Command Search.
- Dekondensi dua pemain dengan Parts > Decondense > "Two Players" menghasilkan dua Dynamic Parts yang sudah difilter.
- Pengaturan yang diperlukan: nonaktifkan "Respace includes hidden notes and rests" di File > Preferences > Note Input > Editing, serta aktifkan "Use bar rests and multirests when all notes and rests in a bar are hidden" di Appearance > Engraving Rules.

### 4.4 Passage dan langkah
- Undo: Ctrl+Z. Redo: Ctrl+Y.
- Undo History: Ctrl+Shift+Z. Redo History: Ctrl+Shift+Y.
- Cut: Ctrl+X. Copy: Ctrl+C. Paste: Ctrl+V.
- Copy ke posisi klik: Alt+klik. Dengan posisi vertikal default: Shift+Alt+klik.
- Capture Idea: Shift+I.
- Repeat (nada, akor, passage, teks, garis, dan lainnya): R.
- Hapus: Backspace atau Delete.
- Hapus bar (Home > Bars > Delete): Ctrl+Backspace.
- Flip (batang nada, slur, tuplet, tie, dan lainnya): X.
- Tukar voice 1 dan 2: Shift+V.
- Respell (Notes > Input Notes > Respell): Return.
- Pindah nada ke staf atas atau bawah: Ctrl+Shift+3 dan Ctrl+Shift+2.
- Standard notehead: Shift+Alt+0. Ganti notehead: Shift+Alt+0 sampai 9 (atau dua digit). Notehead berikutnya: Shift+=. Sebelumnya: Shift+-.
- Hide or Show: Ctrl+Shift+H.
- Color: Ctrl+J. Re-apply color: Ctrl+Shift+J.
- Equivalent Chord Text: Ctrl+Shift+K.
- Revoice Chord Diagram: Ctrl+Shift+Alt+K.
- Swap voices: Shift+V.

### 4.5 Penambahan bar
- Tambah bar di akhir: Ctrl+B.
- Tambah satu bar: Ctrl+Shift+B.
- Tambah bar tidak beraturan: Alt+B.
- Ubah instrumen: Ctrl+Shift+Alt+I.
- Tambah atau hapus instrumen: I.

### 4.6 Edit Instruments (Ultimate)
- Mengatur definisi instrumen, termasuk staff type dan tablature. Versi 2026.6 mengubah default banjo sehingga senar kelima dimulai di fret 6, dengan pilihan untuk fret 1 lama.

---

## 5. Notasi dan simbol

| Kategori | Isi (menurut manual 2020.3) |
|---|---|
| Clefs | Kunci notasi |
| Key signatures | Tanda kunci |
| Time signatures | Tanda birama. Courtesy time signature diatur di Engraving Rules (lihat 8.3) |
| Free rhythm | Irama bebas (Ultimate) |
| Barlines | Garis birama |
| Lines | Garis dan perluasan teks (Ultimate untuk Edit Lines) |
| Hairpins | Crescendo dan diminuendo: H dan Shift+H. Perpanjang dengan Space. |
| Slurs | Slur: S. Perpanjang dengan Space. |
| Symbols | Simbol: Z. Edit Symbols tersedia di Ultimate. |
| Noteheads | Bentuk notehead |
| Percussion | Notasi perkusi |
| Beam groups | Kelompok balok |
| Beam positions | Posisi balok |
| Beamed rests dan stemlets | Istirahat berbalok dan stemlet (Ultimate) |
| Importing graphics | Impor gambar |
| Brackets dan braces | Kurung dan kurung kurawal |
| Accidentals | Tanda kres dan mol |
| Arpeggios | Arpeggio |
| Articulations | Artikulasi |
| Grace notes | Grace note |
| Jazz articulations | Artikulasi jazz |
| Repeat bars | Tanda pengulangan |
| Stems dan leger lines | Batang nada dan garis bantu |
| Ties | Tie |
| Tremolos | Tremolo |

Tombol penting:
- Garis: L. Kunci: K. Tanda birama: T. Clef: Q. Simbol: Z. Rehearsal mark: Ctrl+R. Chord symbol: Ctrl+K.

---

## 6. Teks

### 6.1 Jenis teks
- Expression: Ctrl+E.
- Technique: Ctrl+T.
- Tempo: Ctrl+Alt+T.
- Lyrics line 1: Ctrl+L. Lyrics line 2: Ctrl+Alt+L.
- Rehearsal marks (5.12 di manual), bar numbers (5.13), page numbers (5.14).
- Figured bass dan Roman numerals (5.3).
- Instrument names (5.4).
- Lyrics (5.7). Chord symbols (5.8, edit di 5.9).
- Guitar scale diagrams (Ultimate, 5.11).
- Wildcards (5.16): $concertpitch sejak 2026.6, menampilkan "Concert Pitch" atau "Transposing Score" tergantung tampilan.

### 6.2 Pengeditan teks
- Mulai edit: Return, F2, atau klik ganda.
- Selesai edit: Esc.
- Pindah karakter: 0 dan 1. Pindah kata: Ctrl+0 dan Ctrl+1.
- Awal atau akhir baris: Home dan End. Awal atau akhir teks: Ctrl+Home dan Ctrl+End.
- Pilih kata: klik ganda.
- Pilih karakter berikutnya atau sebelumnya: Shift+0 dan Shift+1.
- Hapus karakter: Backspace dan Delete. Hapus kata: Ctrl+Backspace dan Ctrl+Delete.
- Paragraf baru: Return. Baris baru: Shift+Return.
- Tebal, miring, garis bawah: Ctrl+B, Ctrl+I, Ctrl+U.
- Font default: Ctrl+Alt+Spasi.
- Lanjut ke nada atau ketukan berikutnya (lirik, chord symbol, figured bass, fingering): Spasi.
- Tanda hubung ke nada berikutnya (lirik): tanda hubung.
- Elision (lirik): garis bawah (_).
- Spasi tak terpisah: Ctrl+Spasi. Tanda hubung tak terpisah: Ctrl+tanda hubung.
- Karakter khusus: Alt+nomor dari Character Map. Beberapa huruf beraksen memiliki kombinasi sendiri (misalnya Ctrl+Shift+Alt+A untuk à).
- Tanda kutip cerdas: Alt+2 dan Shift+Alt+2 untuk tanda kutip ganda, Alt+' dan Shift+Alt+' untuk tanda kutip tunggal.
- Simbol © : Ctrl+Shift+C. Simbol tempo: Ctrl+Shift+4 untuk $, Ctrl+0 untuk Ø.
- Metric modulation: Ctrl+[ dan Ctrl+].
- Diagram pedal harpa: Ctrl+Alt+7, 8, 9, dan + (keypad).

---

## 7. Putar dan audio

### 7.1 Transport dan kontrol
- Main atau berhenti: Spasi. Ulang: Ctrl+Spasi.
- Mulai dari seleksi: P.
- Mundur dan maju (langkah 0,2 detik): [ dan ]. Per frame: Shift+[ dan Shift+].
- Berhenti: Esc.
- All Notes Off: Shift+O.
- Pindahkan playback line ke awal: Ctrl+[. Ke akhir: Ctrl+]. Ke seleksi: Y. Ke playback line: Shift+Y.
- Live Playback: Ctrl+Shift+Alt+L.
- Mixer: M (tampil atau sembunyi). Ctrl+Alt+M juga tersedia.
- Hit Points: Shift+Alt+P.
- Playback: Ctrl+Alt+Y.

### 7.2 Playback Devices (Play > Setup > Playback Devices)
- Perangkat suara: sound set Sibelius Sounds dan Ultimate Sounds, virtual instrument, dan plug-in.
- Format plug-in virtual instrument: Audio Units (hanya macOS), VST2, dan VST3 (sejak 2026.5). VST3 dapat dipakai sebagai instrumen virtual atau untuk pemrosesan audio di Mixer.
- Sibelius memindai folder plug-in saat pertama kali dijalankan.

### 7.3 Mixer
- Mixer memiliki kontrol per track, termasuk pemrosesan audio VST3, AU, dan VST2.

### 7.4 Interpretasi dan performa (Play > Interpretation)
- Live Tempo: tempo mengikuti pemain atau indikasi di partitur.
- Live Playback: pemutaran langsung dari input.
- Interpretation: aturan bagaimana Sibelius menafsirkan partitur saat diputar.
- Performance: pengaturan performa.
- Playback Dictionary (Ultimate): kamus yang menghubungkan teks dan simbol dengan efek pemutaran. Mencakup Staff Filter Control.
- Playback plug-ins (Ultimate, 6.12).

### 7.5 Repeat dan video
- Repeats (6.9): pengulangan dalam pemutaran.
- Video (6.10): sinkronisasi dengan video.
- Timecode dan hit points (6.11): untuk sinkronisasi film.

### 7.6 Sound dan MIDI
- MIDI for beginners (6.14). Virtual instruments for beginners (6.15). Working with virtual instruments (6.16).
- ReWire (6.17).
- MIDI messages (6.18).
- SoundWorld (6.19, Ultimate).
- Impor MIDI: File > Opening MIDI files, Importing MIDI files.
- Ekspor audio: File > Exporting audio files (1.13). Ekspor video (1.14). Ekspor MIDI (1.16).

---

## 8. Tata letak dan penulisan

### 8.1 Document Setup (Ctrl+D)
- Ukuran kertas, margin, dan orientasi.
- Judul dan halaman kosong (7.2).
- Staff spacing (7.3): jarak antarstaf.
- Focus on Staves (Ultimate, 7.4): Ctrl+Alt+F.

### 8.2 Layout Tab
- Magnetic Layout (7.5): objek bergeser otomatis untuk menghindari tumpang tindih. Dijelaskan di halaman produk sebagai fitur layout yang menjaga jarak tetap saat menulis.
- Auto Breaks (7.6): pemisah otomatis baris dan halaman. Ctrl+Shift+M untuk Use Multirests dalam Auto Breaks.
- Breaks (7.7): pemisah manual. System Break: Return. Page Break: Ctrl+Return. Special Page Break: Ctrl+Shift+Return.
- Multirests (7.8): rangkaian istirahat yang dikompres.
- Layout and formatting (Ultimate, 7.9).
- Attachment (7.10): lampiran.
- Hide Empty Staves: Ctrl+Shift+Alt+H. Show Empty Staves: Ctrl+Shift+Alt+S.
- Lock Format: Ctrl+Shift+L. Unlock Format: Ctrl+Shift+U.
- Make Into System: Shift+Alt+M. Make Into Page: Ctrl+Shift+Alt+M.
- Align in a Row: Ctrl+Shift+R. Align in a Column: Ctrl+Shift+C.
- Reset Note Spacing: Ctrl+Shift+N. Reset Position: Ctrl+Shift+P. Reset Design: Ctrl+Shift+D.
- Reset to Score Position: Ctrl+Shift+Alt+P. Reset to Score Design: Ctrl+Shift+Alt+D.

### 8.3 Engraving Rules (Appearance > Engraving Rules, Ctrl+Shift+E)
Aturan yang disebut dalam What's New:
- Bar Rests: "Show bar rests" (2026.5), "Hide Bar Rests" untuk staf yang dijembatani balok (2026.2).
- Beams and Stems > Beam Positions: "Avoid cross-staff beam corners by placing primary beam on the side of the first note" (2026.2).
- Notes and Tremolos: "Double note values for whole notes and longer durations" (2026.2).
- Time Signatures: "Add courtesy time signatures", dengan pilihan On Every page, On Each spread, atau On Each new section (2025.10 dan 2025.12).
- Accidentals and Dots: "Rules for accidentals apply to crossstaff notes" (2026.6).
- Ties 2: "Rules for ties apply to cross-staff notes" (2026.8).

### 8.4 Note Spacing (Appearance > Note Spacing)
- Auto-Respace: aktif secara default (2025.7). Bila dinonaktifkan, tata letak nada manual dipertahankan, tetapi menambah atau menghapus nada tetap memicu respasi.
- Reset Note Spacing: Ctrl+Shift+N.

### 8.5 House Style dan font
- House Style (8.2): gaya penulisan default untuk partitur.
- Default Positions (Ultimate, 8.4). Order (Ultimate, 8.5).
- Music fonts (8.6): pemilihan font musik.
- Edit Text Styles: Ctrl+Shift+Alt+T (5.6, Ultimate).
- Light dan Dark theme: File > Preferences > Appearance.
- Textures: dipindah ke Appearance (2026.2), dengan tombol Restore Defaults.

---

## 9. Parts (Ultimate)

- Working with parts (9.1). Editing parts (9.2). Multiple Part Appearance (9.3). Extracting parts (9.4).
- Parts > Parts & Score Subsets > Change Order (2025.12): urutan kustom untuk subset dan parts. Urutan partitur penuh tidak berubah.
- Cloud Sharing (2026.5): web viewer dapat menampilkan subset dan parts, dengan pilihan Full Score (default aktif), Subsets, dan Parts. Ada ikon Subsets/Parts di toolbar viewer. Push memberi tahu semua tampilan yang terbuka untuk memperbarui.
- QR code per partitur (2026.5): dari ikon Share di Cloud Sharing Browser.
- Parts menu: Decondense (Two Players).

---

## 10. Review

- Annotations (10.1). Comments (10.2). Highlight (10.3). Versions (10.4). Restrictions (10.5).
- Analysis plug-ins (10.6, Ultimate). Proof-reading plug-ins (10.7, Ultimate).
- Compare (show/hide): Ctrl+Alt+C.
- Versi: fitur untuk menyimpan dan membandingkan versi.

---

## 11. View dan jendela

- Document view (11.1). Timeline (11.2, Ultimate). Shortcut untuk Timeline tidak tercantum dalam ekstrak.
- Zoom (11.3). Invisibles (11.4). Panels (11.5). Window options (11.6).
- Video (show/hide): Ctrl+Alt+V.
- Hide/Show Tool Windows: Ctrl+Alt+X.
- Hidden Objects: Shift+Alt+H. Object Rulers: Shift+Alt+R. Staff Rulers: Ctrl+Shift+Alt+R.

---

## 12. File, berbagi, impor, dan ekspor

### 12.1 File (menurut 1.1 sampai 1.29)
- Working with files (1.1). Sharing dan emailing files (1.2). Sharing on the web (1.3).
- Starting a new score (1.4). Opening files from previous versions (1.5).
- Opening MIDI files (1.6). Importing MIDI files (1.7). Opening MusicXML files (1.8).
- PhotoScore Lite (1.9). AudioScore Lite (1.10).
- Splitting and joining scores (1.11, Ultimate).
- Printing (1.12).
- Exporting audio (1.13), video (1.14), graphics (1.15), MIDI (1.16), MusicXML (1.17), previous versions (1.18), Avid Scorch (1.19), PDF (1.20), manuscript paper (1.21, Ultimate).
- Classroom Control (1.22, Ultimate). Worksheet Creator (1.23, Ultimate). Adding your own worksheets (1.24, Ultimate).
- Plug-ins (1.25, Ultimate). Avid Link (1.26).
- Preferences (1.27). Display settings (1.28). Keyboard shortcuts (1.29).

### 12.2 Berbagi
- Cloud Sharing (Home > Cloud Sharing). Web viewer. Kode QR. Subset dan parts (2026.5).
- Mobile auto-save (2026.6): simpan otomatis setiap perubahan. Mati secara default. Diaktifkan lewat tombol Back yang ditekan lama di aplikasi mobile.

### 12.3 Impor dan ekspor
- Impor: MIDI, MusicXML, PhotoScore Lite, AudioScore Lite. Produk halaman menyebut impor MusicXML dan MIDI yang mempertahankan data performa, artikulasi, dan frasa.
- Ekspor: audio, video, gambar, MIDI, MusicXML, PDF, Avid Scorch, dan format versi lama.

---

## 13. Plug-in dan ManuScript

- Plug-ins gallery (Home > Plug-ins). Custom plug-in folders dapat ditambahkan di sana.
- Batch Processing (2.14, Ultimate).
- Jumlah plug-in: Sibelius 38. Sibelius Ultimate lebih dari 140. Sibelius First tidak ada.
- ManuScript: bahasa skrip Sibelius. Contoh di 2025.4: CommandID staff filter seperti staff_filter_voice_1 sampai staff_filter_voice_4, staff_filter_player_1, staff_filter_player_2, dan activate_deactivate_staff_filter. Versi 2026.6 menambahkan dan mengubah pengaturan banjo di ManuScript.
- Variabel baru: RestoreOriginalItemAfterSingleBarSelection pada objek Score (2025.10, Ultimate).

---

## 14. Shortcut keyboard (kolom Windows)

Sumber: Sibelius Reference Guide 2020.3, bagian Keyboard shortcuts (hlm. 829 sampai 836). Kolom Mac tidak disalin, karena di sumber ditulis dengan karakter simbol font. Verifikasi ulang terhadap manual bila diperlukan.

### Berkas
| Aksi | Windows |
|---|---|
| New | Ctrl+N |
| Open | Ctrl+O |
| Close | Ctrl+F4 atau Ctrl+W |
| Close All | Ctrl+Alt+W |
| Save | Ctrl+S |
| Save As | Ctrl+Shift+S |

### Membuat nada
| Aksi | Windows |
|---|---|
| Input Notes (Notes > Input Notes) | N |
| Nilai nada y/x/e/q/h/w | 1 sampai 6 (keypad) |
| Kres, kres silang, mol (on/off) | 7, 8, 9 (keypad) |
| Artikulasi (on/off) | Tombol keypad sesuai (lihat 3.2) |
| Titik ritmik | . (titik) |
| Buat nada | A sampai G, atau mainkan nada di keyboard MIDI |
| Buat istirahat | 0 (keypad) |
| Tambah interval di atas | 1 sampai 9 (keyboard utama) |
| Tambah interval di bawah | Shift+1 sampai 9 (keyboard utama) |
| Tambah nada di atas | Shift+A sampai G |
| Tie (on/off) | Enter (keypad) |
| Mulai voice baru | N, lalu Alt+2, Alt+3, Alt+4 |

### Flexi-time
| Aksi | Windows |
|---|---|
| Flexi-time | Ctrl+Shift+F |
| Berhenti Flexi-time | Spasi |
| Opsi Flexi-time | Ctrl+Shift+O |

### Pengeditan nada
| Aksi | Windows |
|---|---|
| Edit pitch | A sampai G, atau mainkan nada di keyboard MIDI |
| Edit nilai nada, mulai atau berhenti input ulang | 1 sampai 6 (keypad) |
| Edit kres | 7, 8, 9 (keypad) |
| Edit artikulasi | Tombol keypad sesuai |
| Ubah menjadi istirahat | Delete atau Backspace |
| Ubah menjadi istirahat individu | 0 pada layout keypad pertama |
| Respell | Return (keyboard utama) |
| Pindah nada ke staf atas atau bawah | Ctrl+Shift+3 atau 2 |
| Notehead standar | Shift+Alt+0 (keyboard utama) |
| Ganti notehead | Shift+Alt+0 sampai 9, atau dua digit |
| Notehead berikutnya | Shift+= |
| Notehead sebelumnya | Shift+- |
| Tukar voice 1 dan 2 | Shift+V |
| Transpose | Shift+T |
| Arrange | Ctrl+Shift+V |

### Keyboard window
| Aksi | Windows |
|---|---|
| Toggle input QWERTY | Shift+Alt+Q |
| Oktaf naik dan turun (QWERTY) | X dan Z |

### Membuat objek
| Aksi | Windows |
|---|---|
| Menu Create | Shift+F10, atau klik kanan saat tidak ada seleksi |
| Tambah bar di akhir | Ctrl+B |
| Tambah satu bar | Ctrl+Shift+B |
| Tambah bar tidak beraturan | Alt+B |
| Clef | Q |
| Chord Symbol | Ctrl+K |
| Tambah komentar | Shift+Alt+C |
| Tambah atau hapus instrumen | I |
| Ubah instrumen | Ctrl+Shift+Alt+I |
| Key signature | K |
| Line | L |
| Slur | S (Spasi untuk memperpanjang) |
| Hairpin crescendo atau diminuendo | H atau Shift+H (Spasi untuk memperpanjang) |
| Rehearsal Mark | Ctrl+R |
| Symbol | Z |
| Time signature | T |
| Triplet | Ctrl+3 (keyboard utama) |
| Tuplet lain | Ctrl+2 sampai 9 (keyboard utama) |

### Membuat teks
| Aksi | Windows |
|---|---|
| Expression | Ctrl+E |
| Lyrics line 1 | Ctrl+L |
| Lyrics line 2 | Ctrl+Alt+L |
| Technique | Ctrl+T |
| Tempo | Ctrl+Alt+T |

### Mengedit teks
| Aksi | Windows |
|---|---|
| Mulai edit | Return (keyboard utama), F2, atau klik ganda |
| Selesai edit | Esc |
| Pindah karakter kiri dan kanan | 0 dan 1 |
| Pindah kata kiri dan kanan | Ctrl+0 dan Ctrl+1 |
| Awal atau akhir baris | Home dan End |
| Awal atau akhir teks | Ctrl+Home dan Ctrl+End |
| Pilih kata | Klik ganda |
| Pilih karakter berikutnya atau sebelumnya | Shift+0 dan Shift+1 |
| Pilih sampai akhir atau awal kata | Ctrl+Shift+0 dan Ctrl+Shift+1 |
| Pilih sampai akhir atau awal teks | Ctrl+Shift+Home dan Ctrl+Shift+End |
| Pilih semua teks | Ctrl+A |
| Hapus karakter sebelum atau sesudah | Backspace dan Delete |
| Hapus kata sebelum atau sesudah | Ctrl+Backspace dan Delete |
| Ganti teks terpilih | Ketik teks baru |
| Paragraf baru | Return atau Enter |
| Baris baru | Shift+Return |
| Tebal, miring, garis bawah | Ctrl+B, Ctrl+I, Ctrl+U |
| Font default | Ctrl+Alt+Spasi |
| Lanjut ke nada atau ketukan berikutnya | Spasi |
| Tanda hubung ke nada berikutnya (lirik) | Tanda hubung (-) |
| Elision (lirik) | Garis bawah (_) |
| Spasi tak terpisah | Ctrl+Spasi |
| Expression f, m, n, p, r, s, z | Ctrl+F, M, N, P, R, S, dan Ctrl+Shift+Z |
| Expression cresc. dan dim. | Ctrl+Shift+C dan Ctrl+Shift+D |
| Simbol nada dalam teks | Ctrl+1, 2, 3, dan seterusnya (keypad) |
| Huruf à, è, ì, ò, ù | Ctrl+Shift+Alt+A, E, I, O, U |
| Huruf á, é, í, ó, ú | Ctrl+Shift+A, E, I, O, U |
| Tanda kutip ganda cerdas | Alt+2 dan Shift+Alt+2 |
| Tanda kutip tunggal cerdas | Alt+' dan Shift+Alt+' |
| Elipsis … | Alt+0133 (keypad) |
| © | Ctrl+Shift+C |
| \| (Lyricist, Title, Copyright) | Ctrl+Shift+P |
| $ (tempo) | Ctrl+Shift+4 |
| Ø (tempo) | Ctrl+0 |
| < dan > (metric modulation) | Ctrl+[ dan Ctrl+] |
| Diagram pedal harpa | Ctrl+Alt+7, 8, 9, dan + (keypad) |

### Gitar
| Aksi | Windows |
|---|---|
| Ganti fret | 0, 1, 2, 3, dan seterusnya (atau dua digit) |
| Gerak kiri dan kanan dalam birama | 0 dan 1 |
| Gerak naik dan turun senar | 3 dan 2 |
| Ke senar atas atau bawah | Ctrl+3 dan Ctrl+2 |
| Bend | J (Spasi untuk memperpanjang) |
| Pre-bend, slide, notehead dalam kurung | - , titik, dan 1 pada layout keypad kedua |
| Kres seperempat nada (tampil 0,5) | = (keyboard utama) |

### Playback dan video
| Aksi | Windows |
|---|---|
| Main atau berhenti | Spasi |
| Ulang | Ctrl+Spasi |
| Mulai dari seleksi | P |
| Mundur dan maju (0,2 detik) | [ dan ] |
| Mundur dan maju per frame | Shift+[ dan Shift+] |
| Berhenti | Esc |
| All Notes Off | Shift+O |
| Playback line ke awal | Ctrl+[ |
| Playback line ke akhir | Ctrl+] |
| Playback line ke seleksi | Y |
| Ke playback line | Shift+Y |
| Live Playback | Ctrl+Shift+Alt+L |
| Mixer (tampil atau sembunyi) | M |
| Hit Points | Shift+Alt+P |

### Pengeditan objek
| Aksi | Windows |
|---|---|
| Undo | Ctrl+Z |
| Redo | Ctrl+Y |
| Undo History | Ctrl+Shift+Z |
| Redo History | Ctrl+Shift+Y |
| Cut | Ctrl+X |
| Copy | Ctrl+C |
| Copy ke posisi klik | Alt+klik |
| Copy ke posisi klik, posisi vertikal default | Shift+Alt+klik |
| Capture Idea | Shift+I |
| Paste | Ctrl+V |
| Paste as Cue | Ctrl+Shift+Alt+V |
| Repeat | R |
| Delete | Backspace atau Delete |
| Hapus bar (Home > Bars > Delete) | Ctrl+Backspace |
| Flip | X |
| Voice 1, 2, 3, 4, semua voice | Alt+1, 2, 3, 4, 5 (keyboard utama) |
| Hide or Show | Ctrl+Shift+H |
| Color | Ctrl+J |
| Re-apply Color | Ctrl+Shift+J |
| Equivalent Chord Text | Ctrl+Shift+K |
| Revoice Chord Diagram | Ctrl+Shift+Alt+K |

### Navigasi
| Aksi | Windows |
|---|---|
| Pilih objek pertama di halaman (jika tidak ada seleksi) | Tab |
| Pilih objek berikutnya atau sebelumnya | Tab dan Shift+Tab |
| Pilih nada, akor, atau istirahat sebelumnya atau berikutnya | 0 dan 1 |
| Pilih awal bar sebelumnya atau berikutnya | Ctrl+0 dan Ctrl+1 |
| Pilih bagian nada, atau akhir, tengah, atau keseluruhan garis | Alt+0 dan Alt+1 |
| Pilih nada, tremolo, batang, atau artikulasi di atas atau bawah dalam akor | Alt+3 dan Alt+2 |
| Pilih nada terdekat di voice berikutnya pada staf yang sama | Shift+Alt+3 dan Shift+Alt+2 |
| Pilih nada tertinggi atau terendah di staf berikutnya | Ctrl+Alt+3 dan Ctrl+Alt+2 |
| Gerak satu layar ke atas atau bawah | Page Up dan Page Down |
| Gerak satu layar ke kiri atau kanan | Home dan End |
| Gerak sedikit ke atas atau bawah | Alt+Page Up dan Alt+Page Down |
| Gerak sedikit ke kiri atau kanan | Alt+Home dan Alt+End |
| Ke atas atau bawah halaman | Ctrl+Page Up dan Ctrl+Page Down |
| Ke halaman pertama atau terakhir | Ctrl+Home dan Ctrl+End |
| Ke awal seleksi | Shift+Home |
| Ke akhir seleksi | Shift+End |
| Go To > Bar (Home > Edit) | Ctrl+Alt+G |
| Go To > Page (Home > Edit) | Ctrl+Shift+G |
| Zoom masuk atau keluar | Ctrl+= dan Ctrl+- |
| Zoom 100% | Ctrl+1 |
| Zoom fit to page | Ctrl+0 |

### Memindahkan objek
| Aksi | Windows |
|---|---|
| Pindah objek, langkah lebih besar (default 1 spasi) | Ctrl+3, 2, 0, 1 |
| Pindah objek, menempel ke posisi bagus | Shift+seret |
| Pindah staf ke atas atau bawah (langkah lebih besar) | Ctrl+Alt+3 dan Ctrl+Alt+2, atau seret |
| Pindah staf secara independen | Ctrl+Shift+Alt+3 dan 2, atau Shift+seret |
| Pindah nada, istirahat, kres, titik ritmik, akhir tie | Ctrl+Shift+Alt+0 dan 1 |
| Pindah nada ke nada atau istirahat sebelumnya atau berikutnya (tukar tempat) | Ctrl+Alt+0 dan 1 |
| Pindah ujung garis atau lirik ke spasi nada berikutnya | Spasi dan Shift+Spasi |

### Seleksi banyak dan passage
| Aksi | Windows |
|---|---|
| Pilih bar | Klik staf (hindari nada) |
| Pilih bar di semua staf | Ctrl+klik staf |
| Pilih semua bar di satu staf (satu sistem) | Klik ganda staf |
| Pilih semua bar di semua staf (satu sistem) | Ctrl+klik ganda staf |
| Pilih semua bar di satu staf seluruh partitur | Klik tiga kali staf |
| Pilih bar (Home > Bars) | Ctrl+Alt+A |
| System Passage (Home > Select) | Shift+Alt+A |
| Perpanjang passage ke objek | Shift+klik |
| Perpanjang passage per nada atau istirahat | Shift+0 dan Shift+1 |
| Perpanjang passage per bar | Ctrl+Shift+0 dan Ctrl+Shift+1 |
| Perpanjang passage per staf | Shift+3 dan Shift+2 |
| Pilih semua | Ctrl+A |
| Pilih semua notehead dalam akor | Ctrl+Shift+A atau klik ganda |
| Pilih objek dengan marquee | Shift+seret di kertas |
| Tambah atau hapus objek dari seleksi | Ctrl+klik |
| Pilih graphic (Home > Clipboard) | Alt+G |
| None (Home > Select) | Esc |

### Filter dan Find
| Aksi | Windows |
|---|---|
| Advanced Filter (Home > Select) | Ctrl+Shift+Alt+F |
| Filter Dynamics | Shift+Alt+D |
| Filter Voice 1 sampai 4 | Ctrl+Shift+Alt+1 sampai 4 |
| Filter nada atas, kedua, ketiga, bawah, atau nada tunggal | Ctrl+Alt+1, 2, 3, dan Ctrl+Shift+Alt+B |
| Find | Ctrl+F |
| Find Next | Ctrl+G |

### Layout
| Aksi | Windows |
|---|---|
| Document Setup | Ctrl+D |
| Hide Empty Staves | Ctrl+Shift+Alt+H |
| Show Empty Staves | Ctrl+Shift+Alt+S |
| Focus on Staves | Ctrl+Alt+F |
| System Break on/off | Return (keyboard utama) |
| Page Break on/off | Ctrl+Return (keyboard utama) |
| Special Page Break | Ctrl+Shift+Return (keyboard utama) |
| Lock Format | Ctrl+Shift+L |
| Unlock Format | Ctrl+Shift+U |
| Make Into System | Shift+Alt+M |
| Make Into Page | Ctrl+Shift+Alt+M |
| Align in a Row | Ctrl+Shift+R |
| Align in a Column | Ctrl+Shift+C |
| Reset Note Spacing | Ctrl+Shift+N |
| Reset Position | Ctrl+Shift+P |
| Reset Design | Ctrl+Shift+D |
| Reset to Score Position | Ctrl+Shift+Alt+P |
| Reset to Score Design | Ctrl+Shift+Alt+D |
| Condense atau expand note spacing | Shift+Alt+0 dan 1 |
| Use Multirests (Auto Breaks) on/off | Ctrl+Shift+M |

### House Style
| Aksi | Windows |
|---|---|
| Engraving Rules | Ctrl+Shift+E |
| Edit Text Styles | Ctrl+Shift+Alt+T |

### Opsi tampilan
| Aksi | Windows |
|---|---|
| Panorama | Shift+P |
| Hidden Objects | Shift+Alt+H |
| Object Rulers | Shift+Alt+R |
| Staff Rulers | Ctrl+Shift+Alt+R |
| Transposing Score | Ctrl+Shift+T |
| Navigator | Ctrl+Alt+N |
| Keypad | Ctrl+Alt+K |
| Keyboard | Ctrl+Alt+B |
| Fretboard | Ctrl+Alt+E |
| Playback | Ctrl+Alt+Y |
| Mixer | Ctrl+Alt+M atau M |
| Ideas | Ctrl+Alt+I |
| Parts | Ctrl+Alt+R |
| Compare | Ctrl+Alt+C |
| Video | Ctrl+Alt+V |
| Hide or Show Tool Windows | Ctrl+Alt+X |
| Pindah antara partitur penuh dan part | W |
| Next Part | Ctrl+# |
| Previous Part | Ctrl+Shift+# |
| Full Screen | Ctrl+U |

### Jendela dan dialog
| Aksi | Windows |
|---|---|
| Inspector | Ctrl+Shift+I |
| Pindah ke kotak berikutnya atau sebelumnya dalam dialog | Tab dan Shift+Tab |
| Pilih item berurutan dari daftar | Shift+klik atau seret |
| Pilih item terpisah dari daftar | Ctrl+klik |
| OK | Return atau Enter |
| Cancel | Esc |
| Layout keypad | F7 sampai F12 |
| Layout keypad berikutnya | + (keypad) |
| Kembali ke layout pertama | F7 atau Shift+- (keypad) |
| Menu edit kontekstual | Shift+F10 atau klik kanan pada objek terpilih |
| Pindah jendela | Alt+Tab |

### Lain-lain
| Aksi | Windows |
|---|---|
| Sibelius Reference Guide | F1 |
| Print | Ctrl+P |
| Preferences | Ctrl+, |
| Keluar | Alt+F4 atau Ctrl+Q |

---

## 15. Perubahan per versi (2025.4 sampai 2026.8)

| Versi | Fitur atau perubahan utama | Tingkatan |
|---|---|---|
| 2025.4 | Staff Filters (voice dan pemain). File format .sib baru | Ultimate (staff filters) |
| 2025.7 | Batas staf First 4 ke 8, Artist 16 ke 24. Dynamic feature sets (tingkatan). Auto-Respace. Status Bar baru. File Browser Android | First dan Artist |
| 2025.10 | Welcome window. Courtesy time signatures. Launch options. Kontras warna ribbon. Variabel ManuScript | Ultimate (ManuScript) |
| 2025.12 | Custom Parts Order. Courtesy time signatures diperluas | Ultimate (Custom Parts Order) |
| 2026.2 | Tema Dark. Textures dipindah ke Appearance. Beam corner cross-staff. Hide Bar Rests. Double note values | Tidak disebut |
| 2026.5 | VST3. Cloud Sharing subset dan parts. Update notifications. QR code. Show bar rests | Tidak disebut |
| 2026.6 | Cross-staff accidentals. Mobile auto-save. Wildcard $concertpitch. Banjo tab (fret 6) | Tidak disebut |
| 2026.8 | Line style text. Cross-staff ties. Spotlight macOS | Tidak disebut |

---

## 16. Implikasi untuk prompt notasi kepatihan

Hal ini ditemukan saat membandingkan dengan prompt v3.1 (bagian `benchmark` di `prompt-notasi-kepatihan-v3.xml`). Perlu diperbaiki sebelum prompt dipakai:

1. **"Speedy Entry" bukan istilah Sibelius.** Hasil pencarian untuk istilah itu hanya menampilkan manual Finale. Padanan Sibelius yang sesuai adalah Keypad dan alphabetic input (duration before pitch sebagai default), serta pitch before duration sebagai opsi. Mapping di prompt sebaiknya memakai dua mode ini.
2. **"Score Explorer" tidak ditemukan dalam sumber Sibelius.** Daftar isi manual 2020.3 tidak memuatnya. Padanan terdekat di Sibelius: Navigator (panel), Filters and Find, dan Timeline (Ultimate).
3. **"Properties" diganti Inspector.** Sibelius Ultimate memakai Inspector (Ctrl+Shift+I). Bagian Properties di prompt bisa memakai nama "Inspector" sebagai acuan konsep.
4. **"Find and Replace" belum terverifikasi sebagai fitur Sibelius.** Yang tercatat: Find (Ctrl+F), Find Next (Ctrl+G), dan Filters and Find. Pengganti massal tidak tercantum dalam ekstrak daftar isi. Perlu cek di manual terbaru.
5. **Keypad layouts (F7 sampai F12)** sudah berupa mekanisme terpisah. Ini bisa dijadikan acuan untuk layout tombol kepatihan yang berganti sesuai kategori (nada, kolotomik, kendhang, penanda).
6. **Staff Filters (2025.4)** dapat menjadi acuan untuk filter voice atau lapisan (F01.6) dan untuk tampilan per pemain.
7. **Playback Dictionary (Ultimate)** adalah acuan untuk aturan pemutaran dari teks atau simbol, yang relevan dengan modul audio (A3 dan A4).
8. **Magnetic Layout dan Auto-Respace** adalah acuan untuk F10.4 dan F10.5.

---

## 17. Hal yang belum terverifikasi

- Daftar shortcut berasal dari ringkasan halaman sumber dan perlu dicek ulang terhadap manual.
- Manual 2020.3 belum mencakup fitur 2025.4 sampai 2026.8 secara lengkap. Bagian yang bersumber dari What's New hanya mencakup perubahan yang disebut di sana.
- Jumlah plug-in dan batas staf per tingkatan disebut dalam sumber berbeda (2025.7 dan halaman produk). Verifikasi jika angka menjadi bagian dari spesifikasi.
- Nama fitur "Simple input" tidak ditemukan dalam sumber. Dipakai istilah "alphabetic input" sesuai manual.
- Perilaku Keypad tombol 4 (quarter default) dan opsi Finale-style (tombol 5) dari ringkasan halaman.

---

## Daftar sumber

- Sibelius Reference Guide 2020.3: https://resources.avid.com/SupportFiles/Sibelius/2020.3/Sibelius_Reference.pdf
- What's New in Sibelius 2025.12: https://resources.avid.com/SupportFiles/Sibelius/2025.12/Whats_New_in_Sibelius.pdf
- What's New in Sibelius 2026.5: https://resources.avid.com/SupportFiles/Sibelius/2026.5/Whats_New_in_Sibelius.pdf
- What's New in Sibelius 2026.8: https://resources.avid.com/SupportFiles/Sibelius/2026.8/Whats_New_in_Sibelius.pdf
- Avid Sibelius (halaman produk): https://www.avid.com/sibelius
- Keyboard shortcuts Sibelius (CCARH, versi 5, hanya rujukan tambahan): https://wiki.ccarh.org/wiki/Sibelius_Keyboard_Shortcuts
