import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, LogIn, Mail, Sparkles, User, UserPlus } from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import { useAuth } from '../hooks/useAuth';
import mockData from '../data/mockData.json';
import { useToast } from '../hooks/useToast';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { isAuthenticated, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/profil';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrorMessage('');
  };

  const handleFillDemoAccount = () => {
    setActiveTab('login');
    setEmail(mockData.demoAccount.email);
    setPassword(mockData.demoAccount.password);
    setErrorMessage('');
    showToast({
      type: 'info',
      title: 'Akun Demo Diisi',
      message: `Kredensial ${mockData.demoAccount.email} siap digunakan.`,
    });
  };

  const validateForm = () => {
    if (activeTab === 'register' && nama.trim().length < 3) {
      return 'Nama lengkap minimal terdiri dari 3 karakter.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return 'Masukkan alamat email yang valid.';
    }
    if (activeTab === 'register' && password.length < 8) {
      return 'Kata sandi minimal terdiri dari 8 karakter.';
    }
    if (activeTab === 'login' && password.length === 0) {
      return 'Kata sandi wajib diisi.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (activeTab === 'login') {
        const result = await login({ email, password });
        showToast({
          type: result.demoMode ? 'warning' : 'success',
          title: result.demoMode ? 'Masuk (Mode Demo Lokal)' : 'Berhasil Masuk',
          message: result.message,
        });
        navigate(redirectTo, { replace: true });
      } else {
        const result = await register({ nama, email, password });
        showToast({
          type: result.demoMode ? 'warning' : 'success',
          title: 'Registrasi Berhasil',
          message: result.message,
        });

        if (result.autoLoggedIn) {
          navigate(redirectTo, { replace: true });
        } else {
          setActiveTab('login');
          setPassword('');
        }
      }
    } catch (error) {
      const msg = error.message || 'Gagal memproses autentikasi.';
      setErrorMessage(msg);
      showToast({
        type: 'error',
        title: activeTab === 'login' ? 'Gagal Masuk' : 'Registrasi Gagal',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BaseContainer size="narrow" className="py-10 sm:py-14">
      <div className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-cream-dark bg-cream-soft shadow-xl">
        {/* Header Islami Kartu Auth */}
        <div className="border-b border-navy-light bg-navy px-6 py-7 text-cream sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-light px-3 py-1 text-xs font-semibold text-gold">
                <KeyRound className="h-3.5 w-3.5" />
                Autentikasi Akun
              </span>
              <h1 className="mt-3 text-2xl font-bold text-white">
                {activeTab === 'login' ? 'Selamat Datang Kembali' : 'Daftar Akun Sakinah Zakat'}
              </h1>
              <p className="mt-1 text-sm text-cream/75">
                Kelola profil dan akses pengalaman dakwah zakat yang personal.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Tab Masuk & Daftar */}
          <div
            className="grid grid-cols-2 rounded-2xl border border-cream-dark bg-cream p-1"
            role="tablist"
            aria-label="Pilihan autentikasi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => handleTabChange('login')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                activeTab === 'login'
                  ? 'bg-navy text-white shadow-xs'
                  : 'text-navy-muted hover:text-navy'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => handleTabChange('register')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                activeTab === 'register'
                  ? 'bg-navy text-white shadow-xs'
                  : 'text-navy-muted hover:text-navy'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Daftar
            </button>
          </div>

          {/* Tombol Isi Akun Demo */}
          <div className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-sapphire/20 bg-sapphire-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-relaxed text-navy">
              <p className="font-semibold text-sapphire-dark">Ingin uji coba cepat?</p>
              <p className="text-navy-muted">
                Gunakan akun demo <span className="font-mono font-medium text-navy">zahra@sakinahzakat.id</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemoAccount}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sapphire/30 bg-white px-3.5 py-2 text-xs font-semibold text-sapphire shadow-2xs transition hover:bg-sapphire hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Isi Akun Demo
            </button>
          </div>

          {errorMessage && (
            <div
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {activeTab === 'register' && (
              <div>
                <label htmlFor="auth-nama" className="block text-sm font-semibold text-navy">
                  Nama Lengkap
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-muted" />
                  <input
                    id="auth-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Zahra Aulia"
                    autoComplete="name"
                    required
                    minLength={3}
                    className="w-full rounded-xl border border-cream-dark bg-white py-2.5 pl-10 pr-4 text-sm text-navy placeholder:text-navy-muted/60 focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                  />
                </div>
                <p className="mt-1 text-xs text-navy-muted">Minimal 3 karakter.</p>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold text-navy">
                Alamat Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-muted" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@domain.id"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-cream-dark bg-white py-2.5 pl-10 pr-4 text-sm text-navy placeholder:text-navy-muted/60 focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-semibold text-navy">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-muted" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={activeTab === 'register' ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                  autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                  required
                  className="w-full rounded-xl border border-cream-dark bg-white py-2.5 pl-10 pr-11 text-sm text-navy placeholder:text-navy-muted/60 focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-navy-muted hover:bg-cream hover:text-navy"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {activeTab === 'register' && (
                <p className="mt-1 text-xs text-navy-muted">Gunakan minimal 8 karakter untuk keamanan akun.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sapphire px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sapphire-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span>Memproses...</span>
              ) : activeTab === 'login' ? (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Masuk ke Akun</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar Akun Baru</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </BaseContainer>
  );
}
