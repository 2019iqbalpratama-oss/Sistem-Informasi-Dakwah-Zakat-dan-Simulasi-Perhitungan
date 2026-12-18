import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import mockData from '../data/mockData.json';

export default function EdukasiPage() {
  const { items, mustahik } = mockData.edukasi;

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-8">
        <div className="rounded-3xl border border-cream-dark bg-cream-soft p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
            <BookOpen className="h-3.5 w-3.5" />
            Pratinjau Modul Edukasi
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
            Edukasi Zakat &amp; 8 Golongan Mustahik
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-navy-muted">
            Ringkasan materi edukasi zakat dari data cadangan lokal (`mockData.json`) sembari
            menyiapkan integrasi penuh pada fase berikutnya.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {items.map((artikel) => (
            <article
              key={artikel.id}
              className="flex flex-col justify-between rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-xs"
            >
              <div>
                <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-semibold text-gold">
                  {artikel.kategori}
                </span>
                <h2 className="mt-3 text-lg font-bold text-navy">{artikel.judul}</h2>
                <p className="mt-2 text-xs leading-relaxed text-navy-muted">{artikel.ringkasan}</p>
              </div>
              <Link
                to={`/edukasi/${artikel.slug}`}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sapphire hover:underline"
              >
                Baca Detail
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-sapphire" />
            <h2 className="text-xl font-bold text-navy">
              8 Golongan Penerima Zakat ({mustahik.dalil})
            </h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mustahik.items.map((item) => (
              <div key={item.urutan} className="rounded-2xl border border-cream-dark bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sapphire">#{item.urutan}</span>
                  <span className="font-arabic text-lg text-navy" lang="ar">
                    {item.arab}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-navy">{item.nama}</h3>
                <p className="mt-1 text-xs leading-relaxed text-navy-muted">{item.deskripsi}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </BaseContainer>
  );
}
