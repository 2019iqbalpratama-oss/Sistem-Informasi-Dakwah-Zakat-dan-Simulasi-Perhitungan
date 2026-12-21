import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, BookOpen, Check, Compass, Copy, RefreshCw } from 'lucide-react';
import AudioDoaPlayer from '../components/AudioDoaPlayer';
import BaseContainer from '../components/BaseContainer';
import { useToast } from '../hooks/useToast';
import { extractErrorMessage, isNetworkOrUnavailableError, panduanService } from '../services/api';

const GUIDE_STEPS = [
  {
    title: 'Niat',
    description: 'Mantapkan niat menunaikan zakat dengan ikhlas karena Allah SWT.',
  },
  {
    title: 'Hitung',
    description: 'Pastikan jenis zakat dan kewajibannya sesuai ketentuan yang berlaku.',
  },
  {
    title: 'Salurkan',
    description: 'Salurkan zakat kepada mustahik melalui amil atau lembaga zakat tepercaya.',
  },
  {
    title: 'Akad & Doa',
    description: 'Sertai penyerahan dengan akad yang baik dan doa keberkahan.',
  },
];

function getItems(response) {
  const payload = response?.data?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function getArabic(item) {
  return item.arab || item.teks_arab || item.bacaan_arab || item.isi_arab || '';
}

function getLatin(item) {
  return item.latin || item.transliterasi || item.teks_latin || '';
}

function getMeaning(item) {
  return item.terjemahan || item.arti || item.makna || '';
}

export default function PanduanDoaPage() {
  const { showToast } = useToast();
  const [tataCara, setTataCara] = useState([]);
  const [niatItems, setNiatItems] = useState([]);
  const [doaItems, setDoaItems] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState('niat');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPanduan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [guideResponse, niatResponse, doaResponse] = await Promise.all([
        panduanService.getAll({ jenis: 'tata_cara' }),
        panduanService.getNiat(),
        panduanService.getDoa(),
      ]);
      setTataCara(getItems(guideResponse));
      setNiatItems(getItems(niatResponse));
      setDoaItems(getItems(doaResponse));
    } catch (requestError) {
      const message = isNetworkOrUnavailableError(requestError)
        ? 'Server panduan belum dapat dijangkau. Periksa koneksi API lalu coba lagi.'
        : extractErrorMessage(requestError, 'Gagal memuat panduan, niat, dan doa.');
      setError(message);
      setTataCara([]);
      setNiatItems([]);
      setDoaItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPanduan();
  }, [loadPanduan]);

  const currentStep = GUIDE_STEPS[activeStep];
  const guideItem = tataCara[activeStep];
  const guideDescription =
    guideItem?.deskripsi ||
    guideItem?.ringkasan ||
    guideItem?.isi ||
    guideItem?.keterangan ||
    currentStep.description;
  const displayedItems = activeTab === 'niat' ? niatItems : doaItems;

  const copyReading = async (item) => {
    const arabic = getArabic(item);
    const latin = getLatin(item);
    const meaning = getMeaning(item);
    const textToCopy = [
      item.judul,
      arabic,
      latin && `Latin: ${latin}`,
      meaning && `Arti: ${meaning}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast({
        type: 'success',
        title: 'Teks berhasil disalin',
        message: `${item.judul || 'Bacaan'} tersalin ke clipboard.`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Tidak dapat menyalin teks',
        message: 'Izinkan akses clipboard pada browser lalu coba kembali.',
      });
    }
  };

  return (
    <BaseContainer className="py-6 sm:py-10 lg:py-12">
      <div className="space-y-8">
        <section className="rounded-3xl border border-navy-light bg-navy p-6 text-cream shadow-lg sm:p-9">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
            <Compass className="h-3.5 w-3.5" />
            Panduan Ibadah Zakat
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Tata Cara, Niat &amp; Doa Zakat
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream/85">
            Pelajari empat tahapan menunaikan zakat serta bacaan niat dan doa dengan teks Arab,
            transliterasi, arti, dan audio.
          </p>
        </section>

        {error && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
            <p className="flex items-start gap-2 text-sm text-navy">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              {error}
            </p>
            <button
              type="button"
              onClick={loadPanduan}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sapphire px-4 py-2 text-sm font-semibold text-white hover:bg-sapphire-dark"
            >
              <RefreshCw className="h-4 w-4" />
              Coba Lagi
            </button>
          </div>
        )}

        <section className="rounded-3xl border border-cream-dark bg-cream-soft p-5 sm:p-7" aria-labelledby="tata-cara-heading">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-sapphire" aria-hidden="true" />
            <h2 id="tata-cara-heading" className="text-xl font-bold text-navy sm:text-2xl">
              Empat Langkah Menunaikan Zakat
            </h2>
          </div>
          <ol className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Tahapan tata cara zakat">
            {GUIDE_STEPS.map((step, index) => (
              <li key={step.title}>
                <button
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-current={activeStep === index ? 'step' : undefined}
                  className={`flex h-full w-full items-center gap-2 rounded-xl border p-3 text-left transition sm:p-4 ${
                    activeStep === index
                      ? 'border-sapphire bg-sapphire text-white shadow-sm'
                      : 'border-cream-dark bg-white text-navy hover:border-sapphire/50'
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    activeStep === index ? 'bg-white/20 text-white' : 'bg-sapphire-soft text-sapphire'
                  }`}>
                    {activeStep > index ? <Check className="h-4 w-4" /> : index + 1}
                  </span>
                  <span className="text-sm font-semibold">{step.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-5 rounded-2xl border border-cream-dark bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-sapphire">
              Langkah {activeStep + 1}
            </p>
            <h3 className="mt-1 text-lg font-bold text-navy">{currentStep.title}</h3>
            {loading ? (
              <p className="mt-2 text-sm text-navy-muted" aria-live="polite">Memuat panduan...</p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-navy-muted">{guideDescription}</p>
            )}
            <div className="mt-5 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
                disabled={activeStep === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-dark px-4 py-2 text-sm font-semibold text-navy hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setActiveStep((step) => Math.min(GUIDE_STEPS.length - 1, step + 1))}
                disabled={activeStep === GUIDE_STEPS.length - 1}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sapphire px-4 py-2 text-sm font-semibold text-white hover:bg-sapphire-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                Berikutnya
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-5" aria-labelledby="bacaan-heading">
          <div>
            <h2 id="bacaan-heading" className="text-xl font-bold text-navy sm:text-2xl">
              Kumpulan Bacaan
            </h2>
            <p className="mt-1 text-sm text-navy-muted">
              Pilih kategori untuk melihat niat zakat atau doa yang menyertainya.
            </p>
          </div>
          <div className="flex w-fit gap-2 rounded-xl bg-cream-dark/70 p-1" role="tablist" aria-label="Pilih jenis bacaan">
            {[
              { id: 'niat', label: 'Niat' },
              { id: 'doa', label: 'Doa' },
            ].map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="bacaan-panel"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                  activeTab === tab.id ? 'bg-white text-sapphire shadow-sm' : 'text-navy-muted hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div id="bacaan-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
            {loading ? (
              <p className="rounded-2xl border border-cream-dark bg-white p-6 text-sm text-navy-muted" aria-live="polite">
                Memuat bacaan...
              </p>
            ) : displayedItems.length === 0 ? (
              <p className="rounded-2xl border border-cream-dark bg-white p-6 text-sm text-navy-muted">
                {error ? 'Bacaan belum dapat dimuat. Silakan coba lagi.' : `Belum ada data ${activeTab} yang tersedia.`}
              </p>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {displayedItems.map((item, index) => {
                  const arabic = getArabic(item);
                  const latin = getLatin(item);
                  const meaning = getMeaning(item);
                  const adab = item.catatan_adab || item.adab || item.catatan || 'Baca dengan tenang, menjaga adab, dan memahami makna bacaan.';

                  return (
                    <article
                      key={item.id ?? `${activeTab}-${index}`}
                      className="rounded-3xl border border-cream-dark bg-cream-soft p-5 shadow-xs sm:p-6"
                    >
                      <h3 className="text-lg font-bold text-navy">{item.judul || `Bacaan ${activeTab} ${index + 1}`}</h3>
                      {arabic && (
                        <p
                          className="font-arabic mt-4 rounded-2xl border border-cream-dark bg-white px-5 py-4 text-right text-2xl text-navy sm:text-3xl"
                          dir="rtl"
                          lang="ar"
                        >
                          {arabic}
                        </p>
                      )}
                      {latin && <p className="mt-4 text-sm font-medium italic leading-relaxed text-sapphire-dark">{latin}</p>}
                      {meaning && <p className="mt-3 text-sm leading-relaxed text-navy-muted"><span className="font-semibold text-navy">Arti: </span>{meaning}</p>}
                      <p className="mt-3 rounded-xl bg-gold-soft px-4 py-3 text-xs leading-relaxed text-navy-muted">
                        <span className="font-semibold text-navy">Catatan adab: </span>{adab}
                      </p>
                      <AudioDoaPlayer audioUrl={item.audio_url || item.audioUrl} text={arabic} />
                      <button
                        type="button"
                        onClick={() => copyReading(item)}
                        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-sapphire/25 bg-white px-4 py-2 text-sm font-semibold text-sapphire transition hover:bg-sapphire-soft"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Salin Doa
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </BaseContainer>
  );
}
