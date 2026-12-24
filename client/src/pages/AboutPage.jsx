import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  RefreshCw,
  Scale,
  ServerCrash,
  Users,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import { useToast } from '../hooks/useToast';
import { API_BASE_URL, extractErrorMessage, systemApi } from '../services/api';
import { formatRupiah, formatTanggalIndonesia } from '../utils/formatters';
import {
  DEFAULT_HARGA_BERAS,
  DEFAULT_HARGA_EMAS,
  FITRAH_BERAS_KG,
  FITRAH_BERAS_LITER,
  NISAB_EMAS_GRAM,
} from '../utils/zakatFormula';

const emas = {
  nisabGram: NISAB_EMAS_GRAM,
  hargaPerGram: DEFAULT_HARGA_EMAS,
  nisabTahunan: NISAB_EMAS_GRAM * DEFAULT_HARGA_EMAS,
  nisabBulanan: Math.round((NISAB_EMAS_GRAM * DEFAULT_HARGA_EMAS) / 12),
};
const fitrah = {
  takaranKg: FITRAH_BERAS_KG,
  takaranLiter: FITRAH_BERAS_LITER,
  nominalPerJiwa: Math.round(FITRAH_BERAS_KG * DEFAULT_HARGA_BERAS),
};

const TEAM_MEMBERS = [
  { name: 'Iqbal Pratama Taufiq', role: 'Project Manager, Lead Architect, QA & Documentation' },
  { name: 'Sultan Ghati', role: 'Backend & Database Engineer (server/)' },
  { name: 'Muhamad Andre Syarif', role: 'Frontend Engineer & UI QA (client/)' },
  { name: 'Moch Falik Habi Annawa', role: 'Konten Dakwah, Riset Syariah & Dukungan QA' },
  { name: 'Muhammad Idrys Marbawi', role: 'Konten Dakwah, Dokumentasi & Dukungan QA' },
];

export default function AboutPage() {
  const [healthState, setHealthState] = useState({
    loading: true,
    online: false,
    message: 'Memeriksa koneksi ke layanan API...',
    data: null,
  });

  const { showToast } = useToast();

  const checkHealth = useCallback(
    async (notifyOnDone = false) => {
      setHealthState((prev) => ({ ...prev, loading: true }));
      try {
        const response = await systemApi.getHealth();
        const payload = response?.data;
        const nextData = payload?.data || null;
        const isOk = Boolean(payload?.success && nextData?.status === 'ok');

        setHealthState({
          loading: false,
          online: isOk,
          message: payload?.message || 'Layanan Sakinah Zakat berjalan normal',
          data: nextData,
        });

        if (notifyOnDone) {
          showToast({
            type: isOk ? 'success' : 'warning',
            title: 'Status Sistem Diperbarui',
            message: payload?.message || 'Pemeriksaan health check selesai.',
          });
        }
      } catch (error) {
        const errMessage = extractErrorMessage(
          error,
          'Server API belum terhubung.'
        );
        setHealthState({
          loading: false,
          online: false,
          message: errMessage,
          data: null,
        });

        if (notifyOnDone) {
          showToast({
            type: 'warning',
            title: 'API Belum Terhubung',
            message: errMessage,
          });
        }
      }
    },
    [showToast]
  );

  useEffect(() => {
    checkHealth(false);
  }, [checkHealth]);

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-8">
        {/* Hero Tentang */}
        <section className="rounded-3xl border border-navy-light bg-navy p-6 text-cream shadow-lg sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-navy-light px-3.5 py-1 text-xs font-semibold text-gold-light">
            Tentang Platform
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
            Sakinah Zakat — Platform Dakwah Digital &amp; Kalkulator Zakat
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Sakinah Zakat hadir untuk memudahkan umat Islam mempelajari ilmu zakat secara terstruktur,
            mengakses panduan niat dan doa berbahasa Arab dengan harakat yang jelas, serta melakukan
            simulasi perhitungan zakat sesuai ketentuan syariah dan regulasi nasional.
          </p>
        </section>

        {/* Status Kesehatan Sistem (GET /api/v1/health) */}
        <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-cream-dark pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  healthState.online
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {healthState.online ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <ServerCrash className="h-6 w-6" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Status Layanan API &amp; Database</h2>
                <p className="text-xs text-navy-muted">
                  Endpoint: <code className="font-mono text-sapphire">GET {API_BASE_URL}/health</code>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => checkHealth(true)}
              disabled={healthState.loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sapphire px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-sapphire-dark disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${healthState.loading ? 'animate-spin' : ''}`} />
              Periksa Ulang Status
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-muted">
                <Activity className="h-3.5 w-3.5 text-sapphire" />
                Status API
              </p>
              <p
                className={`mt-2 text-lg font-bold ${
                  healthState.online ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {healthState.loading ? 'Memeriksa...' : healthState.online ? 'Online (OK)' : 'Offline'}
              </p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-muted">
                <Database className="h-3.5 w-3.5 text-sapphire" />
                Database PostgreSQL
              </p>
              <p className="mt-2 text-lg font-bold text-navy">
                {healthState.data?.database || 'disconnected'}
              </p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">
                Versi Kontrak API
              </p>
              <p className="mt-2 text-lg font-bold text-navy">
                {healthState.data?.version ? `v${healthState.data.version}` : 'Belum tersedia'}
              </p>
            </div>

            <div className="rounded-2xl border border-cream-dark bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">
                Waktu Pemeriksaan
              </p>
              <p className="mt-2 text-sm font-semibold text-navy">
                {formatTanggalIndonesia(healthState.data?.timestamp)}
              </p>
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-cream-dark bg-white px-4 py-3 text-sm text-navy-muted">
            <span className="font-semibold text-navy">Pesan Layanan:</span> {healthState.message}
          </p>
        </section>

        {/* Standar Syariah Terkunci & Tim Pengembang */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Standar Nisab Terkunci</h2>
                <p className="text-xs text-navy-muted">BAZNAS RI &amp; Fatwa MUI No. 3 Tahun 2003</p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-cream-dark text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-navy-muted">Nisab Emas</dt>
                <dd className="font-semibold text-navy">
                  {emas.nisabGram} gram ({formatRupiah(emas.hargaPerGram)}/gr)
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-navy-muted">Nisab Tahunan</dt>
                <dd className="font-semibold text-navy">{formatRupiah(emas.nisabTahunan)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-navy-muted">Nisab Bulanan</dt>
                <dd className="font-semibold text-navy">{formatRupiah(emas.nisabBulanan)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-navy-muted">Kadar Zakat Maal / Penghasilan</dt>
                <dd className="font-semibold text-sapphire">2,5% (Math.round)</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-navy-muted">Zakat Fitrah per Jiwa</dt>
                <dd className="font-semibold text-navy">
                  {fitrah.takaranKg} kg / {fitrah.takaranLiter} L ({formatRupiah(fitrah.nominalPerJiwa)})
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-cream-dark bg-cream-soft p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sapphire-soft text-sapphire">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Tim Pengembang Sakinah Zakat</h2>
                <p className="text-xs text-navy-muted">Kolaborasi 3 Main Task &amp; Kontributor Syariah</p>
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {TEAM_MEMBERS.map((member) => (
                <li
                  key={member.name}
                  className="rounded-2xl border border-cream-dark bg-white px-4 py-3"
                >
                  <p className="text-sm font-bold text-navy">{member.name}</p>
                  <p className="text-xs text-navy-muted">{member.role}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </BaseContainer>
  );
}
