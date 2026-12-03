# Modul Tambahan: Audio Profesional, Desain, dan Akun Pengguna

| Item | Keterangan |
|---|---|
| Melengkapi | Prompt utama *Aplikasi Penulisan Partitur Not Angka dan Kepatihan Jawa* (versi 2.0) |
| Platform | Google AI Studio (React + TypeScript), dengan Firebase sebagai backend |
| Versi | 1.0, 2 Desember 2026 |

> **Credit font tetap wajib.** Credit Kridhamardawa dari prompt utama (Bagian 15) harus tetap tampil di footer, hasil cetak, dan panel Tentang. Modul ini tidak menghapusnya.

## Cara memakai

1. Tempel modul ini setelah prompt utama. Jika ada bagian yang bertentangan dengan prompt utama, modul ini yang dipakai dan perbedaannya ditandai `ASUMSI`. Yang paling penting adalah Bagian 4: localStorage tidak lagi menjadi sumber data utama.
2. Siapkan proyek Firebase sebelum prompt dijalankan (Lampiran A).
3. Jika sampel suara belum tersedia, jalankan Bagian 5 dengan SoundFont General MIDI sebagai placeholder, lalu ganti dengan sampel rekaman setelah tersedia.

---

## Bagian 1. Tujuan

Aplikasi yang sudah dibangun masih memerlukan tiga hal:

1. **Suara yang terdengar profesional.** Sintesis sederhana tidak cukup untuk karawitan. Gunakan sampel instrumen nyata, dengan penyelarasan laras dan mixing yang rapi.
2. **Desain yang rapi dan konsisten.** Antarmuka harus nyaman dipakai lama, mudah dipahami pemula, dan layak ditampilkan di sekolah, dinas, atau penerbit.
3. **Akun dan penyimpanan per pengguna.** Setiap orang masuk dengan akunnya sendiri. Proyeknya hanya bisa dilihat dan diubah oleh pemiliknya.

---

## Bagian 2. Keputusan arsitektur (wajib)

| Kebutuhan | Keputusan | Alasan |
|---|---|---|
| Autentikasi | Firebase Authentication: Google dan email serta sandi | Gratis untuk skala kecil, teruji, dan mudah dihubungkan ke Firestore |
| Data proyek | Cloud Firestore di `users/{uid}/projects/{projectId}` | Data terpisah per akun, bisa offline, dan aturan keamanan berbasis `uid` |
| Berkas besar (ekspor audio, sampel pengguna) | Firebase Storage di `users/{uid}/...` | Dokumen Firestore dibatasi 1 MiB |
| Cache lokal | localStorage hanya untuk mode tamu dan cache sesi | Data localStorage tidak terikat akun |
| Sampel suara | Dimuat dari `/public/samples/` atau Storage, lalu disimpan di IndexedDB | Tidak diunduh ulang setiap kali dibuka |

`ASUMSI`: jika integrasi Firebase di Google AI Studio berbeda dari yang dijelaskan di sini, gunakan Firebase SDK modular biasa dengan konfigurasi dari Firebase Console. Konfigurasi Firebase di sisi klien memang publik. Keamanan dijaga oleh Security Rules, bukan oleh kerahasiaan kunci.

---

## Bagian 3. Akun dan autentikasi

### 3.1 Alur

- **Daftar**: email, sandi (minimal 8 karakter), dan nama tampilan. Kirim email verifikasi. Akun belum bisa menyimpan proyek sebelum email diverifikasi. `ASUMSI`: pembatasan ini tidak berlaku untuk login Google, karena email-nya sudah terverifikasi.
- **Masuk**: Google atau email serta sandi.
- **Lupa sandi**: kirim email reset.
- **Keluar**: hapus sesi dan kosongkan state proyek dari memori. Jangan menghapus cache milik akun lain.
- **Hapus akun**: minta masuk ulang (re-authenticate), hapus semua data dan berkas, lalu hapus akun. Konfirmasi dengan mengetik kata `HAPUS`.

### 3.2 Mode tamu

