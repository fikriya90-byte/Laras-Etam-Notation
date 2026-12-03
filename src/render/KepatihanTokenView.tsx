import React from 'react';
import { KendhangToken, ModifierCode, NoteToken, PenandaToken, Token } from '../model/types';
import { KENDHANG_META, PENANDA_META } from '../notasi/kridhamardawa';
import { tokenToKridhamardawaRaw } from '../notasi/conversion';

interface KepatihanTokenViewProps {
  token: Token;
  useNativeFont?: boolean;
  enableSs01?: boolean;
  fontSizePt?: number;
  inSubBeatGroup?: boolean;
}

function renderKolotomik(note: NoteToken): React.ReactNode {
  const hasN = note.mod.includes('N');
  const hasP = note.mod.includes('P');
  const hasKethuk = note.mod.includes('=');
  const hasKempyang = note.mod.includes('-');
  const hasJapan = note.mod.includes('SJ');
  const ples = note.plesedan;

  if (!hasN && !hasP && !hasKethuk && !hasKempyang && !hasJapan) return null;

  const isBelow = note.kolotomikPosisi === 'bawah';
  const isLane = note.kolotomikPosisi === 'lane';
  const yOffsetStyle: React.CSSProperties = isBelow
    ? { bottom: note.oktaf < 0 ? '-0.72em' : '-0.52em', height: '0.45em', whiteSpace: 'nowrap' }
    : isLane
    ? { top: '-1.02em', height: '0.45em', whiteSpace: 'nowrap' }
    : { top: note.oktaf > 0 ? '-0.68em' : '-0.48em', height: '0.45em', whiteSpace: 'nowrap' };

  return (
    <span
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
      style={yOffsetStyle}
    >
      {hasN && hasP && (
        <svg viewBox="0 0 24 14" className="w-[0.95em] h-[0.55em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M 3 11 Q 12 4 21 11" />
          <path d="M 3 3 Q 12 10 21 3" />
        </svg>
      )}
      {hasN && !hasP && (
        <svg viewBox="0 0 22 10" className="w-[0.88em] h-[0.42em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M 2 8 Q 11 1 20 8" />
        </svg>
      )}
      {hasP && !hasN && (
        <svg viewBox="0 0 22 10" className="w-[0.88em] h-[0.42em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M 2 2 Q 11 9 20 2" />
        </svg>
      )}
      {hasKethuk && <span className="text-[0.68em] font-semibold leading-none">+</span>}
      {hasKempyang && <span className="text-[0.72em] font-bold leading-none">–</span>}
      {hasJapan && (
        <span className="text-[0.68em] leading-none font-serif">
          ~<sup className="text-[0.65em] -ml-0.5">p</sup>
        </span>
      )}
      {ples !== null && (hasN || hasP) && (
        <sup className="plesedan-sup font-semibold">{ples}</sup>
      )}
    </span>
  );
}

function renderGongEnclosure(note: NoteToken): React.ReactNode {
  const hasHageng = note.mod.includes('G');
  const hasS0 = note.mod.includes('S0');
  const hasS9 = note.mod.includes('S9');
  const hasSG = note.mod.includes('SG');

  if (!hasHageng && !hasS0 && !hasS9 && !hasSG) return null;

  return (
    <>
      {hasHageng && (
        <svg
          viewBox="0 0 28 34"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1.35em] h-[1.55em]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
        >
          <ellipse cx="14" cy="17" rx="11.5" ry="14.5" />
        </svg>
      )}
      {hasS9 && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[1.15em] font-light tracking-[0.65em] whitespace-nowrap">
          ()
        </span>
      )}
      {hasS0 && (
        <span className="pointer-events-none absolute -right-[0.28em] top-1/2 -translate-y-1/2 text-[1.22em] font-normal leading-none">
          )
        </span>
      )}
      {hasSG && (
        <svg
          viewBox="0 0 24 34"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1.15em] h-[1.55em]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d="M 4 7 Q 12 1 20 7" />
          <path d="M 4 27 Q 12 33 20 27" />
        </svg>
      )}
    </>
  );
}

function renderTandaHargaBars(mods: ModifierCode[] | undefined, inGroup?: boolean): React.ReactNode {
  if (!mods || inGroup) return null;
  const count = mods.includes('L') ? 3 : mods.includes('K') ? 2 : mods.includes('J') ? 1 : 0;
  if (count === 0) return null;

  return (
    <span
      className="pointer-events-none absolute left-[-1px] right-[-1px] flex flex-col gap-[1.5px]"
      style={{ top: '-0.12em' }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <span key={idx} className="block h-[1.3px] bg-current w-full" />
      ))}
    </span>
  );
}

