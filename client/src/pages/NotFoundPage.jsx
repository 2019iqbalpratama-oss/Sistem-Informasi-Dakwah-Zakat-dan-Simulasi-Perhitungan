import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';

export default function NotFoundPage() {
  return (
    <BaseContainer size="narrow" className="py-16 text-center">
      <div className="rounded-3xl border border-cream-dark bg-cream-soft p-8 sm:p-12">
        <p className="text-sm font-bold uppercase tracking-widest text-sapphire">404</p>
        <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">Halaman Tidak Ditemukan</h1>
        <p className="mt-3 text-sm text-navy-muted">
          Alamat halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </BaseContainer>
  );
}
