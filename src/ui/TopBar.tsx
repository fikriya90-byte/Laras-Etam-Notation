import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Download,
  FileJson,
  FileMusic,
  FileText,
  FolderInput,
  FolderOpen,
  Image as ImageIcon,
  Moon,
  Printer,
  Save,
  SaveAll,
  Settings,
  Share2,
  Sun,
  User,
  Volume2,
} from 'lucide-react';
import { formatShortcutForOS } from '../notasi/platform';
import { BrandLogo } from './BrandLogo';
import { DownloadCenterTriggerButton } from './PWAInstallAndOffline';

export type AppPage = 'home' | 'editor' | 'account' | 'settings' | 'about' | 'fonttest';

interface TopBarProps {
  currentPage: AppPage;
  scoreTitle: string;
  saveStatusText: string;
  localFileName: string | null;
  darkMode: boolean;
  userDisplayName: string | null;
  userVerified: boolean;
  hasValidationErrors: boolean;
  canShareCloud: boolean;
  onNavigatePage: (page: AppPage) => void;
  onChangeTitle: (next: string) => void;
  onToggleDarkMode: () => void;
  onOpenLocalFile: () => void;
  onSaveLocalFile: () => void;
  onSaveLocalFileAs: () => void;
  onPrintPdf: () => void;
  onExportPng: () => void;
  onExportTxtKridhamardawa: () => void;
  onExportTxtUnicode: () => void;
  onExportJson: () => void;
  onExportWav: (sampleRate: 44100 | 48000) => void;
  onExportMidi: () => void;
  onShareReadOnly: () => void;
  onOpenPrintPreview: () => void;
  onOpenDownloadCenter: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentPage,
  scoreTitle,
  saveStatusText,
  localFileName,
  darkMode,
  userDisplayName,
  userVerified,
  hasValidationErrors,
  canShareCloud,
  onNavigatePage,
  onChangeTitle,
  onToggleDarkMode,
  onOpenLocalFile,
  onSaveLocalFile,
  onSaveLocalFileAs,
  onPrintPdf,
  onExportPng,
  onExportTxtKridhamardawa,
  onExportTxtUnicode,
  onExportJson,
  onExportWav,
  onExportMidi,
  onShareReadOnly,
  onOpenPrintPreview,
  onOpenDownloadCenter,
}) => {
  const [exportOpen, setExportOpen] = useState(false);

  const navItems: Array<{ id: AppPage; label: string; icon?: React.ReactNode }> = [
    { id: 'home', label: 'Beranda', icon: <FolderOpen className="w-3.5 h-3.5" /> },
    { id: 'editor', label: 'Editor', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-3.5 h-3.5" /> },
    { id: 'about', label: 'Tentang & Privasi' },
  ];

  return (
    <header className="no-print h-14 bg-white dark:bg-[#1E1A16] border-b border-[#DDD5C8] dark:border-[#3A342C] px-3 md:px-5 flex items-center justify-between gap-4 shrink-0 z-30">
      {/* Zona 1: Brand & Judul Partitur */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#7A4A2B] rounded"
          aria-label="Beranda Laras Etam"
        >
          <span className="bg-[#15120F] rounded p-0.5 border border-[#3A342C] flex items-center justify-center shrink-0">
            <BrandLogo className="h-7 w-auto" />
          </span>
          <span className="hidden sm:inline font-display text-lg font-bold tracking-tight text-[#1F1B16] dark:text-[#F3EFE8] whitespace-nowrap shrink-0">
            Laras Etam
          </span>
        </button>

        {currentPage === 'editor' && (
          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#DDD5C8] dark:border-[#3A342C] min-w-0">
            <input
              type="text"
              value={scoreTitle}
              onChange={(e) => onChangeTitle(e.target.value)}
              maxLength={200}
              aria-label="Judul partitur aktif"
              className="text-sm font-semibold bg-transparent border-b border-transparent hover:border-[#DDD5C8] focus:border-[#7A4A2B] focus:outline-none px-1 py-0.5 text-[#1F1B16] dark:text-[#F3EFE8] w-44 lg:w-60 truncate"
            />
            <span className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C] whitespace-nowrap shrink-0">
              {saveStatusText}
              {localFileName ? ` · ${localFileName}` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Zona 2: Navigasi Utama */}
      <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto" aria-label="Navigasi aplikasi">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigatePage(item.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              currentPage === item.id
                ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                : 'text-[#6B6257] hover:text-[#1F1B16] hover:bg-[#F0EBE2] dark:text-[#B5AB9C] dark:hover:text-[#F3EFE8] dark:hover:bg-[#27221C]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Zona 3: Ekspor, Tema, dan Akun */}
      <div className="flex items-center gap-2 shrink-0">
        {currentPage === 'editor' && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((v) => !v)}
              aria-expanded={exportOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:hover:bg-[#d3965f] dark:text-[#15120F] whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Berkas &amp; Ekspor</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {exportOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setExportOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-72 bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-md shadow-lg py-1.5 z-50 text-xs">
                  {hasValidationErrors && (
                    <div className="px-3 py-2 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80] text-[11px] border-b border-[#DDD5C8] dark:border-[#3A342C]">
                      Perbaiki galat validasi (nada di luar laras sléndro) sebelum mengekspor.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      onOpenLocalFile();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FolderInput className="w-3.5 h-3.5" />
                      <span>Buka File Komputer (.json)</span>
                    </span>
                    <kbd className="text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                      {formatShortcutForOS('Ctrl+O')}
                    </kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      onSaveLocalFile();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Save className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {localFileName ? `Simpan ke ${localFileName}` : 'Simpan ke File Komputer...'}
                      </span>
                    </span>
                    <kbd className="text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C] shrink-0">
                      {formatShortcutForOS('Ctrl+S')}
                    </kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      onSaveLocalFileAs();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <SaveAll className="w-3.5 h-3.5" />
                      <span>Simpan Sebagai File Baru...</span>
                    </span>
                    <kbd className="text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                      {formatShortcutForOS('Ctrl+Shift+S')}
                    </kbd>
                  </button>
                  <div className="my-1 border-t border-[#DDD5C8] dark:border-[#3A342C]" />

                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      onOpenPrintPreview();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Pratinjau Cetak &amp; PDF (F15.3)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onPrintPdf();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak / Simpan PDF Langsung</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportPng();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>PNG (1 Berkas / Halaman)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportTxtKridhamardawa();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>TXT (Font Kridhamardawa)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportTxtUnicode();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>TXT Unicode Generik (Opsional)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportJson();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    <span>JSON Partitur (.json)</span>
                  </button>
                  <div className="my-1 border-t border-[#DDD5C8] dark:border-[#3A342C]" />
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportWav(44100);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio WAV 16-bit (44,1 kHz)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportWav(48000);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio WAV 16-bit (48 kHz)</span>
                  </button>
                  <button
                    type="button"
                    disabled={hasValidationErrors}
                    onClick={() => {
                      setExportOpen(false);
                      onExportMidi();
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] disabled:opacity-40"
                  >
                    <FileMusic className="w-3.5 h-3.5" />
                    <span>File MIDI (.mid) · Opsional</span>
                  </button>
                  {canShareCloud && (
                    <>
                      <div className="my-1 border-t border-[#DDD5C8] dark:border-[#3A342C]" />
                      <button
                        type="button"
                        onClick={() => {
                          setExportOpen(false);
                          onShareReadOnly();
                        }}
                        className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Bagikan Tautan Baca-Saja · Opsional</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <DownloadCenterTriggerButton onClick={onOpenDownloadCenter} variant="topbar" />

        <button
          type="button"
          onClick={onToggleDarkMode}
          title={darkMode ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
          aria-label="Ubah tema terang atau gelap"
          className="p-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#6B6257] dark:text-[#B5AB9C]"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => onNavigatePage('account')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
            currentPage === 'account'
              ? 'border-[#7A4A2B] bg-[#7A4A2B]/10 text-[#7A4A2B] dark:border-[#E2A875] dark:text-[#E2A875]'
              : 'border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span className="max-w-[110px] truncate">
            {userDisplayName
              ? userVerified
                ? userDisplayName
                : `${userDisplayName} (Belum Verifikasi)`
              : 'Mode Tamu'}
          </span>
        </button>
      </div>
    </header>
  );
};