function renderVocalBelow(mods: ModifierCode[] | undefined): React.ReactNode {
  if (!mods) return null;
  const hasZ = mods.includes('Z');
  const hasX = mods.includes('X');
  const hasC = mods.includes('C');
  const hasGR = mods.includes('GR');
  const hasJV = mods.includes('JV');
  if (!hasZ && !hasX && !hasC && !hasGR && !hasJV) return null;

  return (
    <>
      {(hasZ || hasX || hasC) && (
        <span
          className="pointer-events-none absolute left-[-1px] right-[-1px] h-[0.22em] flex items-end"
          style={{ bottom: '-0.22em' }}
        >
          {hasZ && (
            <span className="w-full h-full border-b-[1.4px] border-l-[1.4px] border-current rounded-bl-[4px]" />
          )}
          {!hasZ && hasC && (
            <span className="w-full h-full border-b-[1.4px] border-r-[1.4px] border-current rounded-br-[4px]" />
          )}
          {!hasZ && !hasC && hasX && (
            <span className="w-full border-b-[1.4px] border-current" />
          )}
        </span>
      )}
      {hasGR && (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.62em] leading-none"
          style={{ bottom: '-0.48em' }}
        >
          ʿ
        </span>
      )}
      {hasJV && (
        <span className="ml-[1px] text-[0.85em] leading-none self-end">,</span>
      )}
    </>
  );
}

function renderPenanda(tok: PenandaToken): React.ReactNode {
  const meta = PENANDA_META[tok.kode];
  if (tok.kode === 'suwuk') {
    return (
      <span className="inline-block text-[0.72em] font-semibold tracking-tight px-0.5 italic">
        swk
      </span>
    );
  }
  if (tok.kode === 'ulang_buka') {
    return <span className="inline-block text-[1.1em] font-serif pr-0.5">⟦</span>;
  }
  if (tok.kode === 'ulang_tutup') {
    return <span className="inline-block text-[1.1em] font-serif pl-0.5">⟧</span>;
  }
  if (tok.kode === 'diperlambat') {
    return (
      <span title={meta.nama} className="inline-flex items-center text-[0.82em] px-0.5">
        ⟵
      </span>
    );
  }
  if (tok.kode === 'dipercepat') {
    return (
      <span title={meta.nama} className="inline-flex items-center text-[0.82em] px-0.5">
        ⟶
      </span>
    );
  }
  return (
    <span title={meta?.nama} className="inline-block text-[0.88em] px-0.5">
      {meta?.simbolTeks ?? ''}
    </span>
  );
}

function renderKendhang(tok: KendhangToken): React.ReactNode {
  const meta = KENDHANG_META[tok.kode];
  return (
    <span
      title={`${meta?.nama ?? tok.kode} (${meta?.tombol ?? ''})`}
      className="relative inline-flex items-center justify-center px-0.5 text-[0.92em] font-medium"
    >
      {renderTandaHargaBars(tok.mod, false)}
      <span>{meta?.simbolTeks ?? tok.kode}</span>
      {renderVocalBelow(tok.mod)}
    </span>
  );
}

/**
 * Merender satu token Kepatihan.
 * Jika `useNativeFont` aktif, token ditulis sebagai satu elemen teks (mempertahankan posisi OpenType
 * `liga`/`ss02`/`ss01`) dengan plèsèdan dirender menggunakan CSS `<sup className="plesedan-sup">`.
 */