- Pengguna bisa mencoba aplikasi tanpa akun. Proyek disimpan di localStorage dengan awalan kunci `tamu:` dan batas 5 proyek. `ASUMSI`: batas 5 proyek.
- Tampilkan banner: "Simpan di akun untuk mengakses dari perangkat lain."
- Setelah masuk, tawarkan impor proyek tamu ke akun. Impor membuat salinan baru dengan ID baru dan tidak menimpa data yang sudah ada. Setelah berhasil, tanyakan apakah data tamu di perangkat ini mau dihapus.

### 3.3 Profil

- Nama tampilan, foto (opsional), dan asal institusi (opsional, teks bebas).
- Peran (opsional): Pengajar, Pelajar, Musisi, Peneliti, atau Lainnya. Peran hanya dipakai untuk menyesuaikan contoh di layar awal, tidak untuk mengatur akses.

### 3.4 Pengguna muda dan data pribadi

- Aplikasi ini mungkin dipakai pelajar. `ASUMSI`: pendaftaran mandiri hanya untuk pengguna berusia 17 tahun ke atas. Untuk pelajar yang lebih muda, akun dibuat oleh pengajar atau wali dengan persetujuan tertulis.
- Data yang dikumpulkan dibatasi pada email, nama tampilan, dan proyek. Tidak ada pelacakan iklan.
- Sediakan halaman kebijakan privasi. Pengguna dapat mengunduh seluruh datanya dalam satu berkas JSON dan menghapus akun kapan saja. Rancang ketentuan ini dengan mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, dan minta ahli hukum meninjaunya sebelum publikasi.

---

## Bagian 4. Penyimpanan per pengguna

### 4.1 Struktur Firestore

```
users/{uid}
  ├─ nama, email, peran, createdAt, updatedAt
  ├─ settings/{docId}          → tema, layout keyboard, kualitas audio
  ├─ perangkat/{perangkatId}   → profil tuning dan sampel milik pengguna (Bagian 5.4)
  └─ projects/{projectId}
       ├─ judul, versi, notasi, laras, pathet, createdAt, updatedAt
       ├─ isi                  → seluruh Score (model Bagian 6 prompt utama)
       └─ bagian/{bagianId}    → opsional, untuk partitur yang melebihi batas ukuran
```

Aturan:
- Field `notasi`, `laras`, dan `pathet` disalin dari `isi` setiap kali menyimpan. Field ini dipakai untuk daftar dan pencarian proyek tanpa perlu membuka isi.
- Jika `isi` mendekati 700 KB, pecah partitur ke subkoleksi `bagian/`, satu bagian per dokumen. `ASUMSI`: ambang 700 KB memberi ruang aman di bawah batas 1 MiB.
- Jangan menyimpan gambar atau audio di Firestore. Gunakan Storage.

### 4.2 Auto-save dan offline

- Inisialisasi Firestore dengan `initializeFirestore` dan `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`. Dengan cara ini perubahan tetap tersimpan saat offline dan dikirim saat tersambung kembali.
- Simpan otomatis dengan debounce 1,5 detik setelah perubahan terakhir. Simpan juga saat pengguna menutup proyek atau pindah halaman.
- Indikator status di top bar:
  - "Tersimpan" (hijau)
  - "Menyimpan…" (abu-abu, dengan ikon berputar)
  - "Offline. Perubahan akan dikirim saat tersambung." (kuning)
  - "Gagal menyimpan. Coba lagi." (merah, dengan tombol coba lagi)

### 4.3 Versi dan konflik

- Setiap dokumen proyek menyimpan `versi` (skema data) dan `updatedAt` (`serverTimestamp()`).
- Jika ada perubahan dari tab atau perangkat lain (`onSnapshot`) sementara proyek sedang diedit dan ada perubahan yang belum tersimpan, tampilkan dialog: "Proyek ini diubah di tempat lain. Muat versi terbaru, atau simpan versi saya sebagai salinan?"
- Jangan menimpa perubahan tanpa konfirmasi.
- Migrasi skema: fungsi `migrasiKe(versi)` dipanggil saat membuka proyek yang `versi`-nya lebih lama.

