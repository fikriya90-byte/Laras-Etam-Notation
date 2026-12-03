import React from 'react';
import { LayerNumber, Score, ValidationIssue } from '../model/types';

interface StatusBarProps {
  score: Score;
  activeInputMode: 'angka' | 'kepatihan';
  activeLayer: LayerNumber;
  saveStatusText: string;
  issues: ValidationIssue[];
  onClickIssues: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  score,
  activeInputMode,
  activeLayer,
  saveStatusText,
  issues,
  onClickIssues,
}) => {
  const totalGatra = score.bagian.reduce(
    (sum, bag) => sum + (bag.instrumen[0]?.gatra.length ?? 0),
    0
  );
  const errorCount = issues.filter((i) => i.tingkat === 'galat').length;
  const warnCount = issues.filter((i) => i.tingkat === 'peringatan').length;

  return (
    <div
      role="status"
      aria-label="Bilah status editor"
      className="no-print h-7 bg-[#F0EBE2] dark:bg-[#27221C] border-t border-[#DDD5C8] dark:border-[#3A342C] px-3 md:px-5 flex items-center justify-between text-[11px] text-[#6B6257] dark:text-[#B5AB9C] overflow-x-auto gap-4 shrink-0"
    >
      <div className="flex items-center gap-2 whitespace-nowrap shrink-0 font-mono-tabular">
        <span className="font-sans font-medium text-[#1F1B16] dark:text-[#F3EFE8]">
          {score.laras === 'slendro' ? 'Sléndro' : 'Pélog'}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-sans">Pathĕt {score.pathet}</span>
        <span aria-hidden="true">·</span>
        <span>Irama {score.irama || '-'}</span>
        <span aria-hidden="true">·</span>
        <span>{score.tempo} BPM</span>
        <span aria-hidden="true">·</span>
        <span>Birama {score.birama}</span>
        <span aria-hidden="true">·</span>
        <span className="font-sans">
          Input {activeInputMode === 'kepatihan' ? 'Kepatihan' : 'Not Angka'} (L{activeLayer})
        </span>
        <span aria-hidden="true">·</span>
        <span>{totalGatra} gatra</span>
      </div>

      <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
        <span>{saveStatusText}</span>
        {issues.length > 0 && (
          <button
            type="button"
            onClick={onClickIssues}
            className={`font-semibold hover:underline ${
              errorCount > 0
                ? 'text-[#A3271B] dark:text-[#F08A80]'
                : 'text-[#8A5A00] dark:text-[#F0C070]'
            }`}
          >
            {errorCount > 0 ? `${errorCount} galat` : ''}
            {errorCount > 0 && warnCount > 0 ? ' · ' : ''}
            {warnCount > 0 ? `${warnCount} peringatan` : ''}
          </button>
        )}
      </div>
    </div>
  );
};
