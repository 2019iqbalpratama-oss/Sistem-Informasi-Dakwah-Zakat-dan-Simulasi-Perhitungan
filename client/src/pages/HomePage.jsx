import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  HelpCircle,
  Info,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import DalilCard from '../components/DalilCard';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage, kalkulatorApi } from '../services/api';
import {
  DEFAULT_HARGA_BERAS,
  DEFAULT_HARGA_EMAS,
  FITRAH_BERAS_KG,
  FITRAH_BERAS_LITER,
  NISAB_EMAS_GRAM,
} from '../utils/zakatFormula';
import { formatRupiah } from '../utils/formatters';

const SERVICE_PILLARS = [
  {
    number: '01',
    title: 'Edukasi & Dalil Syariah',
    description:
      'Ensiklopedia fiqh zakat dan pemahaman 8 golongan mustahik (QS. At-Taubah: 60) lengkap dengan teks Arab berharakat, transliterasi, dan terjemahan Kemenag RI.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Panduan Niat, Doa & Adab',
    description:
      'Tuntunan langkah penyaluran zakat, bacaan niat zakat fitrah maupun maal, serta doa untuk muzaki dan mustahik yang nyaman dibaca di berbagai perangkat.',
    icon: Compass,
  },
  {
    number: '03',
    title: 'Kalkulator Zakat Akurat',
    description:
      'Simulasi perhitungan zakat penghasilan, maal, emas, dan fitrah yang mengacu ketat pada standar nisab BAZNAS RI dan Fatwa MUI No. 3 Tahun 2003.',
    icon: Scale,
  },
];