### 4.4 Security Rules (wajib)

Tulis `firestore.rules` berikut, lalu uji dengan Firebase Emulator.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }

    match /users/{uid} {
      allow read, write: if isOwner(uid);

      match /projects/{projectId} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && request.resource.data.keys().hasOnly(
               ['judul', 'versi', 'notasi', 'laras', 'pathet',
                'createdAt', 'updatedAt', 'isi'])
          && request.resource.data.judul is string
          && request.resource.data.judul.size() <= 200
          && request.resource.data.updatedAt == request.time;

        match /bagian/{bagianId} {
          allow read, write: if isOwner(uid);
        }
      }

      match /settings/{docId} {
        allow read, write: if isOwner(uid);
      }

      match /perangkat/{perangkatId} {
        allow read, write: if isOwner(uid);
      }
    }
  }
}
```

Catatan:
- Pastikan tidak ada aturan `allow read, write: if true` atau aturan terbuka lain di luar blok ini.
- Untuk pembatasan lebih ketat, tambahkan validasi nilai `notasi` (hanya tiga nilai yang diizinkan) dan `laras` (hanya dua nilai).

### 4.5 Storage Rules

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{allPaths=**} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow write: if request.auth != null && request.auth.uid == uid
        && (request.resource == null || request.resource.size < 50 * 1024 * 1024);
    }
  }
}
```

### 4.6 Hapus akun dan data

- Hapus dokumen `projects` (beserta `bagian`), `settings`, dan `perangkat`. Lalu hapus berkas di Storage di bawah `users/{uid}/`, dan terakhir hapus akun Auth.
- Jika data besar, jalankan penghapusan lewat Cloud Function. `OPSIONAL`.
- Setelah penghapusan, uji di Emulator bahwa semua koleksi kosong.

### 4.7 Ekspor data pengguna

- Tombol "Unduh data saya" di halaman Akun menghasilkan satu berkas JSON berisi profil, seluruh proyek (beserta `isi`), settings, dan daftar perangkat.
- Berkas ini bisa diimpor kembali ke akun lain melalui fitur impor proyek (Bagian 12.3 prompt utama).

---

## Bagian 5. Audio profesional

### 5.1 Prinsip

- **Sampel nyata lebih baik daripada sintesis.** Bunyi karawitan bergantung pada tekstur logam, peredam, dan karakter pukulan. Sintesis sederhana akan terdengar seperti mainan.
- **Sampel harus bisa dipakai secara sah.** Gunakan rekaman sendiri atau library yang lisensinya mengizinkan aplikasi web publik. Rekaman musisi dan pemilik perangkat memerlukan izin tertulis (Lampiran C).
- **Selalu ada cadangan.** Jika sampel belum siap, gunakan SoundFont General MIDI sebagai placeholder. `ASUMSI`: contoh SoundFont terbuka seperti FluidR3_GM. Periksa lisensinya sebelum dipakai.
- **Audio tidak boleh mengganggu tampilan.** Penjadwalan berjalan terpisah dari render UI.

### 5.2 Engine

- Buat `AudioContext` setelah interaksi pengguna pertama, misalnya klik tombol Play.
- Gunakan penjadwalan lookahead: timer 25 ms menjadwalkan nada dalam jendela 100 ms ke depan, berdasarkan `AudioContext.currentTime`.
- Muat sampel dengan `fetch` lalu `decodeAudioData`. Tampilkan progres pemuatan. Playback baru dimulai setelah sampel inti siap.
- Simpan sampel yang sudah didekode di memori. Simpan berkas mentahnya di IndexedDB atau Cache Storage.
- Setiap nada dimainkan dengan `AudioBufferSourceNode` baru yang melewati `GainNode` untuk envelope.

### 5.3 Perilaku instrumen

