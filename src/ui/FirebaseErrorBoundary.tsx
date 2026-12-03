import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message;
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed.error && parsed.operationType) {
        readable = `Operasi Firestore (${parsed.operationType} di ${parsed.path ?? '-'}): ${parsed.error}`;
      }
    } catch {
      // Gunakan pesan asli
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F4EE] dark:bg-[#15120F] text-[#1F1B16] dark:text-[#F3EFE8]">
          <div className="max-w-lg w-full bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg p-6 space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#A3271B] dark:text-[#F08A80]">
              Terjadi Gangguan Sinkronisasi Data
            </h1>
            <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
              {this.state.message}
            </p>
            <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C]">
              Data partitur lokal Anda tetap aman. Muat ulang halaman atau periksa koneksi dan verifikasi akun Anda.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold rounded bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F]"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
