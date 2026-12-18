import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  DatabaseBackup,
  FileSearch,
  RefreshCw,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import DalilCard from '../components/DalilCard';
import mockData from '../data/mockData.json';
import { edukasiApi, extractErrorMessage, isNetworkOrUnavailableError } from '../services/api';

function DetailSkeleton() {
  return (
    <div
      className="animate-pulse space-y-6 rounded-3xl border border-cream-dark bg-cream-soft p-6 sm:p-10"
      aria-busy="true"
    >
      <div className="flex gap-2">
        <div className="h-6 w-28 rounded-full bg-cream-dark" />
        <div className="h-6 w-40 rounded-full bg-cream-dark" />
      </div>
      <div className="h-9 w-4/5 rounded-lg bg-cream-dark" />
      <div className="h-4 w-full rounded bg-cream-dark/80" />
      <div className="h-40 w-full rounded-2xl bg-cream-dark/70" />
      <div className="space-y-3 pt-2">
        <div className="h-4 w-full rounded bg-cream-dark/80" />
        <div className="h-4 w-11/12 rounded bg-cream-dark/80" />
        <div className="h-4 w-4/5 rounded bg-cream-dark/70" />
      </div>
    </div>
  );
}

function findOfflineArticle(slug) {
  const fromArticles = mockData.edukasi.items.find((item) => item.slug === slug);
  if (fromArticles) return fromArticles;
  return mockData.edukasi.mustahik.items.find((item) => item.slug === slug) || null;
}

export default function EdukasiDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [usingOffline, setUsingOffline] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setErrorMessage('');
    setUsingOffline(false);

    try {
      const response = await edukasiApi.getBySlug(slug);
      const item = response?.data?.data?.item;
      if (!item) {
        setNotFound(true);
        setArticle(null);
      } else {
        setArticle(item);
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        setNotFound(true);
        setArticle(null);
      } else {
        const msg = isNetworkOrUnavailableError(error)
          ? 'Server API belum aktif atau tidak dapat dijangkau. Pastikan backend Sakinah Zakat berjalan.'
          : extractErrorMessage(error, 'Gagal memuat detail materi edukasi.');
        setErrorMessage(msg);
        setArticle(null);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const offlineMatch = findOfflineArticle(slug);

  const handleLoadOffline = () => {
    if (!offlineMatch) return;
    setArticle(offlineMatch);
    setErrorMessage('');
    setNotFound(false);
    setUsingOffline(true);
  };

  return (
    <BaseContainer size="narrow" className="py-6 sm:py-10 lg:py-12">
      {loading && <DetailSkeleton />}

      {!loading && notFound && (
        <div className="rounded-3xl border border-cream-dark bg-cream-soft p-8 text-center shadow-xs sm:p-12">
          <FileSearch className="mx-auto h-12 w-12 text-sapphire" />
          <h1 className="mt-4 text-2xl font-bold text-navy">Materi Edukasi Tidak Ditemukan</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-navy-muted">
            Artikel dengan alamat <code className="font-mono text-navy">{slug}</code> tidak
            tersedia atau telah dipindahkan.
          </p>
          <Link
            to="/edukasi"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog Edukasi
          </Link>
        </div>
      )}

      {!loading && !notFound && errorMessage && (
        <div
          className="rounded-3xl border border-red-200 bg-red-50/90 p-6 text-center shadow-xs sm:p-10"
          role="alert"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-xl font-bold text-navy">Gagal Memuat Materi Edukasi</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-navy-muted">{errorMessage}</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={fetchDetail}
              className="inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
            >
              <RefreshCw className="h-4 w-4" />
              Coba Lagi
            </button>
            {offlineMatch && (
              <button
                type="button"
                onClick={handleLoadOffline}
                className="inline-flex items-center gap-2 rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-cream"
              >
                <DatabaseBackup className="h-4 w-4 text-gold" />
                Baca Data Cadangan Lokal
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !notFound && !errorMessage && article && (
        <article className="space-y-6 rounded-3xl border border-cream-dark bg-cream-soft p-5 shadow-sm sm:p-10">
          {usingOffline && (
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-xs text-navy sm:flex-row sm:items-center">
              <span>Menampilkan materi dari cadangan lokal karena server API belum aktif.</span>
              <button
                type="button"
                onClick={fetchDetail}
                className="inline-flex items-center gap-1 font-semibold text-sapphire hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Coba Lagi
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
              <BookOpen className="h-3.5 w-3.5" />
              {article.kategori}
            </span>
            {(article.sumber_rujukan || article.rujukan) && (
              <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
                {article.sumber_rujukan || article.rujukan}
              </span>
            )}
          </div>

          <header className="space-y-3">
            <h1 className="text-2xl font-extrabold leading-tight text-navy sm:text-3xl">
              {article.judul || article.nama}
            </h1>
            {article.ringkasan && (
              <p className="text-sm font-medium leading-relaxed text-navy-muted sm:text-base">
                {article.ringkasan}
              </p>
            )}
          </header>

          {/* Dalil Card dengan Arab RTL berharakat, transliterasi, dan terjemahan Kemenag RI */}
          <DalilCard
            arab={article.isi_dalil_arab || article.arab}
            latin={article.dalil_latin}
            terjemahan={article.terjemahan}
            sumber={article.sumber_rujukan || article.rujukan}
            label="Dalil Utama & Terjemahan Kemenag RI"
          />

          {/* Uraian Penjelasan Fiqh */}
          <div className="space-y-4 border-t border-cream-dark pt-6 text-sm leading-relaxed text-navy sm:text-base">
            {article.deskripsi && article.deskripsi !== article.ringkasan && (
              <p className="font-medium text-navy">{article.deskripsi}</p>
            )}
            {article.konten && article.konten !== article.deskripsi && (
              <p className="text-navy-muted">{article.konten}</p>
            )}
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-dark pt-6">
            <Link
              to="/edukasi"
              className="inline-flex items-center gap-2 rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-sapphire/40 hover:text-sapphire"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Katalog Edukasi
            </Link>
            <Link
              to="/kalkulator"
              className="inline-flex items-center gap-2 rounded-xl bg-sapphire px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
            >
              Hitung Zakat Sekarang
            </Link>
          </footer>
        </article>
      )}
    </BaseContainer>
  );
}