| Instrumen | Perilaku |
|---|---|
| Gong (hagĕng, suwukan) | Decay panjang. Dihentikan oleh penanda suwuk dengan fade 200 ms |
| Kenong, kempul | Decay sedang (2 sampai 4 detik). Tidak dihentikan oleh nada berikutnya |
| Kethuk | Decay pendek |
| Saron, demung, peking (balungan) | Peredam: nada sebelumnya di instrumen yang sama berhenti dengan fade 30 sampai 50 ms saat nada baru dimulai |
| Bonang, gendèr, gambang | Peredam seperti balungan. Tabuhan kempyung memainkan dua nada bersamaan |
| Rebab | Sampel panjang dengan variasi pitch ringan. Tanpa peredam |
| Kendhang | Sampel per pukulan (dhah, tak, thung, dhĕt, dan seterusnya). Sekali bunyi per pukulan |
| Vokal | Tidak ada sampel suara manusia. Tampilkan sebagai teks dan bunyikan nada sinus sebagai penanda. `ASUMSI` |

### 5.4 Penyelarasan laras dan perangkat

- Sampel mengikuti **perangkat**, yaitu satu set instrumen fisik. Setiap perangkat punya tuning sendiri.
- Profil perangkat disimpan di `users/{uid}/perangkat/{id}` dengan field:
  - `nama`: misalnya "Gamelan Sanggar A".
  - `laras`: `"slendro"` atau `"pelog"`.
  - `centPerNada`: objek dari derajat ke nilai sen, misalnya `{ "1": 0, "2": 241, "3": 486, "5": 718, "6": 952 }`.
  - `sampelPerNada`: daftar sampel yang tersedia per nada dan dinamika.
- Jika nada yang diminta tidak punya sampel, pilih sampel terdekat dan atur `playbackRate = 2^(selisihCent / 1200)`. Batasi selisih maksimal 100 sen. `ASUMSI`. Jika melebihi, tampilkan peringatan "sampel tidak tersedia untuk nada ini" dan pakai placeholder.
- Jika pengguna belum punya perangkat, pakai tabel tuning default dari prompt utama.

### 5.5 Mixing dan mastering

Rangkaian sinyal per track:

```
Sampel → GainNode (envelope)
       → GainNode (volume track)
       → StereoPannerNode (pan)
       → Bus instrumen
       → GainNode master
       → DynamicsCompressorNode (kompresi halus)
       → DynamicsCompressorNode sebagai limiter (rasio tinggi)
       → ConvolverNode (reverb, dicampur sebagian)
       → AudioContext.destination
```

Nilai awal (`ASUMSI`, perlu diuji dengan telinga):
- Kompresor master: threshold -18 dB, rasio 3:1, attack 10 ms, release 250 ms.
- Limiter: threshold -1 dB, rasio 20:1, knee 0, attack 3 ms, release 100 ms.
- Reverb: wet 12 sampai 20 persen. Impuls respons bisa berasal dari rekaman pendopo (sine sweep) jika tersedia.
- Fade attack 5 sampai 10 ms untuk mencegah klik.

Kontrol di panel mixer:
- Fader volume per instrumen, pan, mute, dan solo.
- Volume master dengan meteran puncak sederhana (`AnalyserNode`).
- Metronom pada bus terpisah yang bisa dimatikan. `OPSIONAL`.

### 5.6 Ekspor audio

- Gunakan `OfflineAudioContext` dengan grafik yang sama dengan playback, lalu render seluruh partitur.
- Encode ke WAV PCM 16 bit, 44,1 atau 48 kHz, stereo. Tulis encoder WAV sederhana (header RIFF).
- Unduh langsung ke perangkat. Simpan hasil render di Storage hanya jika pengguna memilih "simpan di akun" dan ukuran berkas di bawah 50 MB.
- Puncak sinyal tidak boleh melebihi -1 dBFS. Verifikasi dengan memindai buffer hasil render.
- Ekspor MP3 `OPSIONAL`. Gunakan encoder yang lisensinya jelas.

### 5.7 Kinerja dan keandalan

