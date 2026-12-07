import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  FileCode2,
  FolderArchive,
  HardDrive,
  Laptop,
  MonitorDown,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import {
  BackupArchiveSummary,
  collectFullWorkspaceBackup,
  LarasEtamBackupArchive,
  parseAndValidateBackupArchive,
  restoreWorkspaceBackup,
  RestoreWorkspaceResult,
  saveBackupArchiveToComputer,
} from '../editor/backupArchive';
import { usePWAInstall } from './PWAInstallAndOffline';

interface DownloadCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectsCount: number;
  motifsCount: number;
  snapshotsCount: number;
  perangkatCount: number;
  installedFontsCount: number;
  onAfterRestore: (
    result: RestoreWorkspaceResult,
    mode: 'merge' | 'replace',
    summary: BackupArchiveSummary
  ) => void;
  onNotify: (type: 'info' | 'warning' | 'error', message: string) => void;
}

interface PendingRestoreState {
  fileName: string;
  archive: LarasEtamBackupArchive;
  summary: BackupArchiveSummary;
}

export const DownloadCenterModal: React.FC<DownloadCenterModalProps> = ({
  isOpen,
  onClose,
  projectsCount,
  motifsCount,
  snapshotsCount,
  perangkatCount,
  installedFontsCount,
  onAfterRestore,
  onNotify,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isMacSafari,
    isMac,
    isWindows,
    isInIframe,
    isFileOrigin,
    install,
  } = usePWAInstall();

  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [htmlError, setHtmlError] = useState<string | null>(null);
  const [exportingBackup, setExportingBackup] = useState(false);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<PendingRestoreState | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const osLabel = isMac ? 'macOS' : isWindows ? 'Windows' : isIOS ? 'iPhone / iPad' : 'Desktop';

  const handleInstallPwa = async () => {
    const ok = await install();
    if (ok) {
      onNotify('info', 'Laras Etam dipasang sebagai aplikasi desktop.');
    }
  };

  const handleDownloadOfflineHtml = async () => {
    setHtmlError(null);
    setDownloadingHtml(true);
    try {
      const offlineBundleUrl = `${import.meta.env.BASE_URL}laras-etam-offline.html`;
      const resp = await fetch(offlineBundleUrl, { cache: 'no-store' });
      if (!resp.ok) {
        throw new Error(`Status ${resp.status}`);
      }
      const htmlText = await resp.text();
      // Pastikan bukan HTML mode dev SPA biasa yang masih memakai /src/main.tsx
      if (!htmlText.includes('<html') || htmlText.includes('src="/src/main.tsx"')) {
        throw new Error('UNBUNDLED');
      }

      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Laras-Etam-Offline.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      const sizeKb = (blob.size / 1024).toFixed(0);
      onNotify(
        'info',
        `Berkas Laras-Etam-Offline.html (${sizeKb} KB) diunduh. Buka ganda langsung dari Windows Explorer atau macOS Finder kapan saja.`
      );
    } catch (err) {
      const isUnbundled = err instanceof Error && err.message === 'UNBUNDLED';
      setHtmlError(
        isUnbundled
          ? 'Bundel offline tunggal belum dibuat. Jalankan perintah build aplikasi terlebih dahulu untuk menghasilkan laras-etam-offline.html.'
          : 'Gagal mengunduh berkas offline tunggal. Periksa koneksi lalu coba kembali.'
      );
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleExportFullBackup = async () => {
    setBackupError(null);
    setExportingBackup(true);
    try {
      const archive = await collectFullWorkspaceBackup();
      const saved = await saveBackupArchiveToComputer(archive);
      if (!saved.cancelled) {
        onNotify(
          'info',
          `Cadangan lengkap (${archive.projects.length} partitur, ${archive.fonts.length} font) disimpan ke "${saved.fileName}".`
        );
      }
    } catch {
      setBackupError('Gagal menyusun berkas cadangan lengkap dari penyimpanan lokal.');
    } finally {
      setExportingBackup(false);
    }
  };

  const handleSelectBackupFile = async (file: File) => {
    setBackupError(null);
    setPendingRestore(null);
    try {
      const text = await file.text();
      const parsed = parseAndValidateBackupArchive(text);
      if (!parsed.ok) {
        setBackupError(parsed.error);
        return;
      }
      setPendingRestore({
        fileName: file.name,
        archive: parsed.archive,
        summary: parsed.summary,
      });
    } catch {
      setBackupError('Berkas cadangan tidak dapat dibaca.');
    }
  };

  const handleConfirmRestore = async (mode: 'merge' | 'replace') => {
    if (!pendingRestore) return;
    setBackupError(null);
    setRestoringBackup(true);
    try {
      const result = await restoreWorkspaceBackup(pendingRestore.archive, mode);
      const summary = pendingRestore.summary;
      setPendingRestore(null);
      onAfterRestore(result, mode, summary);
      onClose();
    } catch {
      setBackupError('Terjadi kendala saat menulis data cadangan ke IndexedDB.');
    } finally {
      setRestoringBackup(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-center-title"
        className="bg-[#F7F4EE] dark:bg-[#15120F] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-xs text-[#1F1B16] dark:text-[#F3EFE8]"
      >
        {/* Header Modal */}
        <div className="px-5 py-4 bg-white dark:bg-[#1E1A16] border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="download-center-title"
              className="font-display text-2xl font-bold tracking-tight text-[#1F1B16] dark:text-[#F3EFE8]"
            >
              Pusat Unduhan Aplikasi &amp; Cadangan
            </h2>
            <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
              Gunakan Laras Etam secara offline di laptop {osLabel} dan lindungi seluruh partitur Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pusat Unduhan"
            className="p-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Utama Scrollable */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Bagian 1: Instalasi Aplikasi Desktop (PWA) */}
          <section className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] text-[#7A4A2B] dark:text-[#E2A875] shrink-0">
                  <Laptop className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
                    1. Aplikasi Desktop Offline (Windows &amp; macOS)
                  </h3>
                  <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
                    Pasang sebagai aplikasi mandiri di Start Menu Windows atau Dock macOS dengan dukungan penuh tanpa internet (Service Worker).
                  </p>
                </div>
              </div>
            </div>

            {isInstalled ? (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded border border-[#2F6F4A]/40 bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#86CFA4]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Laras Etam sudah berjalan dalam mode aplikasi desktop terpasang di perangkat ini.
                </span>
              </div>
            ) : isFileOrigin ? (
              <div className="px-3 py-2.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] text-[#6B6257] dark:text-[#B5AB9C]">
                Anda sedang menjalankan berkas lokal (<code>file://</code>). Untuk memasang ikon Dock/Start Menu PWA, buka aplikasi melalui alamat web di Chrome, Edge, atau Safari Mac.
              </div>
            ) : isInstallable ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[#2F6F4A] dark:text-[#86CFA4] font-medium">
                  Peramban siap memasang Laras Etam langsung ke sistem Anda.
                </span>
                <button
                  type="button"
                  onClick={() => void handleInstallPwa()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:hover:bg-[#d3965f] dark:text-[#15120F] font-semibold whitespace-nowrap shrink-0"
                >
                  <MonitorDown className="w-4 h-4" />
                  <span>Pasang ke Desktop Sekarang</span>
                </button>
              </div>
            ) : (
              <div className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] space-y-1.5 text-[#6B6257] dark:text-[#B5AB9C]">
                {isMacSafari ? (
                  <p>
                    <strong className="text-[#1F1B16] dark:text-[#F3EFE8]">Safari macOS:</strong>{' '}
                    Klik menu <strong>File</strong> pada bilah atas Mac Anda, lalu pilih{' '}
                    <strong>Add to Dock...</strong> dan beri nama <strong>Laras Etam</strong>.
                  </p>
                ) : isIOS ? (
                  <p>
                    <strong className="text-[#1F1B16] dark:text-[#F3EFE8]">Safari iOS/iPadOS:</strong>{' '}
                    Ketuk ikon <strong>Bagikan (Share)</strong> lalu pilih{' '}
                    <strong>Tambahkan ke Layar Utama</strong>.
                  </p>
                ) : (
                  <p>
                    <strong className="text-[#1F1B16] dark:text-[#F3EFE8]">Chrome / Edge (Windows &amp; Mac):</strong>{' '}
                    Klik ikon <strong>Instal (layar dengan panah)</strong> di ujung kanan bilah alamat URL, atau buka menu peramban →{' '}
                    <strong>Apps / Simpan dan bagikan → Install Laras Etam</strong>.
                  </p>
                )}
                {isInIframe && (
                  <p className="text-[11px] text-[#7A4A2B] dark:text-[#E2A875]">
                    Catatan: Anda berada di dalam jendela pratinjau. Buka URL aplikasi di tab peramban terpisah atau gunakan unduhan file tunggal di bawah ini.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Bagian 2: Aplikasi File Tunggal Offline (.html) */}
          <section className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] text-[#7A4A2B] dark:text-[#E2A875] shrink-0">
                <FileCode2 className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
                  2. Aplikasi Portabel Satu File (Laras-Etam-Offline.html)
                </h3>
                <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
                  Seluruh editor notasi, Papan Nada Floating, mesin suara gamelan WebAudio, dan ekspor PDF/PNG/WAV dikemas menjadi satu berkas <code>.html</code> mandiri. Dapat disimpan di flashdisk dan dibuka ganda tanpa server maupun internet.
                </p>
              </div>
            </div>

            {isFileOrigin ? (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded border border-[#2F6F4A]/40 bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#86CFA4]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Anda sedang membuka berkas offline mandiri langsung dari komputer.</span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Berjalan di Chrome, Edge, Safari, maupun Firefox pada Windows 10/11 &amp; macOS.
                  </span>
                  <button
                    type="button"
                    disabled={downloadingHtml}
                    onClick={() => void handleDownloadOfflineHtml()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#7A4A2B] dark:border-[#E2A875] text-[#7A4A2B] dark:text-[#E2A875] hover:bg-[#7A4A2B]/10 dark:hover:bg-[#E2A875]/10 font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {downloadingHtml ? 'Menyiapkan Berkas...' : 'Unduh Laras-Etam-Offline.html'}
                    </span>
                  </button>
                </div>
                {htmlError && (
                  <div className="flex items-start gap-2 p-2.5 rounded border border-[#A3271B]/40 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{htmlError}</span>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Bagian 3: Cadangan & Pemulihan Lengkap (.json) */}
          <section className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] text-[#7A4A2B] dark:text-[#E2A875] shrink-0">
                <FolderArchive className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
                  3. Cadangan &amp; Pulihkan Seluruh Ruang Kerja (.json)
                </h3>
                <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
                  Ekspor satu arsip cadangan berisi seluruh partitur lokal, tuning embat, profil perangkat, pustaka motif, snapshot revisi, posisi papan nada, serta berkas font Kridhamardawa Anda.
                </p>
              </div>
            </div>

            {/* Ringkasan Isi Lokal Saat Ini */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: 'Partitur', val: projectsCount },
                { label: 'Motif', val: motifsCount },
                { label: 'Snapshot', val: snapshotsCount },
                { label: 'Perangkat', val: perangkatCount },
                { label: 'Font TTF', val: installedFontsCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="px-2.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                >
                  <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">{stat.label}</div>
                  <div className="font-mono-tabular text-base font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Tombol Ekspor & Impor */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={exportingBackup || restoringBackup}
                onClick={() => void handleExportFullBackup()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:hover:bg-[#d3965f] dark:text-[#15120F] font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Archive className="w-4 h-4" />
                <span>
                  {exportingBackup ? 'Menyusun Cadangan...' : 'Unduh Cadangan Lengkap (.json)'}
                </span>
              </button>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] font-semibold cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-4 h-4" />
                <span>Pulihkan dari File Cadangan (.json)</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleSelectBackupFile(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {backupError && (
              <div className="flex items-start gap-2 p-2.5 rounded border border-[#A3271B]/40 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{backupError}</span>
              </div>
            )}

            {/* Pratinjau Konfirmasi Pemulihan */}
            {pendingRestore && (
              <div className="p-3.5 rounded-md border border-[#7A4A2B]/50 dark:border-[#E2A875]/50 bg-[#F7F4EE] dark:bg-[#27221C] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                    <RotateCcw className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                    <span>Siap Memulihkan: {pendingRestore.fileName}</span>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                    {new Date(pendingRestore.summary.exportedAt).toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="font-mono-tabular text-xs text-[#6B6257] dark:text-[#B5AB9C] flex flex-wrap gap-x-4 gap-y-1">
                  <span>{pendingRestore.summary.projectCount} partitur</span>
                  <span>{pendingRestore.summary.motifCount} motif</span>
                  <span>{pendingRestore.summary.snapshotCount} snapshot</span>
                  <span>{pendingRestore.summary.perangkatCount} profil perangkat</span>
                  <span>{pendingRestore.summary.fontCount} font TTF</span>
                </div>

                {pendingRestore.summary.invalidProjectCount > 0 && (
                  <p className="text-[11px] text-[#8A5A00] dark:text-[#F0C070]">
                    Catatan: {pendingRestore.summary.invalidProjectCount} entri partitur dilewati karena tidak memenuhi skema valid.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={restoringBackup}
                    onClick={() => void handleConfirmRestore('merge')}
                    className="px-3 py-1.5 rounded bg-[#2F6F4A] hover:bg-[#25593b] text-white font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    Gabungkan dengan Data Sekarang
                  </button>
                  <button
                    type="button"
                    disabled={restoringBackup}
                    onClick={() => void handleConfirmRestore('replace')}
                    className="px-3 py-1.5 rounded border border-[#A3271B]/60 text-[#A3271B] dark:text-[#F08A80] hover:bg-[#A3271B]/10 font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    Timpa Seluruh Ruang Kerja
                  </button>
                  <button
                    type="button"
                    disabled={restoringBackup}
                    onClick={() => setPendingRestore(null)}
                    className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-white dark:hover:bg-[#1E1A16] whitespace-nowrap shrink-0"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
