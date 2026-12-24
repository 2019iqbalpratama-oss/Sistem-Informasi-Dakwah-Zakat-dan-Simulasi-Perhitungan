import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Calendar,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import PageSkeleton from '../components/PageSkeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatTanggalIndonesia, getInitials } from '../utils/formatters';

export default function ProfilePage() {
  const {
    user,
    isAuthenticated,
    isLoading,
    refreshProfile,
    updateBasicProfile,
    changePassword,
    logout,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [nama, setNama] = useState('');
  const [domisili, setDomisili] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      refreshProfile();
    }
  }, [isAuthenticated, refreshProfile]);

  useEffect(() => {
    if (user) {
      setNama(user.nama || '');
      setDomisili(user.domisili || '');
    }
  }, [user]);

  if (isLoading) {
    return <PageSkeleton />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/masuk" replace state={{ from: '/profil' }} />;
  }

  const handleSaveBasicProfile = async (event) => {
    event.preventDefault();
    if (nama.trim().length < 3) {
      showToast({
        type: 'error',
        title: 'Validasi Profil',
        message: 'Nama lengkap minimal terdiri dari 3 karakter.',
      });
      return;
    }

    setSavingProfile(true);
    try {
      const updatedUser = await updateBasicProfile({ nama, domisili });
      if (!updatedUser) throw new Error('Profil tidak dapat diperbarui.');
      showToast({
        type: 'success',
        title: 'Profil Diperbarui',
        message: 'Informasi dasar profil Anda telah disimpan.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Gagal Memperbarui Profil',
        message: error.message || 'Periksa koneksi API lalu coba lagi.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Kata sandi saat ini wajib diisi.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSavingPassword(true);
    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

      showToast({
        type: result.demoMode ? 'warning' : 'success',
        title: 'Kata Sandi Diperbarui',
        message: result.message,
      });
    } catch (error) {
      const msg = error.message || 'Gagal memperbarui kata sandi.';
      setPasswordError(msg);
      showToast({
        type: 'error',
        title: 'Gagal Mengubah Kata Sandi',
        message: msg,
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    const result = await logout();
    showToast({
      type: 'info',
      title: 'Berhasil Keluar',
      message: result.message,
    });
    navigate('/masuk', { replace: true });
  };

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-8">
        {/* Header Profil */}
        <section className="rounded-3xl border border-navy-light bg-navy p-6 text-cream shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sapphire text-xl font-bold text-white ring-2 ring-gold/50">
                {getInitials(user.nama)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white">{user.nama}</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Terautentikasi JWT
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-cream/80">
                  <Mail className="h-4 w-4 text-gold" />
                  {user.email}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-cream/65">
                  <Calendar className="h-3.5 w-3.5" />
                  Terdaftar: {formatTanggalIndonesia(user.createdAt)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-100 transition hover:bg-red-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Keluar Akun
            </button>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Edit Profil Dasar */}
          <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Edit Profil Dasar</h2>
                <p className="text-xs text-navy-muted">
                  Sesuaikan nama tampilan dan domisili muzaki pada sesi Anda.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveBasicProfile} className="mt-6 space-y-4">
              <div>
                <label htmlFor="profile-nama" className="block text-sm font-semibold text-navy">
                  Nama Lengkap
                </label>
                <input
                  id="profile-nama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  minLength={3}
                  className="mt-1.5 w-full rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm text-navy focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="block text-sm font-semibold text-navy">
                  Email Akun
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  disabled
                  className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-cream-dark bg-cream px-4 py-2.5 text-sm text-navy-muted"
                />
              </div>

              <div>
                <label htmlFor="profile-domisili" className="block text-sm font-semibold text-navy">
                  Domisili / Kota (Opsional)
                </label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-muted" />
                  <input
                    id="profile-domisili"
                    type="text"
                    value={domisili}
                    onChange={(e) => setDomisili(e.target.value)}
                    placeholder="Contoh: Bandung, Jawa Barat"
                    className="w-full rounded-xl border border-cream-dark bg-white py-2.5 pl-10 pr-4 text-sm text-navy placeholder:text-navy-muted/60 focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </form>
          </section>

          {/* Ganti Kata Sandi */}
          <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Ganti Kata Sandi</h2>
                <p className="text-xs text-navy-muted">
                  Terhubung dengan endpoint <code className="font-mono text-sapphire">PUT /api/v1/profile/password</code>.
                </p>
              </div>
            </div>

            {passwordError && (
              <div
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {passwordError}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
              <div>
                <label htmlFor="current-password" className="block text-sm font-semibold text-navy">
                  Kata Sandi Saat Ini
                </label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="mt-1.5 w-full rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm text-navy focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-sm font-semibold text-navy">
                  Kata Sandi Baru
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  required
                  minLength={8}
                  className="mt-1.5 w-full rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm text-navy placeholder:text-navy-muted/60 focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
              </div>

              <div>
                <label htmlFor="confirm-new-password" className="block text-sm font-semibold text-navy">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="mt-1.5 w-full rounded-xl border border-cream-dark bg-white px-4 py-2.5 text-sm text-navy focus:border-sapphire focus:outline-none focus:ring-2 focus:ring-sapphire/20"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sapphire px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sapphire-dark disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {savingPassword ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </BaseContainer>
  );
}