- Jangan mengubah node audio di setiap frame animasi. Gunakan `setTargetAtTime` atau `linearRampToValueAtTime`.
- Lepaskan `AudioBufferSourceNode` yang sudah selesai (`onended`) agar jumlah node aktif tetap kecil.
- Playback tetap berjalan saat tab disembunyikan. Tampilkan indikator di judul tab.
- Tangani kebijakan autoplay browser: jika `AudioContext` dalam keadaan `suspended`, tampilkan tombol "Aktifkan suara".

---

## Bagian 6. Desain profesional

### 6.1 Arah visual

- Tenang, rapi, dan fokus pada partitur. Antarmuka tidak boleh bersaing dengan notasi.
- Nuansa budaya Jawa terasa lewat warna tanah dan tipografi, bukan ornamen berlebihan. Motif batik hanya dipakai di halaman kosong atau halaman Tentang, tidak di area kerja.
- Konsisten di mode terang dan gelap.

### 6.2 Design tokens

Simpan semua nilai di `:root`, lalu timpa di `[data-theme="dark"]`. Jangan menulis warna langsung di komponen.

| Token | Terang | Gelap | Keterangan |
|---|---|---|---|
| `--bg` | #F7F4EE | #15120F | Latar halaman |
| `--surface` | #FFFFFF | #1E1A16 | Kartu dan panel |
| `--surface-2` | #F0EBE2 | #27221C | Panel sekunder |
| `--text` | #1F1B16 | #F3EFE8 | Teks utama |
| `--text-muted` | #6B6257 | #B5AB9C | Teks sekunder |
| `--primary` | #7A4A2B | #E2A875 | Tombol utama, fokus |
| `--accent` | #9A6B1F | #E8C170 | Penanda, sorotan |
| `--border` | #DDD5C8 | #3A342C | Garis pemisah |
| `--success` | #2F6F4A | #7CC79A | Status tersimpan |
| `--warning` | #8A5A00 | #F0C070 | Peringatan |
| `--danger` | #A3271B | #F08A80 | Error |

`ASUMSI`: nilai ini titik awal. Semua pasangan teks dan latar harus memenuhi WCAG AA: 4,5:1 untuk teks biasa, 3:1 untuk teks besar dan ikon. Uji dengan axe atau alat sejenis.

Tipografi:
- UI: Inter, dimuat lokal dari `/public/fonts/` agar tetap berfungsi offline.
- Judul partitur di halaman cetak: serif (misalnya Source Serif 4), juga dimuat lokal.
- Notasi kepatihan: Kridhamardawa. Notasi angka: sans untuk UI, dengan karakter gabung (lihat prompt utama Bagian 9).
- Skala ukuran: 12, 14, 16, 20, 24, 32 px. Tinggi baris 1,5 untuk UI.

Ruang dan bentuk:
- Grid dasar 4 px.
- Radius: 6 px untuk input, 10 px untuk kartu, 14 px untuk dialog.
- Bayangan halus, maksimal dua tingkat.
- Gerakan 150 sampai 220 ms dengan `ease-out`. Hormati `prefers-reduced-motion`.

### 6.3 Tata letak editor

- **Top bar** (56 px): nama aplikasi, judul partitur yang bisa diedit langsung, status simpan, tombol Ekspor, dan avatar akun.
- **Palet kiri** (240 px, bisa diciutkan ke 56 px): kelompok tombol dari prompt utama Bagian 10.1, dengan ikon dan label.
- **Kanvas tengah**: area partitur dengan zoom 50 sampai 200 persen, mode halaman atau kontinu.
- **Inspektor kanan** (280 px, bisa ditutup): properti sel, gatra, bagian, laras, pathet, tempo, dan bentuk gendhing.
- **Bilah transport bawah** (64 px): play, stop, loop, tempo, posisi, mixer, dan volume master.
- **Bilah status** (tipis, di bawah transport): laras aktif, jumlah gatra, dan peringatan validasi.

### 6.4 Komponen

