import { BookMarked } from 'lucide-react';

export default function DalilCard({
  arab,
  latin,
  terjemahan,
  sumber,
  label = 'Dalil Syariah & Terjemahan Kemenag RI',
  variant = 'default',
  className = '',
}) {
  const isNavy = variant === 'navy';

  if (!arab && !latin && !terjemahan) {
    return null;
  }

  return (
    <aside
      className={`rounded-2xl border p-5 sm:p-6 ${
        isNavy
          ? 'border-gold/30 bg-navy-light/70 text-cream'
          : 'border-cream-dark bg-white text-navy shadow-xs'
      } ${className}`.trim()}
      aria-label={sumber || label}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
            isNavy ? 'bg-navy text-gold-light' : 'bg-sapphire-soft text-sapphire'
          }`}
        >
          <BookMarked className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>

        {sumber && (
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              isNavy ? 'bg-gold/15 text-gold-light' : 'bg-gold-soft text-gold'
            }`}
          >
            {sumber}
          </span>
        )}
      </div>

      {arab && (
        <p
          dir="rtl"
          lang="ar"
          className={`font-arabic mt-4 text-right text-xl sm:text-2xl ${
            isNavy ? 'text-gold-light' : 'text-navy'
          }`}
        >
          {arab}
        </p>
      )}

      {latin && (
        <p
          className={`mt-3 border-l-2 pl-3 text-sm italic leading-relaxed ${
            isNavy
              ? 'border-gold/50 text-cream/85'
              : 'border-sapphire/40 text-sapphire-dark'
          }`}
        >
          {latin}
        </p>
      )}

      {terjemahan && (
        <div
          className={`mt-3 rounded-xl px-4 py-3 text-sm leading-relaxed ${
            isNavy ? 'bg-navy/60 text-cream/90' : 'bg-cream-soft text-navy-muted'
          }`}
        >
          <span className={`font-semibold ${isNavy ? 'text-white' : 'text-navy'}`}>
            Artinya:{' '}
          </span>
          <span>&ldquo;{terjemahan}&rdquo;</span>
        </div>
      )}
    </aside>
  );
}
