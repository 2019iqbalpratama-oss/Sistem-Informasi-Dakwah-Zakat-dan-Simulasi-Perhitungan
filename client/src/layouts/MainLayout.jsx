import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Compass,
  HelpCircle,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getInitials } from '../utils/formatters';

const MAIN_MENU_ITEMS = [
  { label: 'Beranda', path: '/', icon: Home, description: 'Ringkasan layanan dakwah & zakat' },
  { label: 'Edukasi Zakat', path: '/edukasi', icon: BookOpen, description: 'Materi zakat & 8 golongan mustahik' },
  { label: 'Panduan & Doa', path: '/panduan-doa', icon: Compass, description: 'Niat, doa, dan tata cara menunaikan zakat' },
  { label: 'Kalkulator Zakat', path: '/kalkulator', icon: Calculator, description: 'Simulasi nisab standar BAZNAS & MUI' },
  { label: 'Tanya Jawab (FAQ)', path: '/faq', icon: HelpCircle, description: 'Pertanyaan populer & rujukan syariah' },
  { label: 'Tentang & Status', path: '/tentang', icon: Info, description: 'Profil platform & status layanan API' },
];

function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-cream shadow-sm ring-1 ring-gold/40">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M16 3L19.2 6.8L24.2 6.5L23.9 11.5L27.7 14.7L24.7 18.8L26.2 23.6L21.3 24.5L18.8 28.8L14.5 26.2L9.8 28.2L8.4 23.4L3.6 22.1L5.4 17.4L2.8 13.1L6.9 10.3L7.1 5.3L12.1 5.9L16 3Z"
            stroke="#b48a3e"
            strokeWidth="1.5"
            fill="rgba(29, 78, 216, 0.25)"
          />
          <path
            d="M18.8 10.6C15.5 10.9 13 13.7 13.3 17C13.6 20 16.1 22.2 19.1 22.1C17.4 23.2 15.1 23.4 13.1 22.3C10.1 20.6 9.1 16.8 10.8 13.8C12.3 11.2 15.6 9.9 18.8 10.6Z"
            fill="#f4f2ec"
          />
          <circle cx="20.4" cy="14.2" r="1.3" fill="#b48a3e" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="block text-base font-bold tracking-tight text-navy sm:text-lg">
          Sakinah <span className="text-sapphire">Zakat</span>
        </span>
        <span className="hidden text-[11px] font-medium text-navy-muted sm:block">
          Dakwah Digital &amp; Kalkulator Syariah
        </span>
      </div>
    </div>
  );
}