- Gunakan primitif yang sudah mendukung aksesibilitas (misalnya Radix UI atau headless UI) untuk dialog, menu, tooltip, tab, dan slider.
- Ikon: Lucide, ukuran 16 atau 20 px.
- Setiap tombol ikon wajib punya `aria-label` dan tooltip.
- Dialog konfirmasi hanya untuk tindakan yang tidak bisa dibatalkan.
- Notifikasi (toast) muncul di pojok kanan bawah dan hilang otomatis setelah 4 detik, kecuali pesan error.

### 6.5 State tampilan

Setiap halaman wajib punya empat keadaan:
1. **Memuat**: skeleton, bukan spinner di tengah layar.
2. **Kosong**: ilustrasi sederhana, satu kalimat penjelas, dan satu tombol tindakan. Contoh: "Belum ada proyek. Mulai dari partitur kosong atau salin contoh gendhing."
3. **Error**: pesan dalam bahasa Indonesia yang menjelaskan apa yang bisa dilakukan pengguna.
4. **Normal**.

### 6.6 Halaman

- **Masuk dan daftar**: satu kolom dengan lebar 380 px, logo kecil, tanpa ornamen besar.
- **Beranda proyek**: grid kartu proyek. Setiap kartu menampilkan thumbnail gatra pertama, judul, tanggal ubah, notasi, dan laras. Tersedia pencarian, filter notasi, dan urutan (terbaru atau nama).
- **Proyek baru**: pilihan Kosong, Contoh Ladrang, Contoh Gendhing Sléndro, dan Contoh Gendhing Pélog.
- **Akun**: profil, keamanan (ganti sandi, verifikasi email), data saya (unduh, hapus akun).
- **Pengaturan**: tema (terang, gelap, mengikuti sistem), layout keyboard, kualitas audio (rendah, standar, tinggi, yang memengaruhi jumlah sampel), dan perangkat tuning.
- **Tentang**: credit font (wajib), versi aplikasi, lisensi komponen, dan tautan kebijakan privasi.

### 6.7 Responsif dan aksesibilitas

- Halaman non-editor berfungsi dari lebar 360 px tanpa scroll horizontal.
- Editor utama didesain untuk layar 1280 px ke atas. Di layar lebih kecil, tampilkan mode lihat dan putar, dengan pesan bahwa edit penuh tersedia di layar yang lebih besar.
- Navigasi keyboard penuh. Fokus selalu terlihat.
- Status simpan dan pemutaran diumumkan ke pembaca layar melalui `aria-live="polite"`.

### 6.8 Desain cetak

- Kertas A4, margin 15 mm.
- Header: judul (serif, 18 pt), pengarang atau sumber (sans, 10 pt), laras dan pathet di kanan.
- Footer: credit font (wajib, 8 pt) dan nomor halaman.
- Hasil cetak harus tetap terbaca hitam putih. Jangan mengandalkan warna yang hanya berfungsi di layar.

---

## Bagian 7. Perubahan terhadap prompt utama

| Bagian prompt utama | Perubahan dalam modul ini |
|---|---|
| Bagian 5 (arsitektur) | Tambahkan Firebase Auth, Firestore, dan Storage |
| Bagian 14 (penyimpanan) | localStorage hanya untuk mode tamu dan cache. Sumber data utama untuk pengguna yang masuk adalah Firestore |
| Bagian 11 (playback) | Sintesis diganti sampel. Sintesis tetap dipakai sebagai cadangan |
| Bagian 12 (ekspor) | Tambah ekspor WAV. Ekspor JSON tetap ada |
| Bagian 13 (antarmuka) | Diganti oleh Bagian 6 modul ini |

---

## Bagian 8. Keamanan

- Simpan konfigurasi Firebase di `.env` (`VITE_FIREBASE_*`). Jangan menulis kunci langsung di kode sumber.
- Validasi semua input pengguna: judul, nama, dan isi berkas impor. Batasi panjang dan tipe data.
- Saat impor JSON, periksa `versi` dan struktur. Tolak berkas yang tidak sesuai. Jangan pernah mengeksekusi isi berkas.
- Jangan mencatat data pribadi di `console.log`.
- Sesi berakhir dan pengguna keluar otomatis setelah 30 hari tidak aktif. `ASUMSI`.
- Pastikan HTTPS aktif saat publikasi.

