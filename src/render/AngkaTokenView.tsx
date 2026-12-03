import React from 'react';
import { Token } from '../model/types';
import { tokenToAngkaRepresentation } from '../notasi/conversion';

interface AngkaTokenViewProps {
  token: Token;
  compact?: boolean;
}

export const AngkaTokenView: React.FC<AngkaTokenViewProps> = ({ token, compact = false }) => {
  if (token.tipe === 'teks') {
    return (
      <span className="inline-block text-[11px] px-1 text-[#6B6257] dark:text-[#B5AB9C]">
        {token.isi}
      </span>
    );
  }

  const rep = tokenToAngkaRepresentation(token);
  const isInvalid = token.tipe === 'nada' && token.invalidSlendro;

  return (
    <span
      className={`relative inline-flex flex-col items-center justify-center leading-none select-none ${
        compact ? 'text-[0.88em]' : 'text-[1em]'
      } ${isInvalid ? 'text-[#A3271B] dark:text-[#F08A80]' : ''}`}
      title={rep.markerText}
    >
      {rep.kolotomikLabels.length > 0 && (
        <span className="text-[0.52em] font-semibold tracking-tight text-[#6B6257] dark:text-[#B5AB9C] leading-none mb-[1px]">
          {rep.kolotomikLabels.join('·')}
          {rep.plesedan ? <sup className="plesedan-sup">{rep.plesedan}</sup> : null}
        </span>
      )}

      <span className="relative inline-flex items-center justify-center px-[1px]">
        {rep.octave > 0 && (
          <span
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.52em] font-bold leading-none"
            style={{ top: '-0.34em' }}
          >
            {rep.octave >= 2 ? '••' : '•'}
          </span>
        )}

        <span
          className={`inline-block font-medium tabular-nums ${
            rep.underline === 1
              ? 'border-b-[1.5px] border-current pb-[1px]'
              : rep.underline === 2
              ? 'border-b-[3px] border-double border-current pb-[1px]'
              : ''
          }`}
        >
          {rep.text}
        </span>

        {rep.octave < 0 && (
          <span
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.52em] font-bold leading-none"
            style={{ bottom: rep.underline > 0 ? '-0.48em' : '-0.34em' }}
          >
            {rep.octave <= -2 ? '••' : '•'}
          </span>
        )}
      </span>
    </span>
  );
};
