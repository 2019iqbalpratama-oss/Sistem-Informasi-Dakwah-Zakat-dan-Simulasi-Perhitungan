import { Link, useParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import mockData from '../data/mockData.json';

export default function EdukasiDetailPage() {
  const { slug } = useParams();
  const article =
    mockData.edukasi.items.find((item) => item.slug === slug) || mockData.edukasi.items[0];

  return (
    <BaseContainer size="narrow" className="py-8 sm:py-12">
      <article className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire-soft px-3 py-1 text-xs font-semibold text-sapphire">
            <BookOpen className="h-3.5 w-3.5" />
            {article.kategori}
          </span>
          <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
            Rujukan: {article.rujukan}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-navy sm:text-3xl">{article.judul}</h1>
        <p className="mt-3 text-sm font-medium text-navy-muted">{article.ringkasan}</p>

        <div className="mt-6 border-t border-cream-dark pt-6 text-sm leading-relaxed text-navy sm:text-base">
          <p>{article.konten}</p>
        </div>

        <div className="mt-8 border-t border-cream-dark pt-5">
          <Link to="/edukasi" className="text-sm font-semibold text-sapphire hover:underline">
            &larr; Lihat seluruh materi edukasi
          </Link>
        </div>
      </article>
    </BaseContainer>
  );
}
