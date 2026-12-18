import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  DatabaseBackup,
  Filter,
  RefreshCw,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import MustahikGrid from '../components/MustahikGrid';
import mockData from '../data/mockData.json';
import { edukasiApi, extractErrorMessage, isNetworkOrUnavailableError } from '../services/api';

const DEFAULT_CATEGORIES = [
  'Semua',
  'Dasar Zakat',
  'Fiqh Zakat',
  'Zakat Penghasilan',
  'Zakat Maal',
  'Zakat Fitrah',
];

function ArticlesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {[1, 2, 3, 4, 5].map((slot) => (
        <div
          key={slot}
          className="animate-pulse rounded-2xl border border-cream-dark bg-cream-soft p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-28 rounded-full bg-cream-dark" />
            <div className="h-4 w-12 rounded bg-cream-dark" />
          </div>
          <div className="h-6 w-4/5 rounded-md bg-cream-dark" />
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded bg-cream-dark/80" />
            <div className="h-3.5 w-5/6 rounded bg-cream-dark/70" />
          </div>
          <div className="h-4 w-28 rounded bg-cream-dark" />
        </div>
      ))}
    </div>
  );
}

export default function EdukasiPage() {
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [availableCategories, setAvailableCategories] = useState(DEFAULT_CATEGORIES);

  const [articles, setArticles] = useState([]);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [articlesError, setArticlesError] = useState('');
  const [usingOfflineArticles, setUsingOfflineArticles] = useState(false);

  const [mustahikItems, setMustahikItems] = useState([]);
  const [dalilUtama, setDalilUtama] = useState(null);
  const [mustahikLoading, setMustahikLoading] = useState(true);
  const [mustahikError, setMustahikError] = useState('');

  const fetchArticles = useCallback(async (kategori) => {
    setArticlesLoading(true);
    setArticlesError('');
    setUsingOfflineArticles(false);

    try {
      const response = await edukasiApi.getAll(
        kategori && kategori !== 'Semua' ? { kategori } : {}
      );
      const list = response?.data?.data?.items || [];
      setArticles(list);

      if (!kategori || kategori === 'Semua') {
        const dynamicCategories = Array.from(
          new Set(list.map((item) => item.kategori).filter(Boolean))
        );
        if (dynamicCategories.length > 0) {
          setAvailableCategories(['Semua', ...dynamicCategories]);
        }
      }
    } catch (error) {
      const msg = isNetworkOrUnavailableError(error)
        ? 'Server API belum aktif atau tidak dapat dijangkau. Pastikan backend Sakinah Zakat berjalan.'
        : extractErrorMessage(error, 'Gagal memuat daftar artikel edukasi.');
      setArticles([]);
      setArticlesError(msg);
    } finally {
      setArticlesLoading(false);
    }
  }, []);

  const fetchMustahik = useCallback(async () => {
    setMustahikLoading(true);
    setMustahikError('');

    try {
      const response = await edukasiApi.getMustahik();
      const payload = response?.data?.data || {};
      setMustahikItems(payload.items || []);
      setDalilUtama(payload.dalil_utama || mockData.edukasi.mustahik.dalil_utama);
    } catch (error) {
      const msg = isNetworkOrUnavailableError(error)
        ? 'Server API belum aktif sehingga daftar 8 golongan mustahik belum dapat dimuat.'
        : extractErrorMessage(error, 'Gagal memuat daftar golongan mustahik.');
      setMustahikItems([]);
      setDalilUtama(null);
      setMustahikError(msg);
    } finally {
      setMustahikLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles(selectedKategori);
  }, [fetchArticles, selectedKategori]);

  useEffect(() => {
    fetchMustahik();
  }, [fetchMustahik]);

  const handleUseOfflineFallback = () => {
    const filteredMock =
      selectedKategori === 'Semua'
        ? mockData.edukasi.items
        : mockData.edukasi.items.filter(
            (item) => item.kategori.toLowerCase() === selectedKategori.toLowerCase()
          );
    setArticles(filteredMock);
    setArticlesError('');
    setUsingOfflineArticles(true);

    setMustahikItems(mockData.edukasi.mustahik.items);
    setDalilUtama(mockData.edukasi.mustahik.dalil_utama);
    setMustahikError('');
  };

  const handleRetryAll = () => {
    fetchArticles(selectedKategori);
    fetchMustahik();
  };

  const displayedArticles = useMemo(() => {
    if (!usingOfflineArticles) return articles;
    if (selectedKategori === 'Semua') return mockData.edukasi.items;
    return mockData.edukasi.items.filter(
      (item) => item.kategori.toLowerCase() === selectedKategori.toLowerCase()
    );
  }, [articles, selectedKategori, usingOfflineArticles]);

  return (
    <BaseContainer className="py-6 sm:py-10 lg:py-12">
      <div className="space-y-10">
        {/* Header Katalog Edukasi */}
        <section className="rounded-3xl border border-navy-light bg-navy p-6 text-cream shadow-lg sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-light px-3.5 py-1 text-xs font-semibold text-gold">
            <BookOpen className="h-3.5 w-3.5" />
            Ensiklopedia Fiqh Zakat
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            Edukasi Zakat &amp; 8 Golongan Mustahik
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Pelajari dasar hukum, syarat wajib nisab 85 gram emas, serta delapan golongan penerima
            zakat (asnaf) dengan dalil Al-Qur&rsquo;an, Hadits, dan rujukan resmi BAZNAS RI.
          </p>
        </section>

        {/* Banner Mode Cadangan Offline (jika diaktifkan user) */}
        {usingOfflineArticles && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-xs text-navy sm:flex-row sm:items-center">
            <p>
              <span className="font-bold">Mode Pratinjau Offline:</span> Menampilkan data cadangan
              lokal (<code className="font-mono">mockData.json</code>) karena server API belum aktif.
            </p>
            <button
              type="button"
              onClick={handleRetryAll}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 font-semibold text-white transition hover:bg-navy-light"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Sambungkan Ulang
            </button>
          </div>
        )}

        {/* Seksi Katalog Artikel Ensiklopedia */}
        <section aria-labelledby="artikel-edukasi-heading" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="artikel-edukasi-heading" className="text-xl font-bold text-navy sm:text-2xl">
                Materi Ensiklopedia Fiqh Zakat
              </h2>
              <p className="mt-1 text-sm text-navy-muted">
                Pilih kategori untuk memfilter artikel dakwah dan ketentuan zakat.
              </p>
            </div>
            {!articlesLoading && !articlesError && (
              <span className="text-xs font-semibold text-navy-muted">
                Menampilkan {displayedArticles.length} artikel
              </span>
            )}
          </div>

          {/* Filter Kategori */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter kategori artikel edukasi"
          >
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-navy-muted">
              <Filter className="h-3.5 w-3.5" />
              Kategori:
            </span>
            {availableCategories.map((kategori) => {
              const isActive = selectedKategori === kategori;
              return (
                <button
                  key={kategori}
                  type="button"
                  onClick={() => setSelectedKategori(kategori)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-navy text-white shadow-xs'
                      : 'border border-cream-dark bg-white text-navy-muted hover:border-sapphire/40 hover:text-navy'
                  }`}
                >
                  {kategori}
                </button>
              );
            })}
          </div>

          {/* Loading Skeleton */}
          {articlesLoading && <ArticlesSkeleton />}

          {/* Error State dengan Tombol Coba Lagi */}
          {!articlesLoading && articlesError && (
            <div
              className="rounded-3xl border border-red-200 bg-red-50/90 p-6 text-center sm:p-8"
              role="alert"
            >
              <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
              <h3 className="mt-3 text-base font-bold text-navy">
                Gagal Memuat Katalog Edukasi
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-navy-muted">{articlesError}</p>
              <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => fetchArticles(selectedKategori)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-sapphire-dark"
                >
                  <RefreshCw className="h-4 w-4" />
                  Coba Lagi
                </button>
                <button
                  type="button"
                  onClick={handleUseOfflineFallback}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-cream"
                >
                  <DatabaseBackup className="h-4 w-4 text-gold" />
                  Lihat Data Cadangan Lokal
                </button>
              </div>
            </div>
          )}

          {/* Empty State Kategori */}
          {!articlesLoading && !articlesError && displayedArticles.length === 0 && (
            <div className="rounded-3xl border border-cream-dark bg-cream-soft p-8 text-center">
              <p className="text-sm font-semibold text-navy">
                Belum ada artikel pada kategori &ldquo;{selectedKategori}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSelectedKategori('Semua')}
                className="mt-4 rounded-xl bg-sapphire px-4 py-2 text-xs font-semibold text-white transition hover:bg-sapphire-dark"
              >
                Tampilkan Semua Kategori
              </button>
            </div>
          )}

          {/* Daftar Kartu Artikel */}
          {!articlesLoading && !articlesError && displayedArticles.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedArticles.map((artikel, index) => (
                <article
                  key={artikel.slug || artikel.id || index}
                  className="group flex flex-col justify-between rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-sapphire/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-gold-soft px-3 py-1 text-[11px] font-semibold text-gold">
                        {artikel.kategori}
                      </span>
                      <span className="text-xs font-bold text-navy-muted">
                        #{String(artikel.urutan || index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-navy">
                      {artikel.judul}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-navy-muted sm:text-sm">
                      {artikel.ringkasan || artikel.deskripsi}
                    </p>

                    {(artikel.sumber_rujukan || artikel.rujukan) && (
                      <p className="mt-3 text-[11px] font-semibold text-sapphire">
                        Rujukan: {artikel.sumber_rujukan || artikel.rujukan}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/edukasi/${artikel.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sapphire hover:underline"
                  >
                    <span>Baca Materi Lengkap</span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Seksi 8 Golongan Mustahik */}
        <MustahikGrid
          dalilUtama={dalilUtama}
          items={mustahikItems}
          loading={mustahikLoading}
          error={mustahikError}
          onRetry={fetchMustahik}
        />
      </div>
    </BaseContainer>
  );
}
