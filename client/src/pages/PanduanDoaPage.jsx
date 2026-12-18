import { Compass } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import mockData from '../data/mockData.json';

export default function PanduanDoaPage() {
  const { niat, doa } = mockData.panduan;

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-8">
        <div className="rounded-3xl border border-cream-dark bg-cream-soft p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
            <Compass className="h-3.5 w-3.5" />
            Pratinjau Panduan &amp; Doa
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
            Bacaan Niat &amp; Doa Menunaikan Zakat
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-navy-muted">
            Ditampilkan dengan font Arab Amiri/Scheherazade dan jarak baris longgar agar harakat
            tetap terbaca sempurna.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {[...niat, ...doa].map((item) => (
            <section
              key={`${item.judul}-${item.id}`}
              className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-xs sm:p-7"
            >
              <h2 className="text-lg font-bold text-navy">{item.judul}</h2>
              <p className="font-arabic mt-4 rounded-2xl border border-cream-dark bg-white px-5 py-4 text-right text-2xl text-navy" lang="ar">
                {item.arab}
              </p>
              <p className="mt-4 text-sm font-medium italic text-sapphire-dark">{item.latin}</p>
              <p className="mt-2 text-sm leading-relaxed text-navy-muted">{item.terjemahan}</p>
            </section>
          ))}
        </div>
      </div>
    </BaseContainer>
  );
}
