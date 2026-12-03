import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  deleteFirebaseAuthUser,
  loginWithEmail,
  loginWithGooglePopup,
  logoutAccount,
  mapFirebaseAuthError,
  refreshCurrentUser,
  registerWithEmail,
  requestPasswordReset,
  resendVerificationEmail,
} from '../account/authService';
import {
  deleteAllUserCloudData,
  ensureUserProfileDoc,
  exportAllUserAccountDataJson,
} from '../account/cloudStore';
import { downloadTextFile } from '../export/exportTxt';

interface AccountViewProps {
  user: User | null;
  guestProjectCount: number;
  cloudProjectCount: number;
  onSyncUserProfile: (u: User) => Promise<void>;
  onImportGuestProjectsToCloud: () => Promise<void>;
  onAccountDeleted: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  guestProjectCount,
  cloudProjectCount,
  onSyncUserProfile,
  onImportGuestProjectsToCloud,
  onAccountDeleted,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showDeleteBox, setShowDeleteBox] = useState(false);

  const handleGoogleLogin = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const u = await loginWithGooglePopup();
      await ensureUserProfileDoc(u, new Date().toISOString());
      await onSyncUserProfile(u);
      setInfoMsg('Berhasil masuk dengan akun Google.');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (authTab === 'register' && !acceptedPrivacy) {
      setErrorMsg('Centang persetujuan pemberitahuan privasi UU PDP sebelum mendaftar.');
      return;
    }

    setBusy(true);
    try {
      if (authTab === 'register') {
        const u = await registerWithEmail(email, password, displayName);
        setInfoMsg(
          `Tautan verifikasi dikirim ke ${u.email}. Buka email Anda lalu klik "Periksa Verifikasi" di halaman ini.`
        );
      } else {
        const u = await loginWithEmail(email, password);
        if (u.emailVerified) {
          await ensureUserProfileDoc(u);
          await onSyncUserProfile(u);
          setInfoMsg('Berhasil masuk ke akun Anda.');
        } else {
          setInfoMsg('Email belum terverifikasi. Periksa kotak masuk atau kirim ulang verifikasi.');
        }
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const refreshed = await refreshCurrentUser();
      if (refreshed?.emailVerified) {
        await ensureUserProfileDoc(refreshed, new Date().toISOString());
        await onSyncUserProfile(refreshed);
        setInfoMsg('Email Anda kini terverifikasi! Sinkronisasi Cloud aktif.');
      } else {
        setErrorMsg('Email masih berstatus belum terverifikasi. Pastikan Anda mengeklik tautan dari inbox/spam.');
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('Masukkan alamat email pada kolom email untuk mengirim tautan reset kata sandi.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await requestPasswordReset(email);
      setInfoMsg(`Tautan atur ulang kata sandi telah dikirim ke ${email}.`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const handleExportAllData = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const json = await exportAllUserAccountDataJson(user);
      downloadTextFile(
        json,
        `laras-etam-ekspor-akun-${user.uid.slice(0, 8)}.json`,
        'application/json;charset=utf-8'
      );
      setInfoMsg('Seluruh data proyek dan pengaturan cloud berhasil diunduh (JSON).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengekspor data akun.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || deleteConfirmText.trim() !== 'HAPUS') {
      setErrorMsg('Ketik kata HAPUS dengan huruf kapital untuk mengonfirmasi penghapusan permanen.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteAllUserCloudData(user);
      await deleteFirebaseAuthUser(user);
      onAccountDeleted();
      setInfoMsg('Akun dan seluruh data cloud telah dihapus permanen.');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-3 py-2 text-xs text-[#1F1B16] dark:text-[#F3EFE8]';

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="border-b border-[#DDD5C8] dark:border-[#3A342C] pb-4">
          <h1 className="font-display text-3xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
            Akun &amp; Sinkronisasi Cloud
          </h1>
          <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] mt-1">
            Kelola penyimpanan proyek lintas perangkat, ekspor data pribadi, dan privasi akun.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded border border-[#A3271B]/50 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80] text-xs">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="p-3.5 rounded border border-[#2F6F4A]/40 bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#7CC79A] text-xs">
            {infoMsg}
          </div>
        )}

        {!user ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Masuk dengan Google */}
            <div className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4">
              <h2 className="font-display text-xl font-bold">Masuk Cepat dengan Google</h2>
              <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
                Akun Google langsung terverifikasi dan siap menyinkronkan partitur, pengaturan,
                serta perangkat tuning Anda di Cloud Firestore.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleLogin()}
                className="w-full py-2.5 px-4 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] text-xs font-semibold disabled:opacity-50"
              >
                {busy ? 'Memproses...' : 'Masuk dengan Google'}
              </button>
              <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                Saat ini di Mode Tamu terdapat {guestProjectCount} proyek lokal yang dapat diimpor
                ke akun setelah masuk.
              </p>
            </div>

            {/* Masuk / Daftar Email & Kata Sandi */}
            <div className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4">
              <div className="flex gap-2 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`px-3 py-1 rounded ${
                    authTab === 'login'
                      ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'text-[#6B6257]'
                  }`}
                >
                  Masuk Email
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`px-3 py-1 rounded ${
                    authTab === 'register'
                      ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'text-[#6B6257]'
                  }`}
                >
                  Daftar Baru
                </button>
              </div>

              <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3 text-xs">
                {authTab === 'register' && (
                  <div>
                    <label className="block font-semibold mb-1">Nama Tampilan</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nama lengkap atau sanggar"
                      className={inputCls}
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold mb-1">Alamat Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.id"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Kata Sandi</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className={inputCls}
                  />
                </div>

                {authTab === 'register' && (
                  <label className="flex items-start gap-2 text-[11px] text-[#6B6257] dark:text-[#B5AB9C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="mt-0.5 accent-[#7A4A2B]"
                    />
                    <span>
                      Saya berusia ≥17 tahun (atau didampingi pendidik) dan menyetujui
                      pemberitahuan pemrosesan data akun sesuai UU No. 27 Tahun 2022 (PDP).
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold disabled:opacity-50"
                >
                  {authTab === 'register' ? 'Daftar & Kirim Verifikasi' : 'Masuk'}
                </button>

                {authTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => void handleResetPassword()}
                    className="text-[11px] text-[#7A4A2B] dark:text-[#E2A875] hover:underline"
                  >
                    Lupa kata sandi? Kirim tautan atur ulang
                  </button>
                )}
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Profil Akun Aktif */}
            <div className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold">
                    {user.displayName || 'Pengguna Laras Etam'}
                  </h2>
                  {user.emailVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6F4A] dark:text-[#7CC79A]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Terverifikasi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A5A00] dark:text-[#F0C070]">
                      <Mail className="w-3.5 h-3.5" />
                      Belum Verifikasi Email
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C]">
                  {user.email} · {cloudProjectCount} proyek tersimpan di Cloud Firestore
                </p>
              </div>

              <button
                type="button"
                onClick={() => void logoutAccount()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-xs font-medium self-start sm:self-auto"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>

            {/* Gate Verifikasi Email */}
            {!user.emailVerified && (
              <div className="p-5 rounded-lg border border-[#8A5A00]/50 bg-[#8A5A00]/10 space-y-3 text-xs">
                <h3 className="font-semibold text-sm text-[#8A5A00] dark:text-[#F0C070]">
                  Verifikasi Email Diperlukan untuk Sinkronisasi Cloud
                </h3>
                <p>
                  Demi keamanan data partitur, akses baca/tulis Cloud Firestore hanya aktif setelah
                  Anda mengeklik tautan verifikasi di email <strong>{user.email}</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleCheckVerified()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#7A4A2B] text-white font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Saya Sudah Verifikasi (Periksa)</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void resendVerificationEmail().then(() =>
                        setInfoMsg('Email verifikasi dikirim ulang.')
                      )
                    }
                    className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16]"
                  >
                    Kirim Ulang Email Verifikasi
                  </button>
                </div>
              </div>
            )}

            {/* Impor Proyek Tamu ke Cloud */}
            {user.emailVerified && guestProjectCount > 0 && (
              <div className="p-5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <h3 className="font-semibold text-sm">
                    Proyek Lokal Mode Tamu Terdeteksi ({guestProjectCount})
                  </h3>
                  <p className="text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                    Unggah proyek lokal Anda ke Cloud Firestore agar tersedia di seluruh perangkat.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onImportGuestProjectsToCloud()}
                  className="px-3.5 py-2 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold shrink-0"
                >
                  Impor {guestProjectCount} Proyek ke Akun
                </button>
              </div>
            )}

            {/* Ekspor Data Pribadi & Hapus Akun (UU No. 27 Tahun 2022) */}
            <div className="p-6 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-4 text-xs">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <ShieldCheck className="w-4 h-4 text-[#2F6F4A]" />
                <span>Hak Data Pribadi (UU No. 27 Tahun 2022)</span>
              </div>
              <p className="text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
                Laras Etam hanya menyimpan data yang diperlukan (nama tampilan, email, partitur
                beserta riwayat pengeditan, pengaturan aplikasi, dan perangkat tuning kustom). Anda
                berhak mengunduh salinan penuh data Anda atau menghapus akun beserta seluruh data di
                Cloud kapan saja.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={!user.emailVerified || busy}
                  onClick={() => void handleExportAllData()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] font-medium disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor Semua Data Saya (JSON)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDeleteBox((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#A3271B]/40 text-[#A3271B] dark:text-[#F08A80] hover:bg-[#A3271B]/10 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Akun &amp; Semua Data</span>
                </button>
              </div>

              {showDeleteBox && (
                <div className="p-4 rounded border border-[#A3271B]/40 bg-[#A3271B]/5 space-y-3">
                  <div className="flex items-start gap-2 text-[#A3271B] dark:text-[#F08A80]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Tindakan ini permanen. Seluruh partitur, bagian, pengaturan, perangkat tuning,
                      dan profil akun Anda di Cloud akan dihapus selamanya. Ketik{' '}
                      <strong>HAPUS</strong> untuk melanjutkan:
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Ketik HAPUS"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      disabled={busy || deleteConfirmText.trim() !== 'HAPUS'}
                      onClick={() => void handleDeleteAccount()}
                      className="px-4 py-2 rounded bg-[#A3271B] text-white font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      Hapus Permanen
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