---

## Bagian 9. Urutan pengerjaan

**Tahap A: akun dan keamanan**
1. Inisialisasi Firebase, halaman masuk, daftar, dan lupa sandi.
2. Verifikasi email dan halaman akun.
3. Security Rules, lalu uji di Emulator (Bagian 4.4 dan 4.5).

**Tahap B: penyimpanan per pengguna**
4. Struktur Firestore dan operasi proyek (buat, baca, ubah, hapus).
5. Auto-save, mode offline, dan indikator status.
6. Deteksi konflik dan migrasi versi.
7. Mode tamu dan impor ke akun.
8. Hapus akun dan unduh data.

**Tahap C: desain**
9. Design tokens, tema terang dan gelap.
10. Tata letak editor dan beranda proyek.
11. Komponen dan state tampilan (Bagian 6.5).
12. Desain cetak.

**Tahap D: audio**
13. Engine playback dengan penjadwalan lookahead dan SoundFont placeholder.
14. Pemuatan sampel dan cache.
15. Rangkaian mixing, peredam, dan mixer.
16. Profil perangkat dan penyelarasan laras (Bagian 5.4).
17. Ekspor WAV.

**Tahap E: uji dan rilis**
18. Uji penerimaan (Bagian 10).
19. Halaman privasi, Tentang, dan credit.

---

## Bagian 10. Uji penerimaan

| No | Langkah | Hasil yang diharapkan |
|---|---|---|
| A1 | Daftar dengan email, lalu coba masuk sebelum verifikasi | Penyimpanan belum bisa dilakukan. Muncul pesan untuk verifikasi |
| A2 | Akun A membuat proyek, akun B mencoba membaca dokumen A (lewat konsol) | Ditolak oleh Security Rules |
| A3 | Akun A membuat proyek, lalu muat ulang halaman | Proyek tetap ada |
| A4 | Ubah proyek saat offline, lalu sambungkan kembali | Perubahan tersimpan di server, tidak ada yang hilang |
| A5 | Ubah proyek yang sama di dua tab | Konflik terdeteksi dan dialog konfirmasi muncul |
| A6 | Partitur di atas 700 KB | Dipecah ke `bagian/`, tersimpan, dan bisa dimuat kembali |
| A7 | Hapus akun | Dokumen dan berkas hilang (diverifikasi di Emulator) |
| A8 | Unduh data saya, lalu impor di akun lain | Proyek muncul sebagai salinan baru |
| A9 | Pakai mode tamu, lalu masuk | Tawaran impor muncul. Data tidak tertimpa |
| B1 | Tekan Play sebelum sampel siap | Progres pemuatan tampil. Playback dimulai setelah siap |
| B2 | Stop saat gong sedang berbunyi | Gong berhenti dengan fade, tanpa klik |
| B3 | Balungan dengan nada berurutan di saron | Peredam bekerja, nada sebelumnya berhenti |
| B4 | Ekspor WAV satu gongan | Durasi sesuai tempo dan jumlah ketukan (toleransi 5 ms) |
| B5 | Pindai puncak hasil ekspor | Puncak tidak melebihi -1 dBFS |
| B6 | Nada yang tidak punya sampel di perangkat | Peringatan muncul dan placeholder dipakai |
| C1 | Audit kontras dengan alat aksesibilitas | Semua teks memenuhi AA |
| C2 | Mode gelap dan mode terang | Semua komponen terbaca dan tidak ada yang hilang |
| C3 | Layar lebar 360 px pada beranda dan halaman akun | Tidak ada scroll horizontal |
| C4 | Cetak PDF | Credit font tampil di footer dan font tertanam |
| C5 | Navigasi hanya dengan keyboard | Semua fungsi utama bisa dipakai |

---

## Lampiran A. Konfigurasi Firebase

