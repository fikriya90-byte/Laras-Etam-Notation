import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Irama, Laras, Pathet, Score } from '../model/types';
import { NADA_DASAR_FREQS } from '../notasi/tuning';

interface ScoreHeaderModalProps {
  score: Score;
  implicitBentukKolotomik: boolean;
  onToggleImplicitBentuk: (val: boolean) => void;
  onSave: (patch: Partial<Score>) => void;
  onRequestChangeLaras: (nextLaras: Laras) => void;
  onClose: () => void;
}

export const ScoreHeaderModal: React.FC<ScoreHeaderModalProps> = ({
  score,
  implicitBentukKolotomik,
  onToggleImplicitBentuk,
  onSave,
  onRequestChangeLaras,
  onClose,
}) => {
  const [judul, setJudul] = useState(score.judul);
  const [pengarang, setPengarang] = useState(score.pengarang);
  const [sumber, setSumber] = useState(score.sumber);
  const [pathet, setPathet] = useState<Pathet>(score.pathet);
  const [irama, setIrama] = useState<Irama>(score.irama);
  const [nadaDasar, setNadaDasar] = useState(score.nadaDasar);
  const [birama, setBirama] = useState(score.birama);
  const [gatraPerBaris, setGatraPerBaris] = useState(score.gatraPerBaris);
  const [gatraPerKenong, setGatraPerKenong] = useState(score.bentukGendhing.gatraPerKenong);
  const [gatraPerKempul, setGatraPerKempul] = useState(score.bentukGendhing.gatraPerKempul);
  const [gatraPerKethuk, setGatraPerKethuk] = useState(score.bentukGendhing.gatraPerKethuk);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      judul: judul.trim() || 'Partitur Tanpa Judul',
      pengarang: pengarang.trim(),
      sumber: sumber.trim(),
      pathet,
      irama,
      nadaDasar,
      birama: birama.trim() || '4/4',
      gatraPerBaris: Math.max(1, Math.min(8, gatraPerBaris)),
      bentukGendhing: {
        gatraPerKenong: Math.max(1, gatraPerKenong),
        gatraPerKempul: Math.max(1, gatraPerKempul),
        gatraPerKethuk: Math.max(1, gatraPerKethuk),
      },
    });
    onClose();
  };

  const inputCls =
    'w-full rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#27221C] px-3 py-2 text-xs text-[#1F1B16] dark:text-[#F3EFE8]';

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E1A16] border border-[#DDD5C8] dark:border-[#3A342C] rounded-lg shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDD5C8] dark:border-[#3A342C]">
          <h2 className="font-display text-2xl font-bold text-[#1F1B16] dark:text-[#F3EFE8]">
            Metadata Partitur &amp; Bentuk Gĕndhìng
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup metadata"
            className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] text-[#6B6257]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
              Judul Gĕndhìng / Lagu
            </label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              maxLength={200}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Pengarang / Penata
              </label>
              <input
                type="text"
                value={pengarang}
                onChange={(e) => setPengarang(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Sumber / Naskah
              </label>
              <input
                type="text"
                value={sumber}
                onChange={(e) => setSumber(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Laras
              </label>
              <select
                value={score.laras}
                onChange={(e) => onRequestChangeLaras(e.target.value as Laras)}
                className={inputCls}
              >
                <option value="slendro">Sléndro</option>
                <option value="pelog">Pélog</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Pathĕt
              </label>
              <select
                value={pathet}
                onChange={(e) => setPathet(e.target.value as Pathet)}
                className={inputCls}
              >
                {score.laras === 'slendro' ? (
                  <>
                    <option value="nem">Nem</option>
                    <option value="sanga">Sångå</option>
                    <option value="manyura">Manyurå</option>
                  </>
                ) : (
                  <>
                    <option value="lima">Limå</option>
                    <option value="nem">Ěněm</option>
                    <option value="barang">Barang</option>
                    <option value="bem">Bĕm</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Irama
              </label>
              <select
                value={irama}
                onChange={(e) => setIrama(e.target.value as Irama)}
                className={inputCls}
              >
                <option value="I">I</option>
                <option value="II">II</option>
                <option value="III">III</option>
                <option value="">Kosong</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Nada Dasar (1 =)
              </label>
              <select
                value={nadaDasar}
                onChange={(e) => setNadaDasar(e.target.value)}
                className={inputCls}
              >
                {Object.keys(NADA_DASAR_FREQS).map((nd) => (
                  <option key={nd} value={nd}>
                    {nd}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Birama
              </label>
              <input
                type="text"
                value={birama}
                onChange={(e) => setBirama(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-semibold text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                Gatra per Baris (1–8)
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={gatraPerBaris}
                onChange={(e) => setGatraPerBaris(Number(e.target.value))}
                className={`${inputCls} font-mono-tabular`}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#DDD5C8] dark:border-[#3A342C]">
            <h3 className="font-semibold mb-2">Bentuk Gĕndhìng (Interval Kolotomik)</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                  Gatra / Kĕnòng
                </label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={gatraPerKenong}
                  onChange={(e) => setGatraPerKenong(Number(e.target.value))}
                  className={`${inputCls} font-mono-tabular`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                  Gatra / Kĕmpùl
                </label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={gatraPerKempul}
                  onChange={(e) => setGatraPerKempul(Number(e.target.value))}
                  className={`${inputCls} font-mono-tabular`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                  Gatra / Kĕthùk
                </label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={gatraPerKethuk}
                  onChange={(e) => setGatraPerKethuk(Number(e.target.value))}
                  className={`${inputCls} font-mono-tabular`}
                />
              </div>
            </div>
            <label className="mt-3 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={implicitBentukKolotomik}
                onChange={(e) => onToggleImplicitBentuk(e.target.checked)}
                className="accent-[#7A4A2B]"
              />
              <span>
                Bunyikan kĕnòng/kĕmpùl otomatis sesuai bentuk gĕndhìng bila tidak tertulis eksplisit
              </span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-[#DDD5C8] dark:border-[#3A342C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:text-[#15120F]"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
