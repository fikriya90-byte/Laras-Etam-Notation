# Laras Etam — Ruang Kreatif Notasi Musik Nusantara

Aplikasi web komposisi, penyuntingan, pemutaran audio, dan penerbitan partitur **Notasi Kepatihan Jawa** dan **Not Angka** yang mengikuti **Petunjuk Teknis Font Kridhamardawa**.

## Fitur Utama

- **Input Notasi Kepatihan & Not Angka**: Dukungan input cepat berbasis posisi tombol fisik (`event.code`), sekuens `8→7` / `9→7`, simbol kolotomik (`N`, `P`, `=`, `-`, `G`, `S0`, `S9`, `SG`, `SJ`), plèsèdan CSS superskrip (`1–7`), tanda harga (`J`, `K`, `L`), kempyung/gembyung (`/`), 28 simbol kendhang, lirik cakepan vokal, posisi jari rebab, serta 4 lapisan polifoni (`Lapisan 1–4`).
- **Tata Letak & Validasi Partitur**: Mode Halaman, Kontinu, dan Ekstrak Per Instrumen, pemisah baris/halaman, kompresi istirahat panjang otomatis, riwayat perintah 200 langkah (`Undo`/`Redo` & lompat riwayat), serta validasi laras Sléndro/Pélog real-time.
- **Audio Gamelan & Mixer 8-Kanal**: Penjadwal Web Audio (`25 ms / 100 ms` lookahead), peredam bilah & fade suwuk `200 ms`, kompresor/limiter `-1 dBFS`, reverb konvolusi pendopo, tabel penyetelan `cent` per laras/pathet, serta unggah sampel audio kustom.
- **Ekspor Lengkap**: Cetak / PDF (`@page margin 15mm`), PNG per halaman, TXT Kridhamardawa & Unicode, JSON partitur, MIDI (opsional), dan WAV 16-bit PCM (`44,1 kHz` / `48 kHz`) via `OfflineAudioContext`.
- **Akun Cloud Firestore & Mode Tamu**: Masuk dengan Google atau Email/Kata Sandi (wajib verifikasi email), sinkronisasi otomatis dengan deteksi konflik tab/perangkat, pemecahan chunk `>700 KB`, ekspor data pribadi JSON & hapus akun permanen sesuai prinsip UU No. 27 Tahun 2022.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka peramban di `http://localhost:3000`.

## Memasang Font Resmi Kridhamardawa (`.ttf`)

Berkas `.ttf` resmi **Kridhamardawa** tidak dibundel dalam repositori publik. Untuk merender glif asli di kanvas:

1. Buka menu **Pengaturan** di aplikasi.
2. Unggah berkas `Kridhamardawa-Regular.ttf` dan/atau `Kridhamardawa-Bold.ttf` asli (hindari berkas metadata macOS `._*` atau hasil konversi `.woff`).
3. Berkas disimpan secara permanen di `IndexedDB` peramban Anda dan dapat diverifikasi melalui **Tentang & Privasi → Uji Karakter Font**.

## Deploy Otomatis ke GitHub Pages

Repositori ini sudah dilengkapi alur kerja `.github/workflows/deploy.yml`, `.gitignore`, `.gitattributes`, dan dukungan subpath otomatis (`VITE_BASE_PATH`):

1. Inisialisasi Git dan dorong proyek ke repositori GitHub baru Anda:

```bash
git init -b main
git add .
git commit -m "Initial commit: Laras Etam"
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

2. Di halaman repositori GitHub Anda, buka **Settings → Pages**.
3. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
4. Setiap `git push` ke cabang `main` (atau `master`) akan otomatis menjalankan `npm run lint`, `npm run lint:rules`, `npm test`, membangun aplikasi PWA beserta `Laras-Etam-Offline.html`, lalu menerbitkannya ke `https://<username>.github.io/<nama-repo>/` (atau `https://<username>.github.io/` bila nama repo `<username>.github.io`).
5. *(Opsional jika memakai login Cloud)* Tambahkan domain `<username>.github.io` pada **Firebase Console → Authentication → Settings → Authorized domains**.

## Pusat Unduhan Offline & Cadangan Lengkap

Melalui tombol **Unduh Aplikasi** pada bilah atas atau Beranda:

- **PWA Desktop**: Pasang langsung di Windows (Chrome/Edge) atau macOS (`Add to Dock` di Safari / Chrome).
- **File Tunggal Offline**: Unduh `Laras-Etam-Offline.html` dan buka langsung dari Windows Explorer atau macOS Finder tanpa koneksi internet.
- **Cadangan Terpadu (`.json`)**: Ekspor seluruh partitur IndexedDB, pengaturan, tuning laras, motif, snapshot, dan berkas font `.ttf` kustom ke satu arsip `.json` untuk dipulihkan kapan saja.

## Pengaturan Firebase (Untuk Pengembang / Deploy Sendiri)

1. Konfigurasi klien disimpan pada `/firebase-applet-config.json`. Nilai `apiKey` di berkas ini adalah **kunci klien publik Firebase Web SDK** (bukan kunci rahasia server); jika tab **Security and quality** GitHub menandainya pada *Secret scanning*, batasi *HTTP referrers* kunci tersebut di Google Cloud Console hanya ke domain `https://<username>.github.io/*` lalu tutup peringatan sebagai *Used in public client*.
2. Pastikan metode masuk **Google** dan **Email/Password** diaktifkan pada **Firebase Console → Authentication → Sign-in method**.
3. Tinjau ulang `/firestore.rules` sebelum membagikan aplikasi secara luas untuk memastikan pembatasan akses pemilik (`users/{uid}`) dan aturan tautan baca-saja (`shared/{shareId}`) sesuai kebutuhan Anda.

## Credit Wajib Font Kridhamardawa

> Font Kridhamardawa dibuat atas prakarsa dan dikelola oleh Kawedanan Hageng Punakawan (KHP) Kridhamardawa Karaton Ngayogyakarta Hadiningrat, bekerja sama dengan Apri Nugraini sebagai desainer huruf. Font ini mengacu pada manuskrip notasi kepatihan milik Karaton Ngayogyakarta Hadiningrat, khususnya pada bagian kagunan sekar dan gĕndhìng. Font ini bebas digunakan untuk tujuan non-komersial dan penelitian serta penyebaran ilmu pengetahuan.
