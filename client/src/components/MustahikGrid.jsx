import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Compass,
  HandHeart,
  HeartHandshake,
  Landmark,
  RefreshCw,
  Scale,
  Sparkles,
  Unlock,
  Users,
} from 'lucide-react';
import DalilCard from './DalilCard';

const ASNAF_ICON_MAP = {
  fakir: HandHeart,
  miskin: HeartHandshake,
  amil: Landmark,
  mualaf: Sparkles,
  muallaf: Sparkles,
  riqab: Unlock,
  gharimin: Scale,
  fisabilillah: BookOpen,
  'fi sabilillah': BookOpen,
  'ibnu sabil': Compass,
};

function getAsnafIcon(item) {
  const key = (item?.nama || item?.judul || '').trim().toLowerCase();
  return ASNAF_ICON_MAP[key] || Users;
}

export default function MustahikGrid({
  dalilUtama,
  items = [],
  loading = false,
  error = '',
  onRetry,
}) {
  return (
    <section className="rounded-3xl border border-cream-dark bg-cream-soft p-5 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
            <Users className="h-3.5 w-3.5" />
            Asnaf Penerima Zakat
          </span>
          <h2 className="mt-2.5 text-xl font-bold text-navy sm:text-2xl">
            8 Golongan Mustahik Menurut Al-Qur&rsquo;an
          </h2>
          <p className="mt-1 text-sm text-navy-muted">
            Allah SWT menetapkan secara tegas delapan golongan yang berhak menerima dana zakat dalam QS. At-Taubah: 60.
          </p>
        </div>
      </div>

      {/* Banner Dalil Utama QS. At-Taubah: 60 */}
      {dalilUtama && (
        <div className="mt-5">
          <DalilCard
            arab={dalilUtama.isi_dalil_arab}
            latin={dalilUtama.dalil_latin}
            terjemahan={dalilUtama.terjemahan}
            sumber={dalilUtama.sumber_rujukan || dalilUtama.surat || 'QS. At-Taubah: 60'}
            label="Dalil Utama 8 Golongan Mustahik"
          />
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((slot) => (
            <div
              key={slot}
              className="animate-pulse rounded-2xl border border-cream-dark bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-cream-dark" />
                <div className="h-5 w-16 rounded bg-cream-dark" />
              </div>
              <div className="h-4 w-24 rounded bg-cream-dark" />
              <div className="h-3 w-full rounded bg-cream-dark/80" />
              <div className="h-3 w-4/5 rounded bg-cream-dark/70" />
            </div>
          ))}
        </div>
      )}

      {/* Error State dengan Tombol Coba Lagi */}
      {!loading && error && items.length === 0 && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
          <p className="mt-2 text-sm font-semibold text-navy">Gagal Memuat Daftar Mustahik</p>
          <p className="mt-1 text-xs text-navy-muted">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sapphire px-4 py-2 text-xs font-semibold text-white transition hover:bg-sapphire-dark"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          )}
        </div>
      )}

      {/* Grid 8 Golongan Mustahik */}
      {!loading && items.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => {
            const Icon = getAsnafIcon(item);
            const displayNumber = String(item.urutan || idx + 1).padStart(2, '0');
            const nama = item.nama || item.judul;
            const arab = item.arab || item.isi_dalil_arab;
            const deskripsi = item.ringkasan || item.deskripsi;

            return (
              <article
                key={item.slug || item.id || displayNumber}
                className="group flex flex-col justify-between rounded-2xl border border-cream-dark bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-sapphire/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire transition group-hover:bg-sapphire group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="rounded-md bg-cream px-2 py-0.5 text-xs font-bold text-navy-muted">
                        #{displayNumber}
                      </span>
                    </div>

                    {arab && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right text-lg font-bold text-navy"
                      >
                        {arab}
                      </p>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold text-navy">{nama}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-navy-muted">{deskripsi}</p>
                </div>

                {item.slug && (
                  <Link
                    to={`/edukasi/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sapphire hover:underline"
                  >
                    <span>Detail dalil</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
