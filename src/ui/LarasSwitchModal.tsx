import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface LarasSwitchModalProps {
  disallowedNotes: Array<{ derajat: 4 | 7 }>;
  onReplaceNearest: () => void;
  onKeepMarkedRed: () => void;
  onCancel: () => void;
}

export const LarasSwitchModal: React.FC<LarasSwitchModalProps> = ({
  disallowedNotes,
  onReplaceNearest,
  onKeepMarkedRed,
  onCancel,
}) => {
  const count4 = disallowedNotes.filter((n) => n.derajat === 4).length;
  const count7 = disallowedNotes.filter((n) => n.derajat === 7).length;

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#8A5A00] dark:text-[#F0C070] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
              Konfirmasi Penggantian ke Laras Sléndro
            </h2>
            <p className="mt-1.5 text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
              Partitur saat ini memuat <strong>{disallowedNotes.length} nada</strong> yang tidak
              tersedia di laras sléndro
              {count4 > 0 ? ` (${count4} nada 4)` : ''}
              {count7 > 0 ? ` (${count7} nada 7)` : ''}.
            </p>
            <p className="mt-2 text-xs text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
              Pilih mengganti nada tersebut ke derajat terdekat menurut tabel tuning (4→3, 7→6), atau
              biarkan dengan penanda merah.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKeepMarkedRed}
            className="px-3.5 py-2 text-xs font-medium rounded border border-[#8A5A00]/50 text-[#8A5A00] dark:text-[#F0C070] hover:bg-[#8A5A00]/10"
          >
            Biarkan (Tandai Merah)
          </button>
          <button
            type="button"
            onClick={onReplaceNearest}
            className="px-3.5 py-2 text-xs font-semibold rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F]"
          >
            Ganti ke Derajat Terdekat
          </button>
        </div>
      </div>
    </div>
  );
};
