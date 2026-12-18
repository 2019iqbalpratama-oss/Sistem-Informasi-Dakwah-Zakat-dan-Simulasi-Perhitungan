import { HelpCircle } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import mockData from '../data/mockData.json';

export default function FaqPage() {
  const { items, rujukan } = mockData.faq;

  return (
    <BaseContainer size="narrow" className="py-8 sm:py-12">
      <div className="space-y-6">
        <div className="rounded-3xl border border-cream-dark bg-cream-soft p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
            <HelpCircle className="h-3.5 w-3.5" />
            Pratinjau FAQ Syariah
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
            Tanya Jawab Seputar Zakat
          </h1>
          <p className="mt-2 text-sm text-navy-muted">
            Pratinjau daftar FAQ dan rujukan hukum zakat dari cadangan lokal.
          </p>
        </div>

        <div className="space-y-4">
          {items.map((faq) => (
            <article key={faq.id} className="rounded-2xl border border-cream-dark bg-cream-soft p-6">
              <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-semibold text-gold">
                {faq.kategori}
              </span>
              <h2 className="mt-3 text-base font-bold text-navy">{faq.pertanyaan}</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-muted">{faq.jawaban}</p>
              <p className="mt-3 text-xs font-medium text-sapphire">Rujukan: {faq.rujukan}</p>
            </article>
          ))}
        </div>

        <div className="rounded-2xl border border-cream-dark bg-white p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-navy-muted">
            Rujukan Resmi
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {rujukan.map((ref) => (
              <li key={ref.id} className="text-navy">
                <span className="font-semibold">{ref.judul}</span> — {ref.sumber}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BaseContainer>
  );
}
