import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  HelpCircle,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import useDebounce from '../hooks/useDebounce';
import {
  extractErrorMessage,
  faqService,
  isNetworkOrUnavailableError,
} from '../services/api';

const SUGGESTED_SEARCHES = ['kripto', 'saham', 'KPR', 'emas', 'THR', 'online'];

function getItems(response) {
  const items = response?.data?.data?.items;
  return Array.isArray(items) ? items : [];
}

function getRequestError(error, fallback) {
  return isNetworkOrUnavailableError(error)
    ? 'Server API belum aktif atau tidak dapat dijangkau. Pastikan backend Sakinah Zakat berjalan.'
    : extractErrorMessage(error, fallback);
}

function FaqSkeleton() {
  return (
    <div className="space-y-3" aria-label="Memuat FAQ" aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-cream-dark bg-white p-5"
        >
          <div className="h-4 w-24 rounded-full bg-cream-dark" />
          <div className="mt-4 h-5 w-4/5 rounded bg-cream-dark" />
        </div>
      ))}
    </div>
  );
}

export default function FaqPage() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 280);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [openFaqIds, setOpenFaqIds] = useState([]);

  const [faqs, setFaqs] = useState([]);
  const [faqLoading, setFaqLoading] = useState(true);
  const [faqError, setFaqError] = useState('');
  const [faqReloadCount, setFaqReloadCount] = useState(0);

  const [categories, setCategories] = useState([]);
  const [references, setReferences] = useState([]);
  const [metadataError, setMetadataError] = useState('');
  const [metadataLoading, setMetadataLoading] = useState(true);

  const fetchMetadata = useCallback(async () => {
    setMetadataLoading(true);
    setMetadataError('');
    const [categoriesResult, referencesResult] = await Promise.allSettled([
      faqService.getKategori(),
      faqService.getRujukan(),
    ]);

    const failures = [];
    if (categoriesResult.status === 'fulfilled') {
      setCategories(getItems(categoriesResult.value));
    } else {
      setCategories([]);
      failures.push(getRequestError(categoriesResult.reason, 'Gagal memuat kategori FAQ.'));
    }

    if (referencesResult.status === 'fulfilled') {
      setReferences(getItems(referencesResult.value));
    } else {
      setReferences([]);
      failures.push(getRequestError(referencesResult.reason, 'Gagal memuat rujukan fiqh.'));
    }

    setMetadataError(failures.join(' '));
    setMetadataLoading(false);
  }, []);

  useEffect(() => {
    fetchMetadata();
  }, [fetchMetadata]);

  useEffect(() => {
    let isCurrentRequest = true;
    const queryText = debouncedSearch.trim();

    async function fetchFaqs() {
      setFaqLoading(true);
      setFaqError('');

      try {
        const response =
          queryText.length >= 2
            ? await faqService.search(queryText, selectedCategory)
            : await faqService.getAll(
                selectedCategory ? { kategori: selectedCategory } : {}
              );

        if (isCurrentRequest) {
          setFaqs(getItems(response));
          setOpenFaqIds([]);
        }
      } catch (error) {
        if (isCurrentRequest) {
          setFaqs([]);
          setFaqError(getRequestError(error, 'Gagal memuat daftar FAQ.'));
        }
      } finally {
        if (isCurrentRequest) setFaqLoading(false);
      }
    }

    fetchFaqs();
    return () => {
      isCurrentRequest = false;
    };
  }, [debouncedSearch, faqReloadCount, selectedCategory]);

  const totalCategoryQuestions = useMemo(
    () => categories.reduce((total, category) => total + (Number(category.jumlah) || 0), 0),
    [categories]
  );

  const toggleFaq = (faqId) => {
    setOpenFaqIds((currentIds) => {
      const isOpen = currentIds.includes(faqId);
      if (isOpen) return currentIds.filter((id) => id !== faqId);
      return allowMultiple ? [...currentIds, faqId] : [faqId];
    });
  };

  const handleMultipleToggle = (event) => {
    const isEnabled = event.target.checked;
    setAllowMultiple(isEnabled);
    if (!isEnabled) setOpenFaqIds((currentIds) => currentIds.slice(0, 1));
  };

  const handleSuggestedSearch = (query) => {
    setSearchInput(query);
    setSelectedCategory('');
  };

  const clearFilters = () => {
    setSearchInput('');
    setSelectedCategory('');
    setOpenFaqIds([]);
  };

  return (
    <BaseContainer size="wide" className="py-6 sm:py-10 lg:py-12">
      <div className="space-y-10 sm:space-y-12">
        <section className="rounded-3xl border border-navy-light bg-navy p-6 text-cream shadow-lg sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-light px-3.5 py-1 text-xs font-semibold text-gold-light">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Panduan &amp; Jawaban Syariah
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            Tanya Jawab Seputar Zakat
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Temukan jawaban ringkas seputar zakat dan telusuri rujukan fiqh serta regulasi yang
            menjadi landasannya.
          </p>

          <div className="mt-6 max-w-3xl">
            <label htmlFor="faq-search" className="sr-only">
              Cari pertanyaan zakat
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white p-2 shadow-lg focus-within:ring-4 focus-within:ring-sapphire/30">
              <Search className="ml-2 h-5 w-5 shrink-0 text-navy-muted" aria-hidden="true" />
              <input
                id="faq-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Cari topik, misalnya kripto, saham, atau zakat..."
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-navy outline-none placeholder:text-navy-muted/70 sm:text-base"
                autoComplete="off"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-navy-muted transition hover:bg-cream hover:text-navy"
                  aria-label="Hapus pencarian"
                  title="Hapus pencarian"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-cream/70">
              Pencarian berjalan otomatis setelah Anda berhenti mengetik.
            </p>
          </div>
        </section>

        <section aria-labelledby="faq-list-heading" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="faq-list-heading" className="text-xl font-bold text-navy sm:text-2xl">
                Pertanyaan yang Sering Diajukan
              </h2>
              <p className="mt-1 text-sm text-navy-muted">
                Pilih kategori atau buka pertanyaan untuk membaca jawaban dan rujukannya.
              </p>
            </div>
            <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-cream-dark bg-white px-3.5 py-2.5 text-xs font-medium text-navy sm:text-sm">
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={handleMultipleToggle}
                className="h-4 w-4 rounded border-cream-dark accent-sapphire"
              />
              Buka beberapa item sekaligus
            </label>
          </div>

          <div
            className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
            role="group"
            aria-label="Filter kategori FAQ"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              aria-pressed={!selectedCategory}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                !selectedCategory
                  ? 'bg-navy text-white shadow-xs'
                  : 'border border-cream-dark bg-white text-navy-muted hover:border-sapphire/40 hover:text-navy'
              }`}
            >
              Semua Kategori
              <span className="ml-1.5 opacity-75">
                ({metadataLoading ? '…' : totalCategoryQuestions})
              </span>
            </button>
            {categories.map((category) => {
              const categoryValue = category.slug || category.nama;
              const isActive = selectedCategory === categoryValue;
              return (
                <button
                  key={category.slug || category.nama}
                  type="button"
                  onClick={() => setSelectedCategory(categoryValue)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? 'bg-navy text-white shadow-xs'
                      : 'border border-cream-dark bg-white text-navy-muted hover:border-sapphire/40 hover:text-navy'
                  }`}
                >
                  {category.nama}
                  <span className="ml-1.5 opacity-75">({category.jumlah})</span>
                </button>
              );
            })}
          </div>

          {metadataError && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-navy sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{metadataError}</span>
              </p>
              <button
                type="button"
                onClick={fetchMetadata}
                className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-sapphire hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Coba Lagi
              </button>
            </div>
          )}

          {faqLoading && <FaqSkeleton />}

          {!faqLoading && faqError && (
            <div className="rounded-3xl border border-red-200 bg-red-50/90 p-6 text-center sm:p-8" role="alert">
              <AlertCircle className="mx-auto h-10 w-10 text-red-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-navy">Gagal Memuat FAQ</h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-navy-muted">{faqError}</p>
              <button
                type="button"
                onClick={() => setFaqReloadCount((count) => count + 1)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Coba Lagi
              </button>
            </div>
          )}

          {!faqLoading && !faqError && faqs.length === 0 && (
            <div className="rounded-3xl border border-cream-dark bg-cream-soft p-6 text-center sm:p-9">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sapphire-soft text-sapphire">
                <Search className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy">Belum ada jawaban yang cocok</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-navy-muted">
                Coba kata kunci lain atau pilih salah satu topik yang sering dicari berikut ini.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTED_SEARCHES.map((query) => (
                  <button
                    key={query}
                    type="button"
                    onClick={() => handleSuggestedSearch(query)}
                    className="rounded-full border border-sapphire/20 bg-white px-3.5 py-2 text-sm font-semibold text-sapphire transition hover:border-sapphire hover:bg-sapphire-soft"
                  >
                    #{query}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Tampilkan Semua FAQ
              </button>
            </div>
          )}

          {!faqLoading && !faqError && faqs.length > 0 && (
            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const faqId = String(faq.id ?? faq.slug ?? index);
                const isOpen = openFaqIds.includes(faqId);
                const panelId = `faq-answer-${faqId}`;
                const reference = faq.rujukan_dalil || faq.rujukan;
                return (
                  <article
                    key={faqId}
                    className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                      isOpen ? 'border-sapphire/30 shadow-sm' : 'border-cream-dark'
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        id={`faq-question-${faqId}`}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(faqId)}
                        className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
                      >
                        <span className="min-w-0">
                          <span className="inline-flex rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-semibold text-gold">
                            {faq.kategori}
                          </span>
                          <span className="mt-2 block text-sm font-bold leading-relaxed text-navy sm:text-base">
                            {faq.pertanyaan}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-sapphire transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={`faq-question-${faqId}`}
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="space-y-3 border-t border-cream-dark px-4 py-4 sm:px-5 sm:py-5">
                          <p className="whitespace-pre-line text-sm leading-relaxed text-navy-muted">
                            {faq.jawaban}
                          </p>
                          {reference && (
                            <p className="inline-flex max-w-full items-start gap-2 rounded-xl bg-sapphire-soft px-3 py-2 text-xs leading-relaxed text-sapphire">
                              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                <span className="font-bold">Rujukan dalil:</span> {reference}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="rujukan" aria-labelledby="rujukan-heading" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sapphire">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Landasan Hukum
              </span>
              <h2 id="rujukan-heading" className="mt-2 text-xl font-bold text-navy sm:text-2xl">
                Rujukan Fiqh &amp; Regulasi
              </h2>
              <p className="mt-1 text-sm text-navy-muted">
                Kitab fiqh muktamad, fatwa, dan peraturan zakat yang menjadi sumber pembahasan.
              </p>
            </div>
            {!metadataLoading && !metadataError && (
              <span className="text-xs font-semibold text-navy-muted">
                {references.length} rujukan
              </span>
            )}
          </div>

          {metadataLoading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="h-36 animate-pulse rounded-2xl bg-cream-dark/70" />
              ))}
            </div>
          )}

          {!metadataLoading && references.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {references.map((reference, index) => (
                <article
                  key={reference.id ?? reference.kode ?? index}
                  className="rounded-2xl border border-cream-dark bg-white p-5 transition hover:border-sapphire/30 hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire">
                    {reference.kategori?.toLowerCase().includes('regulasi') ||
                    reference.kategori?.toLowerCase().includes('undang') ? (
                      <Check className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-4 text-sm font-bold leading-relaxed text-navy">
                    {reference.judul}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-sapphire">
                    {reference.sumber}
                    {reference.tahun ? ` · ${reference.tahun}` : ''}
                  </p>
                  {reference.deskripsi && (
                    <p className="mt-2 text-xs leading-relaxed text-navy-muted">
                      {reference.deskripsi}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {!metadataLoading && !metadataError && references.length === 0 && (
            <p className="rounded-2xl border border-cream-dark bg-white p-5 text-sm text-navy-muted">
              Rujukan fiqh belum tersedia.
            </p>
          )}
        </section>
      </div>
    </BaseContainer>
  );
}