const QUICK_ACCESS_CARDS = [
  {
    title: 'Edukasi Fiqh & 8 Mustahik',
    description: 'Pelajari 5 artikel ensiklopedia zakat dan 8 golongan asnaf penerima zakat.',
    to: '/edukasi',
    icon: BookOpen,
    badge: 'Katalog Fiqh',
  },
  {
    title: 'Panduan Niat & Doa Zakat',
    description: 'Bacaan niat dan doa lengkap dengan teks Arab berharakat jelas, Latin, dan terjemahan.',
    to: '/panduan-doa',
    icon: Compass,
    badge: 'Tipografi Arab',
  },
  {
    title: 'Kalkulator Zakat Interaktif',
    description: 'Hitung kewajiban zakat penghasilan, maal, emas, dan fitrah secara transparan.',
    to: '/kalkulator',
    icon: Calculator,
    badge: 'Standar BAZNAS',
  },
  {
    title: 'Tanya Jawab & Rujukan Syariah',
    description: 'Temukan jawaban atas persoalan zakat kontemporer beserta rujukan resmi.',
    to: '/faq',
    icon: HelpCircle,
    badge: 'FAQ Syariah',
  },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [reference, setReference] = useState({
    hargaEmas: DEFAULT_HARGA_EMAS,
    hargaBeras: DEFAULT_HARGA_BERAS,
  });
  const [referenceError, setReferenceError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadReference() {
      try {
        const response = await kalkulatorApi.getNisab();
        const payload = response?.data?.data || {};
        const hargaEmas = Number(payload.emas?.hargaPerGram ?? payload.harga_emas_per_gram);
        const hargaBeras = Number(payload.fitrah?.hargaBerasPerKg ?? payload.harga_beras_per_kg);
        if (isMounted) {
          setReference((current) => ({
            hargaEmas: Number.isFinite(hargaEmas) && hargaEmas > 0 ? hargaEmas : current.hargaEmas,
            hargaBeras: Number.isFinite(hargaBeras) && hargaBeras > 0 ? hargaBeras : current.hargaBeras,
          }));
          setReferenceError('');
        }
      } catch (error) {
        if (isMounted) {
          setReferenceError(extractErrorMessage(error, 'Acuan live belum dapat dimuat.'));
        }
      }
    }

    loadReference();
    return () => {
      isMounted = false;
    };
  }, []);

  const nisabTahunan = NISAB_EMAS_GRAM * reference.hargaEmas;
  const nisabBulanan = Math.round(nisabTahunan / 12);
  const nominalPerJiwa = Math.round(reference.hargaBeras * FITRAH_BERAS_KG);

  return (
    <BaseContainer className="py-6 sm:py-10 lg:py-12">
      <div className="space-y-10 sm:space-y-12">
        {/* Hero Dakwah Islami Modern */}
        <section className="relative overflow-hidden rounded-3xl border border-navy-light bg-navy p-5 text-cream shadow-xl sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-light px-3.5 py-1 text-xs font-semibold text-gold-light">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Standar BAZNAS RI &amp; Fatwa MUI No. 3/2003
              </span>

              <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                Tunaikan Zakat Lebih Tenang dengan Ilmu &amp; Perhitungan Tepat
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
                Sakinah Zakat memadukan dakwah fiqh digital, panduan niat dan doa berbahasa Arab
                dengan terjemahan resmi Kemenag RI, serta simulasi kalkulator zakat yang akurat
                dan transparan.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  to="/edukasi"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sapphire px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sapphire-dark"
                >
                  <BookOpen className="h-4 w-4" />
                  Pelajari Edukasi Zakat
                </Link>
                <Link
                  to="/kalkulator"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/15 px-5 py-3 text-sm font-semibold text-gold-light transition hover:bg-gold hover:text-white"
                >
                  <Calculator className="h-4 w-4" />
                  Buka Kalkulator Zakat
                </Link>
                <Link
                  to={isAuthenticated ? '/profil' : '/masuk'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-cream/25 bg-navy-light/70 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-light"
                >
                  <UserCheck className="h-4 w-4 text-gold-light" />
                  {isAuthenticated && user ? `Profil (${user.nama})` : 'Masuk Akun'}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <DalilCard
                variant="navy"
                label="Firman Allah SWT"
                sumber="QS. At-Taubah: 103"
                arab="خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِمْ بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَهُمْ"
                latin="Khudz min amwalihim shadaqatan tuthahhiruhum wa tuzakkihim biha wa shalli 'alaihim, inna shalataka sakanul lahum."
                terjemahan="Ambillah zakat dari harta mereka, guna membersihkan dan menyucikan mereka, dan berdoalah untuk mereka. Sesungguhnya doamu itu (menumbuhkan) ketenteraman jiwa bagi mereka."
              />
            </div>
          </div>
        </section>

        {/* Ringkasan 3 Pilar Layanan */}
        <section aria-labelledby="pilar-layanan-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
                <Sparkles className="h-3.5 w-3.5" />
                3 Pilar Platform
              </span>
              <h2 id="pilar-layanan-heading" className="mt-2.5 text-xl font-bold text-navy sm:text-2xl">
                Pendamping Ibadah Zakat yang Terstruktur
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-navy-muted sm:text-sm">
              Dirancang agar mudah dipahami mulai dari dasar hukum syariah hingga kesiapan menunaikan zakat.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SERVICE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.number}
                  className="rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold-light">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-sapphire">
                      PILAR {pillar.number}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-muted">{pillar.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Info Acuan Nisab BAZNAS RI */}
        <section className="rounded-3xl border border-cream-dark bg-cream-soft p-5 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-cream-dark pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
                <Scale className="h-3.5 w-3.5" />
                Acuan Nisab BAZNAS RI &amp; Fatwa MUI No. 3/2003
              </span>
              <h2 className="mt-2 text-xl font-bold text-navy">
                Ringkasan Parameter Nisab Terkunci
              </h2>
            </div>
            <Link
              to="/kalkulator"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sapphire hover:underline"
            >
              <span>Simulasikan di Kalkulator</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold text-navy-muted">Nisab Tahunan (85 gr Emas)</p>
              <p className="mt-1.5 text-xl font-extrabold text-navy">
                {formatRupiah(nisabTahunan)}
              </p>
              <p className="mt-1 text-xs text-navy-muted">
                Acuan emas {formatRupiah(reference.hargaEmas)}/gram
              </p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold text-navy-muted">Nisab Bulanan (Penghasilan)</p>
              <p className="mt-1.5 text-xl font-extrabold text-navy">
                {formatRupiah(nisabBulanan)}
              </p>
              <p className="mt-1 text-xs text-navy-muted">Setara 1/12 nisab tahunan</p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold text-navy-muted">Kadar Zakat Maal &amp; Profesi</p>
              <p className="mt-1.5 text-xl font-extrabold text-sapphire">2,5%</p>
              <p className="mt-1 text-xs text-navy-muted">Pembulatan integer Rupiah terdekat</p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold text-navy-muted">Zakat Fitrah per Jiwa</p>
              <p className="mt-1.5 text-xl font-extrabold text-navy">
                {formatRupiah(nominalPerJiwa)}
              </p>
              <p className="mt-1 text-xs text-navy-muted">
                Setara {FITRAH_BERAS_KG} kg / {FITRAH_BERAS_LITER} liter beras
              </p>
            </div>
          </div>
          {referenceError && (
            <p className="mt-4 text-xs text-navy-muted" role="status">
              Harga live belum tersedia; ringkasan memakai acuan standar. {referenceError}
            </p>
          )}
        </section>

        {/* Kartu Quick-Access Layanan */}
        <section aria-labelledby="quick-access-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 id="quick-access-heading" className="text-xl font-bold text-navy sm:text-2xl">
                Akses Cepat Modul Sakinah Zakat
              </h2>
              <p className="text-sm text-navy-muted">
                Pilih layanan dakwah, niat doa, kalkulator, atau tanya jawab sesuai kebutuhan Anda.
              </p>
            </div>
            <Link
              to="/tentang"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sapphire hover:underline"
            >
              <Info className="h-4 w-4" />
              Tentang &amp; Status API
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACCESS_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group flex flex-col justify-between rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-sapphire/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire transition group-hover:bg-sapphire group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-navy-muted">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-navy">{card.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-navy-muted">{card.description}</p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-sapphire">
                    <span>Buka Modul</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </BaseContainer>
  );
}
