import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardPaste,
  Cloud,
  FilePlus2,
  FolderInput,
  FolderOpen,
  HardDrive,
  Music,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { Laras, NotationMode, Score } from '../model/types';
import { BUILTIN_PRESETS } from '../model/presets';
import { tokenToGenericUnicode } from '../notasi/conversion';
import { DownloadCenterTriggerButton } from './PWAInstallAndOffline';

interface HomeProjectsViewProps {
  currentScoreId: string;
  projects: Score[];
  isCloudUser: boolean;
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  onOpenScore: (score: Score) => void;
  onCreateFromPreset: (score: Score) => void;
  onDeleteProject: (id: string) => void;
  onOpenLocalFileSystem: () => void;
  onImportJsonFile: (file: File) => void;
  onImportMidiFile: (file: File) => void;
  onOpenClipboardImport: () => void;
  onGoToAccount: () => void;
  onOpenDownloadCenter: () => void;
  onOpenQuickStart: () => void;
}

export const HomeProjectsView: React.FC<HomeProjectsViewProps> = ({
  currentScoreId,
  projects,
  isCloudUser,
  isLoading,
  loadError,
  onRetryLoad,
  onOpenScore,
  onCreateFromPreset,
  onDeleteProject,
  onOpenLocalFileSystem,
  onImportJsonFile,
  onImportMidiFile,
  onOpenClipboardImport,
  onGoToAccount,
  onOpenDownloadCenter,
  onOpenQuickStart,
}) => {
  const [query, setQuery] = useState('');
  const [larasFilter, setLarasFilter] = useState<'semua' | Laras>('semua');
  const [notasiFilter, setNotasiFilter] = useState<'semua' | NotationMode>('semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'judul'>('terbaru');

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (larasFilter !== 'semua' && p.laras !== larasFilter) return false;
        if (notasiFilter !== 'semua' && p.notasi !== notasiFilter) return false;
        if (
          q &&
          !p.judul.toLowerCase().includes(q) &&
          !(p.pengarang || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'judul') return a.judul.localeCompare(b.judul, 'id');
        return (b.diperbarui ?? '').localeCompare(a.diperbarui ?? '');
      });
  }, [projects, query, larasFilter, notasiFilter, sortBy]);

  const buildMiniPreview = (score: Score): string => {
    const firstGatra = score.bagian[0]?.instrumen[0]?.gatra[0];
    if (!firstGatra) return '• • • •';
    return firstGatra.sel
      .map((s) => s.token.map((t) => tokenToGenericUnicode(t)).join('') || '•')
      .join(' ');
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Beranda & Aksi Buat/Impor */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1F1B16] dark:text-[#F3EFE8]">
              Beranda Proyek Partitur
            </h1>
            <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] max-w-2xl">
              Kelola gĕndhìng Kepatihan Jawa &amp; Not Angka Anda. Mulai dari templat tradisi atau
              buka contoh partitur Karaton Ngayogyakarta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenQuickStart}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Partitur Baru (Setup)</span>
            </button>

            <DownloadCenterTriggerButton onClick={onOpenDownloadCenter} variant="home" />

            <button
              type="button"
              onClick={onOpenLocalFileSystem}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#7A4A2B]/40 dark:border-[#E2A875]/40 bg-[#7A4A2B]/10 dark:bg-[#E2A875]/10 text-[#7A4A2B] dark:text-[#E2A875] hover:bg-[#7A4A2B]/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <FolderInput className="w-3.5 h-3.5" />
              <span>Buka File Komputer (.json)</span>
            </button>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-xs font-medium cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              <span>Impor JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportJsonFile(f);
                  e.target.value = '';
                }}
              />
            </label>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-xs font-medium cursor-pointer whitespace-nowrap">
              <Music className="w-3.5 h-3.5" />
              <span>Impor MIDI · Opsional</span>
              <input
                type="file"
                accept=".mid,.midi"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportMidiFile(f);
                  e.target.value = '';
                }}
              />
            </label>

            <button
              type="button"
              onClick={onOpenClipboardImport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-xs font-medium whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Tempel Teks Not</span>
            </button>
          </div>
        </section>

        {/* Banner Mode Penyimpanan (Cloud vs Penyimpanan Lokal IndexedDB Tanpa Batas) */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-md border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-xs">
          <div className="flex items-center gap-2.5 text-[#6B6257] dark:text-[#B5AB9C]">
            {isCloudUser ? (
              <>
                <Cloud className="w-4 h-4 text-[#2F6F4A] shrink-0" />
                <span>
                  Tersinkronisasi otomatis ke Cloud Firestore akun Anda &amp; salinan lokal IndexedDB.
                </span>
              </>
            ) : (
              <>
                <HardDrive className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875] shrink-0" />
                <span>
                  Penyimpanan Lokal Perangkat (IndexedDB): <strong>{projects.length} partitur tersimpan</strong> — tanpa batas proyek &amp; tersedia offline.
                </span>
              </>
            )}
          </div>
          {!isCloudUser && (
            <button
              type="button"
              onClick={onGoToAccount}
              className="text-xs font-semibold text-[#7A4A2B] dark:text-[#E2A875] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Masuk Akun untuk Sinkronisasi Cloud →
            </button>
          )}
        </section>

        {/* Daftar Proyek Tersimpan (4 state: loading, error, empty, normal) */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
              Partitur Tersimpan ({filteredProjects.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6B6257]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari judul atau pengarang..."
                  aria-label="Cari proyek partitur"
                  className="pl-8 pr-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] w-52"
                />
              </div>

              <select
                value={larasFilter}
                onChange={(e) => setLarasFilter(e.target.value as 'semua' | Laras)}
                aria-label="Filter laras"
                className="px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16]"
              >
                <option value="semua">Semua Laras</option>
                <option value="slendro">Sléndro</option>
                <option value="pelog">Pélog</option>
              </select>

              <select
                value={notasiFilter}
                onChange={(e) => setNotasiFilter(e.target.value as 'semua' | NotationMode)}
                aria-label="Filter jenis notasi"
                className="px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16]"
              >
                <option value="semua">Semua Notasi</option>
                <option value="kepatihan">Kepatihan</option>
                <option value="angka">Not Angka</option>
                <option value="ganda">Ganda</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'terbaru' | 'judul')}
                aria-label="Urutkan proyek"
                className="px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16]"
              >
                <option value="terbaru">Urutkan: Terbaru</option>
                <option value="judul">Urutkan: Judul A–Z</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-36 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white/60 dark:bg-[#1E1A16]/60 animate-pulse"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="p-6 rounded-lg border border-[#A3271B]/40 bg-[#A3271B]/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
              <p className="text-[#A3271B] dark:text-[#F08A80]">{loadError}</p>
              <button
                type="button"
                onClick={onRetryLoad}
                className="px-3.5 py-1.5 rounded bg-[#7A4A2B] text-white text-xs font-semibold shrink-0"
              >
                Muat Ulang
              </button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="p-10 rounded-lg border border-dashed border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-center space-y-3">
              <FolderOpen className="w-8 h-8 mx-auto text-[#6B6257] dark:text-[#B5AB9C]" />
              <h3 className="font-display text-xl font-semibold">
                {projects.length === 0
                  ? 'Belum Ada Partitur Tersimpan'
                  : 'Tidak Ada Partitur yang Cocok'}
              </h3>
              <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] max-w-md mx-auto">
                {projects.length === 0
                  ? 'Mulai menulis gĕndhìng baru dari templat Kosong, Ladrang, Ketawang, atau buka contoh Karaton di bawah ini.'
                  : 'Coba ubah kata kunci pencarian atau reset filter laras dan notasi.'}
              </p>
              {projects.length === 0 && (
                <button
                  type="button"
                  onClick={() => onCreateFromPreset(BUILTIN_PRESETS[0].create())}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] text-xs font-semibold"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>Buat Partitur Baru</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((proj) => {
                const isActive = proj.id === currentScoreId;
                const totalGatra = proj.bagian.reduce(
                  (sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0),
                  0
                );
                return (
                  <article
                    key={proj.id}
                    className={`rounded-lg border p-4 bg-white dark:bg-[#1E1A16] flex flex-col justify-between gap-3 transition-colors ${
                      isActive
                        ? 'border-[#7A4A2B] dark:border-[#E2A875]'
                        : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]/60'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-[#1F1B16] dark:text-[#F3EFE8] leading-snug line-clamp-2">
                          {proj.judul}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(proj.id)}
                          aria-label={`Hapus ${proj.judul}`}
                          className="p-1 text-[#6B6257] hover:text-[#A3271B] shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-xs text-[#6B6257] dark:text-[#B5AB9C] font-mono-tabular">
                        <span>{proj.laras === 'slendro' ? 'Sléndro' : 'Pélog'}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{proj.notasi === 'angka' ? 'Not Angka' : proj.notasi === 'ganda' ? 'Ganda' : 'Kepatihan'}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{totalGatra} gatra</span>
                      </div>

                      <div className="py-1.5 px-2.5 rounded bg-[#F7F4EE] dark:bg-[#27221C] font-mono-tabular text-xs text-[#6B6257] dark:text-[#B5AB9C] truncate">
                        {buildMiniPreview(proj)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                        {proj.diperbarui
                          ? new Date(proj.diperbarui).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Baru'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenScore(proj)}
                        className="px-3 py-1.5 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F] text-xs font-semibold"
                      >
                        {isActive ? 'Lanjutkan Sunting' : 'Buka Editor'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Templat & Contoh Partitur Bawaan (F18.1) */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
            Templat Gĕndhìng &amp; Contoh Naskah Kridhamardawa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BUILTIN_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onCreateFromPreset(preset.create())}
                className="text-left p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#7A4A2B] dark:text-[#E2A875] font-semibold">
                    <span>{preset.kategori === 'templat' ? 'Templat Baru' : 'Contoh Resmi'}</span>
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-semibold text-sm text-[#1F1B16] dark:text-[#F3EFE8]">
                    {preset.nama}
                  </h3>
                  <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-snug">
                    {preset.subjudul}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
