import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Degree, NoteToken } from '../model/types';
import { KepatihanTokenView } from '../render/KepatihanTokenView';

interface FontTestViewProps {
  nativeFontLoaded: boolean;
  useNativeFont: boolean;
  enableSs01: boolean;
  onToggleSs01: (val: boolean) => void;
  onBack: () => void;
}

export const FontTestView: React.FC<FontTestViewProps> = ({
  nativeFontLoaded,
  useNativeFont,
  enableSs01,
  onToggleSs01,
  onBack,
}) => {
  const [fontFacesInfo, setFontFacesInfo] = useState<string[]>([]);

  useEffect(() => {
    if ('fonts' in document) {
      const list = Array.from(document.fonts)
        .filter((f) => f.family.replace(/['"]/g, '') === 'Kridhamardawa')
        .map((f) => `${f.family} (${f.weight}) — status: ${f.status}`);
      setFontFacesInfo(list);
    }
  }, [nativeFontLoaded]);

  const sampleKenongPlesedan: NoteToken = {
    tipe: 'nada',
    derajat: 2,
    oktaf: 0,
    mod: ['P'],
    plesedan: 6,
  };

  const sampleKempyung: NoteToken = {
    tipe: 'nada',
    derajat: 2,
    oktaf: 0,
    mod: [],
    plesedan: null,
    kempyung: { derajat: 5, oktaf: 0 },
  };

  const sampleKethuk: NoteToken = {
    tipe: 'nada',
    derajat: 5,
    oktaf: 0,
    mod: ['='],
    plesedan: null,
  };

  const sampleSubBeat1: NoteToken = {
    tipe: 'nada',
    derajat: 3,
    oktaf: 0,
    mod: ['J'],
    plesedan: null,
  };
  const sampleSubBeat2: NoteToken = {
    tipe: 'nada',
    derajat: 5,
    oktaf: 0,
    mod: ['J'],
    plesedan: null,
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-4xl mx-auto space-y-6 text-xs">
        <div className="flex items-center justify-between border-b border-[#DDD5C8] dark:border-[#3A342C] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Tentang</span>
            </button>
            <h1 className="font-display text-2xl font-bold">
              Uji Karakter Font Kridhamardawa
            </h1>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={enableSs01}
              onChange={(e) => onToggleSs01(e.target.checked)}
              className="accent-[#7A4A2B]"
            />
            <span>Aktifkan ss01 (caping / +)</span>
          </label>
        </div>

        {/* Status FontFace API */}
        <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            {nativeFontLoaded ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#2F6F4A]" />
                <span>FontFace Kridhamardawa Terpasang (status: loaded)</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#8A5A00]" />
                <span>
                  FontFace Kridhamardawa belum dipasang — menampilkan renderer vektor SVG presisi.
                  Unggah .TTF di menu Pengaturan untuk menguji glif asli.
                </span>
              </>
            )}
          </div>
          {fontFacesInfo.length > 0 && (
            <ul className="list-disc pl-5 font-mono-tabular text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              {fontFacesInfo.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Uji Aturan <fontVerification> */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2">
            <h2 className="font-semibold">1. Plèsèdan CSS &lt;sup&gt; (bukan Q–U font)</h2>
            <div className="p-4 rounded bg-[#F7F4EE] dark:bg-[#27221C] flex items-center justify-center text-3xl">
              <KepatihanTokenView
                token={sampleKenongPlesedan}
                useNativeFont={useNativeFont}
                enableSs01={enableSs01}
                fontSizePt={22}
              />
            </div>
            <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Angka 6 plèsèdan harus tampil sebagai superskrip normal di kanan atas nada utama 2
              dengan kĕmpùl (bukan huruf E/Y atau panah).
            </p>
          </div>

          <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2">
            <h2 className="font-semibold">2. Kempyung 2/5 (OpenType ss02)</h2>
            <div className="p-4 rounded bg-[#F7F4EE] dark:bg-[#27221C] flex items-center justify-center text-3xl">
              <KepatihanTokenView
                token={sampleKempyung}
                useNativeFont={useNativeFont}
                enableSs01={enableSs01}
                fontSizePt={22}
              />
            </div>
            <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Harus tampil sebagai pecahan bertumpuk vertikal dengan pemisah miring.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2">
            <h2 className="font-semibold">3. Tanda Harga ½ Ketukan j3 j5 (liga)</h2>
            <div className="p-4 rounded bg-[#F7F4EE] dark:bg-[#27221C] flex items-center justify-center gap-1 text-3xl">
              <KepatihanTokenView
                token={sampleSubBeat1}
                useNativeFont={useNativeFont}
                enableSs01={enableSs01}
                fontSizePt={22}
              />
              <KepatihanTokenView
                token={sampleSubBeat2}
                useNativeFont={useNativeFont}
                enableSs01={enableSs01}
                fontSizePt={22}
              />
            </div>
          </div>

          <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-2">
            <h2 className="font-semibold">4. Kĕthùk =5 (ss01 mati vs aktif)</h2>
            <div className="p-4 rounded bg-[#F7F4EE] dark:bg-[#27221C] flex items-center justify-center gap-8 text-3xl">
              <div className="text-center">
                <KepatihanTokenView
                  token={sampleKethuk}
                  useNativeFont={useNativeFont}
                  enableSs01={false}
                  fontSizePt={22}
                />
                <span className="block text-[10px] mt-1 font-sans">ss01 OFF</span>
              </div>
              <div className="text-center">
                <KepatihanTokenView
                  token={sampleKethuk}
                  useNativeFont={useNativeFont}
                  enableSs01={true}
                  fontSizePt={22}
                />
                <span className="block text-[10px] mt-1 font-sans">ss01 ON</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid Plèsèdan 1–7 */}
        <div className="p-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] space-y-3">
          <h2 className="font-semibold">Grid Uji Plèsèdan 1–7</h2>
          <div className="grid grid-cols-7 gap-2 text-center">
            {([1, 2, 3, 4, 5, 6, 7] as Degree[]).map((deg) => (
              <div
                key={deg}
                className="p-3 rounded border border-[#DDD5C8] dark:border-[#3A342C] flex flex-col items-center gap-1"
              >
                <KepatihanTokenView
                  token={{ tipe: 'nada', derajat: 1, oktaf: 0, mod: ['N'], plesedan: deg }}
                  useNativeFont={useNativeFont}
                  enableSs01={enableSs01}
                  fontSizePt={18}
                />
                <span className="text-[10px] font-mono-tabular">Plèsèdan {deg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
