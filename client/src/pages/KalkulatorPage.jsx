import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import mockData from '../data/mockData.json';
import { formatRupiah } from '../utils/formatters';

export default function KalkulatorPage() {
  const { emas, fitrah, referensi } = mockData.nisab;

  return (
    <BaseContainer size="narrow" className="py-8 sm:py-12">
      <div className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
          <Calculator className="h-3.5 w-3.5" />
          Fondasi Kalkulator Zakat
        </span>
        <h1 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
          Simulasi Kalkulator Zakat Interaktif
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-navy-muted">
          Halaman kalkulator penuh akan terhubung ke <code className="font-mono text-sapphire">GET /api/v1/kalkulator/nisab</code> dan{' '}
          <code className="font-mono text-sapphire">POST /api/v1/kalkulator/hitung</code> pada fase implementasi kalkulator.
        </p>

        <div className="mt-6 rounded-2xl border border-cream-dark bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-navy-muted">
            Parameter Nisab Terkunci ({referensi.join(' & ')})
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-cream-soft p-4">
              <p className="text-xs text-navy-muted">Nisab Tahunan (85 gr Emas)</p>
              <p className="mt-1 text-lg font-bold text-navy">{formatRupiah(emas.nisabTahunan)}</p>
            </div>
            <div className="rounded-xl bg-cream-soft p-4">
              <p className="text-xs text-navy-muted">Nisab Bulanan</p>
              <p className="mt-1 text-lg font-bold text-navy">{formatRupiah(emas.nisabBulanan)}</p>
            </div>
            <div className="rounded-xl bg-cream-soft p-4">
              <p className="text-xs text-navy-muted">Kadar Zakat Maal / Penghasilan</p>
              <p className="mt-1 text-lg font-bold text-sapphire">2,5%</p>
            </div>
            <div className="rounded-xl bg-cream-soft p-4">
              <p className="text-xs text-navy-muted">Zakat Fitrah / Jiwa</p>
              <p className="mt-1 text-lg font-bold text-navy">
                {formatRupiah(fitrah.nominalPerJiwa)} ({fitrah.takaranKg} kg)
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/tentang"
            className="rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light"
          >
            Cek Status Layanan API
          </Link>
        </div>
      </div>
    </BaseContainer>
  );
}