export const KepatihanTokenView: React.FC<KepatihanTokenViewProps> = ({
  token,
  useNativeFont = false,
  enableSs01 = false,
  fontSizePt = 18,
  inSubBeatGroup = false,
}) => {
  if (token.tipe === 'teks') {
    return (
      <span
        className={`inline-block text-[11px] px-1 text-[#6B6257] dark:text-[#B5AB9C] ${
          token.tebal ? 'font-bold' : ''
        } ${token.miring ? 'italic' : ''}`}
      >
        {token.isi}
      </span>
    );
  }

  if (useNativeFont) {
    const raw = tokenToKridhamardawaRaw(token, { omitPlesedan: true });
    const hasHarga =
      'mod' in token &&
      Array.isArray(token.mod) &&
      token.mod.some((m) => m === 'J' || m === 'K' || m === 'L');
    const hasKempyung = token.tipe === 'nada' && Boolean(token.kempyung);
    const isInvalid = token.tipe === 'nada' && token.invalidSlendro;
    const offsetStyle: React.CSSProperties = {
      fontSize: `${fontSizePt}pt`,
      ...(token.tipe === 'nada' && (token.offsetX || token.offsetY)
        ? { transform: `translate(${token.offsetX ?? 0}px, ${token.offsetY ?? 0}px)` }
        : {}),
    };

    return (
      <span className="inline-flex items-baseline" style={offsetStyle} title={token.tipe === 'nada' ? token.catatan : undefined}>
        <span
          className={`font-kridhamardawa inline-block leading-[0.8] ${
            hasHarga ? 'kridhamardawa-liga' : ''
          } ${hasKempyung ? 'kridhamardawa-ss02' : ''} ${
            enableSs01 ? 'kridhamardawa-ss01' : ''
          } ${
            isInvalid ? 'text-[#A3271B] dark:text-[#F08A80] underline decoration-wavy' : ''
          }`}
        >
          {raw}
        </span>
        {token.tipe === 'nada' && token.plesedan !== null && (
          <sup className="plesedan-sup font-semibold">{token.plesedan}</sup>
        )}
      </span>
    );
  }

  if (token.tipe === 'penanda') {
    return renderPenanda(token);
  }

  if (token.tipe === 'kendhang') {
    return renderKendhang(token);
  }

  if (token.tipe === 'sela' || token.tipe === 'perpanjangan') {
    const mods = token.mod ?? [];
    const hasHarga = mods.some((m) => m === 'J' || m === 'K' || m === 'L');
    return (
      <span
        className={`relative inline-flex items-center justify-center leading-none select-none ${
          hasHarga ? 'text-[0.84em]' : ''
        }`}
      >
        {renderTandaHargaBars(mods, inSubBeatGroup)}
        <span className="inline-block px-[2px]">•</span>
        {renderVocalBelow(mods)}
      </span>
    );
  }

  const hasHarga = token.mod.some((m) => m === 'J' || m === 'K' || m === 'L');
  const hasRebabMaju = token.mod.includes('KM');
  const hasRebabMundur = token.mod.includes('KR');
  const offsetTransform =
    token.offsetX || token.offsetY
      ? `translate(${token.offsetX ?? 0}px, ${token.offsetY ?? 0}px)`
      : undefined;

  return (
    <span
      className={`relative inline-flex items-center justify-center leading-none select-none px-[1px] ${
        hasHarga ? 'text-[0.84em]' : ''
      } ${token.invalidSlendro ? 'text-[#A3271B] dark:text-[#F08A80]' : ''}`}
      style={offsetTransform ? { transform: offsetTransform } : undefined}
      title={
        token.invalidSlendro
          ? `Nada ${token.derajat} tidak ada di laras sléndro`
          : token.catatan || undefined
      }
    >
      {(hasRebabMaju || hasRebabMundur) && (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.65em] font-semibold"
          style={{ top: '-0.85em' }}
        >
          {hasRebabMaju ? '/' : '\\'}
        </span>
      )}

      {renderTandaHargaBars(token.mod, inSubBeatGroup)}
      {renderKolotomik(token)}
      {renderGongEnclosure(token)}

      {token.oktaf > 0 && (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.58em] leading-none font-bold tracking-[-0.08em]"
          style={{ top: '-0.26em' }}
        >
          {token.oktafAlt7 ? '••' : token.oktaf === 2 ? '••' : '•'}
        </span>
      )}

      {token.kempyung ? (
        <span className="inline-flex items-center text-[0.72em] leading-none font-medium">
          <sup className="-translate-y-[0.18em]">{token.derajat}</sup>
          <span className="mx-[0.5px]">⁄</span>
          <sub className="translate-y-[0.18em]">{token.kempyung.derajat}</sub>
        </span>
      ) : (
        <span className="inline-block font-medium tabular-nums">{token.derajat}</span>
      )}

      {token.oktaf < 0 && (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[0.58em] leading-none font-bold tracking-[-0.08em]"
          style={{ bottom: '-0.24em' }}
        >
          {token.oktafAlt7 ? '••' : token.oktaf === -2 ? '••' : '•'}
        </span>
      )}

      {renderVocalBelow(token.mod)}
    </span>
  );
};