1. Buat proyek di Firebase Console. Aktifkan **Authentication** (Google dan Email/Password) dan **Cloud Firestore** (mode produksi).
2. Aktifkan **Storage** jika fitur berkas besar dipakai.
3. Tambahkan aplikasi web, lalu salin konfigurasinya ke `.env`.
4. Pasang Security Rules dari Bagian 4.4 dan 4.5.
5. Atur domain otorisasi untuk login Google.
6. Periksa kuota paket gratis sebelum publikasi. `ASUMSI`: pengguna awal masih berada dalam batas gratis.

---

## Lampiran B. Contoh dokumen proyek

```json
{
  "judul": "Ladrang Contoh",
  "versi": 2,
  "notasi": "kepatihan",
  "laras": "pelog",
  "pathet": "nem",
  "createdAt": "<serverTimestamp>",
  "updatedAt": "<serverTimestamp>",
  "isi": {
    "tempo": 60,
    "birama": "4/4",
    "nadaDasar": "C4",
    "gatraPerBaris": 4,
    "bagian": []
  }
}
```

Struktur `isi` mengikuti model Bagian 6 pada prompt utama.

---

## Lampiran C. Rencana rekaman sampel dan izin

Sampel adalah faktor terbesar untuk suara yang profesional. Jika merekam sendiri, ikuti rencana berikut.

| Instrumen | Yang direkam | Dinamika | Catatan |
|---|---|---|---|
| Gong (hagĕng) | Satu pukulan per perangkat | Lembut, keras | Jarak mikrofon tetap |
| Kenong | Setiap derajat (5 nada sléndro atau 7 nada pélog) | Satu | Rekam juga plèsèdan jika tersedia |
| Kempul | Setiap derajat | Satu | Sama seperti kenong |
| Kethuk | Satu nada | Satu | Suara pendek |
| Saron, demung, peking | Setiap derajat | Lembut, keras | Dua dinamika untuk variasi |
| Bonang | Setiap derajat, satu pukulan | Lembut, keras | Tambahkan pasangan kempyung jika memungkinkan |
| Gendèr | Setiap derajat | Lembut, keras | Rekam dengan dan tanpa peredam jika memungkinkan |
| Gambang | Setiap derajat | Satu | |
| Rebab | Setiap derajat, dengan kòsòk maju dan kòsòk mundùr | Satu | Dua teknik |
| Kendhang | Dhah, tak, thung, dhĕt | Satu | |
| Suwuk | Penutup sederhana | Satu | Untuk penanda suwuk |

Spesifikasi teknis:
- Rekam dalam WAV 24 bit, 48 kHz, mono. Konversi ke MP3 atau AAC untuk web dengan kualitas 192 kbps atau lebih.
- Potong sampel dengan fade pendek. Hindari normalisasi berlebihan.
- Beri nama berkas dengan pola `{perangkat}_{instrumen}_{nada}_{dinamika}.mp3`.

Izin dan hak:
- **Pemilik perangkat** (sanggar, lembaga, atau pribadi) harus memberi izin tertulis untuk merekam dan memakai hasil rekaman di aplikasi.
- **Musisi** yang tampil di rekaman memiliki hak terkait (*performer's rights*). Dapatkan persetujuan tertulis yang mencakup penggunaan di aplikasi web publik.
- **Library komersial**: pakai hanya jika lisensinya mengizinkan aplikasi web yang diakses publik.
- Jika izin belum lengkap, gunakan SoundFont GM sebagai placeholder dan jangan publikasikan sampel rekaman.

---

## Lampiran D. Catatan verifikasi

1. Integrasi Firebase di Google AI Studio dapat berbeda antarversi. Periksa langkah integrasi di dokumentasi resmi sebelum menjalankan prompt.
2. Nilai kompresor, limiter, dan reverb di Bagian 5.5 adalah titik awal. Uji dengan telinga dan rekaman referensi.
3. Tabel tuning default di prompt utama bukan hasil pengukuran gamelan nyata. Ganti dengan pengukuran perangkat asli.
4. Kewajiban terkait UU Pelindungan Data Pribadi dan batas usia pengguna perlu ditinjau ahli hukum.
5. Kuota dan biaya layanan Firebase berubah. Periksa halaman harga resmi sebelum publikasi.