export default function MainLayout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAuthenticated, isDemoSession, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === '/';

  // Tutup drawer otomatis saat berpindah rute
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  // Tutup drawer dengan tombol Escape dan kunci scroll body saat terbuka
  useEffect(() => {
    if (!drawerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleLogout = async () => {
    const result = await logout();
    setDrawerOpen(false);
    showToast({
      type: 'info',
      title: 'Sesi Berakhir',
      message: result.message,
    });
    navigate('/masuk');
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream bg-islamic-subtle text-navy">
      {/* Sticky Navbar */}
      <header className="no-print sticky top-0 z-40 border-b border-cream-dark bg-cream-soft/95 backdrop-blur-md">
        <BaseContainer className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-cream-dark bg-white px-3 text-sm font-semibold text-navy shadow-xs transition hover:border-sapphire/40 hover:bg-sapphire-soft hover:text-sapphire"
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              aria-controls="slide-over-navigation"
            >
              <Menu className="h-5 w-5" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            <Link to="/" className="focus:outline-none">
              <BrandLogo />
            </Link>
          </div>

          {/* Tautan ringkas desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {MAIN_MENU_ITEMS.slice(0, 5).map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-navy text-cream shadow-xs'
                      : 'text-navy-muted hover:bg-cream-dark/50 hover:text-navy'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Indikator Akun / Masuk / Keluar */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to="/profil"
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-dark bg-white px-2.5 py-1.5 text-sm font-medium text-navy shadow-xs transition hover:border-sapphire/40 hover:bg-sapphire-soft"
                  title="Lihat Profil Akun"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sapphire text-xs font-bold text-white">
                    {getInitials(user.nama)}
                  </span>
                  <span className="hidden max-w-[130px] truncate sm:inline">{user.nama}</span>
                  {isDemoSession && (
                    <span className="hidden rounded-md bg-gold-soft px-1.5 py-0.5 text-[10px] font-semibold text-gold md:inline">
                      Demo
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-cream-dark bg-white px-3 text-sm font-medium text-navy-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  title="Keluar dari akun"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Keluar</span>
                </button>
              </>
            ) : (
              <Link
                to="/masuk"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-sapphire px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sapphire-dark"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </BaseContainer>
      </header>

      {/* Slide-Over Navigation Drawer */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi Sakinah Zakat"
          id="slide-over-navigation"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Panel Drawer */}
          <aside className="relative z-10 flex h-full w-full max-w-xs flex-col border-r border-cream-dark bg-cream-soft shadow-2xl">
            <div className="flex items-center justify-between border-b border-cream-dark px-5 py-4">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-navy-muted transition hover:bg-cream-dark/60 hover:text-navy"
                aria-label="Tutup menu navigasi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <p className="px-3 text-xs font-bold uppercase tracking-wider text-navy-muted">
                6 Menu Utama
              </p>
              <nav className="mt-3 space-y-1.5" aria-label="Daftar menu utama">
                {MAIN_MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `flex items-start gap-3 rounded-xl px-3.5 py-3 transition ${
                          isActive
                            ? 'bg-navy text-cream shadow-sm'
                            : 'text-navy hover:bg-white hover:shadow-xs'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              isActive ? 'text-gold' : 'text-sapphire'
                            }`}
                          />
                          <div>
                            <span className="block text-sm font-semibold">{item.label}</span>
                            <span
                              className={`block text-xs ${
                                isActive ? 'text-cream/80' : 'text-navy-muted'
                              }`}
                            >
                              {item.description}
                            </span>
                          </div>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-6 border-t border-cream-dark pt-5">
                <p className="px-3 text-xs font-bold uppercase tracking-wider text-navy-muted">
                  Akun Pengguna
                </p>
                {isAuthenticated && user ? (
                  <div className="mt-3 space-y-2 rounded-2xl border border-cream-dark bg-white p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sapphire text-sm font-bold text-white">
                        {getInitials(user.nama)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy">{user.nama}</p>
                        <p className="truncate text-xs text-navy-muted">{user.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <Link
                        to="/profil"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cream-dark bg-cream-soft px-3 py-2 text-xs font-semibold text-navy transition hover:bg-sapphire-soft hover:text-sapphire"
                      >
                        <User className="h-3.5 w-3.5" />
                        Profil
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3">
                    <Link
                      to="/masuk"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-sapphire px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-sapphire-dark"
                    >
                      <LogIn className="h-4 w-4" />
                      Masuk / Daftar Akun
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-cream-dark bg-white/70 px-5 py-3 text-center">
              <p className="text-[11px] font-medium text-navy-muted">
                Standar Nisab: BAZNAS RI &amp; Fatwa MUI No. 3/2003
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Tombol Kembali Kontekstual */}
      {!isHomePage && (
        <div className="no-print border-b border-cream-dark/70 bg-cream-soft/60">
          <BaseContainer className="flex items-center justify-between py-2.5">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-navy-muted transition hover:bg-white hover:text-navy"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>
            <Link
              to="/"
              className="text-xs font-medium text-sapphire hover:underline"
            >
              Ke Beranda
            </Link>
          </BaseContainer>
        </div>
      )}

      {/* Konten Utama */}
      <main className="flex-1">{children || <Outlet />}</main>

      {/* Footer Islami */}
      <footer className="no-print mt-12 border-t border-navy-light bg-navy text-cream">
        <BaseContainer className="py-10">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-light ring-1 ring-gold/40">
                  <span className="text-sm font-bold text-gold">SZ</span>
                </div>
                <div>
                  <p className="text-base font-bold text-white">Sakinah Zakat</p>
                  <p className="text-xs text-cream/70">Platform Dakwah &amp; Kalkulator Zakat</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-cream/80">
                Membantu umat Islam memahami hukum zakat, melafalkan niat dan doa dengan benar,
                serta menghitung kewajiban zakat secara akurat dan transparan.
              </p>
              <p className="font-arabic text-right text-lg text-gold" lang="ar">
                بَارَكَ اللَّهُ فِيكُمْ وَفِي أَمْوَالِكُمْ
              </p>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gold">
                Navigasi Utama
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {MAIN_MENU_ITEMS.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="text-cream/80 transition hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gold">
                Rujukan Syariah Terkunci
              </h2>
              <div className="rounded-xl border border-navy-light bg-navy-light/50 p-4 text-xs leading-relaxed text-cream/85">
                <p className="font-semibold text-white">BAZNAS RI &amp; Fatwa MUI No. 3/2003</p>
                <p className="mt-1">
                  Nisab Emas 85 gram (Rp1.400.000/gr = Rp119.000.000/tahun atau Rp9.916.667/bulan),
                  kadar 2,5%. Fitrah 2,5 kg / 3,5 liter beras (Rp37.500/jiwa).
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-navy-light pt-6 text-xs text-cream/70 sm:flex-row">
            <p>&copy; {new Date().getFullYear()} Sakinah Zakat. Dikembangkan untuk edukasi dan dakwah zakat.</p>
            <Link to="/tentang" className="text-gold hover:underline">
              Lihat Status Layanan API &amp; Tim Pengembang
            </Link>
          </div>
        </BaseContainer>
      </footer>
    </div>
  );
}
