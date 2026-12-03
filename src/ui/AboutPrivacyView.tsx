import React from 'react';
import { Shield, Terminal } from 'lucide-react';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { BrandLogo } from './BrandLogo';

interface AboutPrivacyViewProps {
  onOpenFontTest: () => void;
}

export const AboutPrivacyView: React.FC<AboutPrivacyViewProps> = ({ onOpenFontTest }) => {
  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-6 text-xs leading-relaxed">
        <div className="flex items-center gap-4 pb-5 border-b border-[#DDD5C8] dark:border-[#3A342C]">
          <div className="bg-[#15120F] p-3 rounded-lg border border-[#3A342C] shrink-0">
            <BrandLogo className="h-14 w-auto" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
              Tentang Laras Etam &amp; Privasi
            </h1>
            <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] mt-1">
              Ruang Kreatif Notasi Musik Nusantara — Notasi Kepatihan &amp; Not Angka Karawitan Jawa
            </p>
          </div>
        </div>

        {/* Credit Wajib Kridhamardawa */}
        <section className="p-5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2.5">
          <h2 className="font-display text-xl font-bold">
            Credit &amp; Lisensi Font Kridhamardawa
          </h2>
          <p className="text-[#1F1B16] dark:text-[#F3EFE8] font-medium">
            {KRIDHAMARDAWA_CREDIT}
          </p>
          <p className="text-[#6B6257] dark:text-[#B5AB9C]">
            Petunjuk Teknis Font Kridhamardawa tidak mencantumkan izin distribusi bebas berkas{' '}
            <code>.ttf</code>. Berkas font asli tidak dibundel di dalam repositori publik; pengguna
            dapat memasang berkas <code>.ttf</code> miliknya sendiri melalui menu Pengaturan dan
            disimpan lokal di peramban (IndexedDB).
          </p>
        </section>

        {/* Pemberitahuan Privasi UU PDP */}
        <section className="p-5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#2F6F4A]" />
            <h2 className="font-display text-xl font-bold">
              Pemberitahuan Privasi (UU No. 27 Tahun 2022)
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-[#6B6257] dark:text-[#B5AB9C]">
            <li>
              <strong>Pengumpulan Data Minimal:</strong> Hanya nama tampilan, alamat email, data
              partitur, pengaturan aplikasi, dan perangkat tuning kustom yang disimpan saat Anda
              masuk akun Cloud.
            </li>
            <li>
              <strong>Penyimpanan Lokal Offline (IndexedDB &amp; File):</strong> Tanpa masuk akun,
              seluruh proyek Anda tersimpan otomatis secara lokal di IndexedDB perangkat (tanpa batas
              jumlah proyek) dan dapat dibuka/disimpan langsung sebagai file <code>.json</code> di
              komputer Windows maupun macOS.
            </li>
            <li>
              <strong>Hak Akses &amp; Penghapusan:</strong> Di halaman Akun, Anda dapat mengunduh
              salinan seluruh data akun dalam format JSON serta menghapus akun beserta seluruh
              rekaman Cloud secara permanen.
            </li>
            <li>
              <strong>Ketentuan Usia Pengguna:</strong> Pendaftaran akun ditujukan bagi pengguna
              berusia ≥ 17 tahun; siswa atau anggota sanggar di bawah usia tersebut disarankan
              menggunakan akun yang didaftarkan oleh pengajar atau Mode Tamu lokal.
            </li>
          </ul>
        </section>

        {/* Bagian Pengembang (Satu-satunya akses menuju Uji Karakter Font) */}
        <section className="p-5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold">Pengembang &amp; Verifikasi Glif</h2>
            <p className="text-[#6B6257] dark:text-[#B5AB9C]">
              Halaman diagnostik internal untuk memverifikasi rendering OpenType font
              Kridhamardawa (<code>ss02</code> kempyung, <code>liga</code> tanda harga, plèsèdan CSS).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFontTest}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] font-semibold shrink-0"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Uji Karakter Font</span>
          </button>
        </section>
      </div>
    </div>
  );
};
