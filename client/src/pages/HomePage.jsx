import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  HelpCircle,
  Info,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import { useAuth } from '../hooks/useAuth';
import mockData from '../data/mockData.json';
import { formatRupiah } from '../utils/formatters';

const FEATURE_CARDS = [
  {
    title: 'Edukasi Zakat & 8 Mustahik',
    description: 'Pelajari hukum, hikmah, dan golongan penerima zakat berdasarkan Al-Qur\'an dan Hadits.',
    to: '/edukasi',
    icon: BookOpen,
    badge: 'Materi Dakwah',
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
    description: 'Hitung zakat penghasilan, maal, emas, dan fitrah sesuai standar BAZNAS RI & MUI.',
    to: '/kalkulator',
    icon: Calculator,
    badge: 'Standar Terkunci',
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
  const { emas, fitrah } = mockData.nisab;

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-10">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border border-navy-light bg-navy p-7 text-cream shadow-xl sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-light px-3.5 py-1 text-xs font-semibold text-gold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Standar BAZNAS RI &amp; Fatwa MUI No. 3/2003
              </span>
              <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                Tunaikan Zakat Lebih Tenang dengan Ilmu &amp; Perhitungan Tepat
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
                Sakinah Zakat memadukan dakwah digital, panduan niat dan doa berbahasa Arab yang mudah
                dibaca, serta simulasi kalkulator zakat yang akurat dan transparan.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/kalkulator"
                  className="inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sapphire-dark"
                >
                  <Calculator className="h-4 w-4" />
                  Buka Kalkulator Zakat
                </Link>
                <Link
                  to={isAuthenticated ? '/profil' : '/masuk'}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream/25 bg-navy-light/70 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-light"
                >
                  <UserCheck className="h-4 w-4 text-gold" />
                  {isAuthenticated && user ? `Profil (${user.nama})` : 'Masuk / Daftar Akun'}
                </Link>
              </div>
            </div>

            {/* Kartu Ayat & Ringkasan Nisab */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-navy-light bg-navy-light/70 p-6 backdrop-blur-xs">
                <p className="font-arabic text-right text-xl text-gold sm:text-2xl" lang="ar">
                  وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ
                </p>
                <p className="mt-2 text-xs leading-relaxed text-cream/80">
                  &ldquo;Dan dirikanlah shalat, tunaikanlah zakat...&rdquo; (QS. Al-Baqarah: 43)
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-cream/15 pt-4 text-xs">
                  <div className="rounded-xl bg-navy/60 p-3">
                    <p className="text-cream/70">Nisab Tahunan</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {formatRupiah(emas.nisabTahunan)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-navy/60 p-3">
                    <p className="text-cream/70">Nisab Bulanan</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {formatRupiah(emas.nisabBulanan)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-navy/60 p-3">
                    <p className="text-cream/70">Kadar Maal</p>
                    <p className="mt-1 text-sm font-bold text-gold">2,5% (85 gr emas)</p>
                  </div>
                  <div className="rounded-xl bg-navy/60 p-3">
                    <p className="text-cream/70">Fitrah / Jiwa</p>
                    <p className="mt-1 text-sm font-bold text-gold">
                      {formatRupiah(fitrah.nominalPerJiwa)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Grid 4 Layanan Utama */}
        <section>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-navy sm:text-2xl">Layanan Utama Sakinah Zakat</h2>
              <p className="text-sm text-navy-muted">
                Akses seluruh modul dakwah, niat doa, kalkulator, dan status sistem dari satu tempat.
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

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group flex flex-col justify-between rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-sapphire/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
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
                    <span>Buka Halaman</span>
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
