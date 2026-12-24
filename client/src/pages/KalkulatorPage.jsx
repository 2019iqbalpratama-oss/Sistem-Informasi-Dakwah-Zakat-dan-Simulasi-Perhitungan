import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Download,
  Printer,
  RefreshCw,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import BaseContainer from '../components/BaseContainer';
import CurrencyInput from '../components/CurrencyInput';
import { extractErrorMessage, kalkulatorApi } from '../services/api';
import { formatIDR } from '../utils/currency';
import {
  calculateZakatFitrah,
  calculateZakatMaal,
  calculateZakatPenghasilan,
  DEFAULT_HARGA_BERAS,
  DEFAULT_HARGA_EMAS,
  FITRAH_BERAS_KG,
  FITRAH_BERAS_LITER,
  KADAR_ZAKAT,
  NISAB_EMAS_GRAM,
} from '../utils/zakatFormula';

const OFFICIAL_SOURCE = 'BAZNAS RI & Fatwa MUI No. 3 Tahun 2003';
const DISCLAIMER =
  'Hasil kalkulator ini merupakan estimasi edukatif, bukan fatwa atau penetapan kewajiban zakat yang mengikat. Untuk keputusan sesuai kondisi dan ketentuan syariah, konsultasikan dengan BAZNAS/LAZ atau ahli fiqh yang tepercaya.';

const TABS = [
  { id: 'penghasilan', label: 'Penghasilan' },
  { id: 'maal', label: 'Maal' },
  { id: 'fitrah', label: 'Fitrah' },
];

function firstNumber(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function readReference(data) {
  const emas = data?.emas || {};
  const fitrah = data?.fitrah || {};
  const hargaEmas = firstNumber(
    emas.hargaPerGram,
    emas.harga_emas_per_gram,
    emas.hargaEmas,
    data?.harga_emas_per_gram,
    data?.hargaEmasPerGram,
    data?.harga_emas
  );
  const hargaBeras = firstNumber(
    fitrah.hargaBerasPerKg,
    fitrah.harga_beras_per_kg,
    fitrah.hargaBeras,
    data?.harga_beras_per_kg,
    data?.hargaBerasPerKg,
    data?.harga_beras
  );
  const source = data?.sumber_acuan ?? data?.sumberAcuan ?? data?.referensi;
  const sourceLabel = Array.isArray(source)
    ? source.join(' & ')
    : typeof source === 'string'
      ? source
      : OFFICIAL_SOURCE;

  return {
    hargaEmas: hargaEmas && hargaEmas > 0 ? hargaEmas : DEFAULT_HARGA_EMAS,
    hargaBeras: hargaBeras && hargaBeras > 0 ? hargaBeras : DEFAULT_HARGA_BERAS,
    sumberAcuan: sourceLabel,
    updatedAt: data?.updated_at ?? data?.updatedAt ?? emas.updated_at ?? fitrah.updated_at ?? null,
  };
}

function formatUpdatedAt(value) {
  if (!value) return 'Tanggal pembaruan tidak tersedia';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function AmountField({ id, label, value, onChange, hint }) {
  return (
    <label htmlFor={id} className="block">
      <span className="block text-sm font-semibold text-navy">{label}</span>
      {hint && <span className="mt-1 block text-xs text-navy-muted">{hint}</span>}
      <CurrencyInput
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        aria-label={label}
        placeholder="0"
        className="mt-2"
      />
    </label>
  );
}

function valueFromApi(data, ...keys) {
  for (const key of keys) {
    const value = data?.[key];
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

export default function KalkulatorPage() {
  const [serverReference, setServerReference] = useState({
    hargaEmas: DEFAULT_HARGA_EMAS,
    hargaBeras: DEFAULT_HARGA_BERAS,
    sumberAcuan: OFFICIAL_SOURCE,
    updatedAt: null,
  });
  const [reference, setReference] = useState(serverReference);
  const [referenceLoading, setReferenceLoading] = useState(true);
  const [referenceError, setReferenceError] = useState('');
  const [activeTab, setActiveTab] = useState('penghasilan');
  const [income, setIncome] = useState({ salary: 0, extra: 0, expenses: 0 });
  const [maal, setMaal] = useState({
    savings: 0,
    goldSilver: 0,
    investment: 0,
    debt: 0,
    haul: false,
  });
  const [fitrah, setFitrah] = useState({ count: 1, riceType: 'kg' });
  const [verification, setVerification] = useState(null);
  const [verificationLoading, setVerificationLoading] = useState(false);

  const loadReference = useCallback(async () => {
    setReferenceLoading(true);
    setReferenceError('');
    try {
      const response = await kalkulatorApi.getNisab();
      const data = response?.data?.data;
      if (!response?.data?.success || !data) {
        throw new Error(response?.data?.message || 'Respons acuan nisab dari server tidak valid.');
      }
      const nextReference = readReference(data);
      setServerReference(nextReference);
      setReference(nextReference);
    } catch (error) {
      setReferenceError(
        `Acuan server belum dapat dimuat. Kalkulator memakai angka standar sementara. ${extractErrorMessage(
          error,
          'Periksa koneksi API lalu coba lagi.'
        )}`
      );
    } finally {
      setReferenceLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReference();
  }, [loadReference]);

  const result = useMemo(() => {
    if (activeTab === 'maal') {
      const calculation = calculateZakatMaal(
        Number(maal.savings) + Number(maal.goldSilver) + Number(maal.investment),
        maal.debt,
        maal.haul,
        reference.hargaEmas
      );
      return {
        ...calculation,
        title: 'Zakat Maal',
        breakdown: [
          ['Tabungan', Number(maal.savings)],
          ['Emas / perak', Number(maal.goldSilver)],
          ['Investasi', Number(maal.investment)],
          ['Total aset', calculation.totalAset],
          ['Hutang jatuh tempo', -Number(maal.debt)],
          ['Harta bersih', calculation.dasarPerhitungan],
          ['Syarat haul', maal.haul ? 'Terpenuhi (1 tahun)' : 'Belum terpenuhi'],
        ],
        progressLabel: 'Pencapaian nisab tahunan',
      };
    }

    if (activeTab === 'fitrah') {
      const calculation = calculateZakatFitrah(fitrah.count, reference.hargaBeras);
      return {
        ...calculation,
        title: 'Zakat Fitrah',
        breakdown: [
          ['Jumlah jiwa', `${fitrah.count} jiwa`],
          [
            'Takaran per jiwa',
            fitrah.riceType === 'liter'
              ? `${FITRAH_BERAS_LITER} liter`
              : `${FITRAH_BERAS_KG} kg`,
          ],
          ['Harga beras', `${formatIDR(reference.hargaBeras)} / kg`],
          ['Nominal per jiwa', calculation.nominalPerJiwa],
          ['Total zakat fitrah', calculation.nominalZakat],
        ],
        progressLabel: 'Fitrah dihitung per jiwa, bukan berdasarkan nisab harta',
      };
    }

    const calculation = calculateZakatPenghasilan(
      Number(income.salary) + Number(income.extra),
      income.expenses,
      reference.hargaEmas
    );
    return {
      ...calculation,
      title: 'Zakat Penghasilan',
      breakdown: [
        ['Gaji / penghasilan utama', Number(income.salary)],
        ['Tambahan penghasilan', Number(income.extra)],
        ['Total penghasilan', calculation.totalPendapatan],
        ['Pengeluaran opsional', -Number(income.expenses)],
        ['Penghasilan bersih', calculation.dasarPerhitungan],
        ['Nisab bulanan', calculation.nisab],
      ],
      progressLabel: 'Pencapaian nisab bulanan',
    };
  }, [activeTab, fitrah, income, maal, reference]);

  const customGold = reference.hargaEmas !== serverReference.hargaEmas;
  const customRice = reference.hargaBeras !== serverReference.hargaBeras;
  const progress = result.nisab > 0
    ? Math.min(100, Math.round((Number(result.dasarPerhitungan) / result.nisab) * 100))
    : 0;
  const currentVerificationKey = JSON.stringify({ activeTab, fitrah, income, maal, reference });
  const currentVerification =
    verification?.key === currentVerificationKey ? verification : null;

  function updateReference(field, value) {
    setReference((current) => ({ ...current, [field]: Math.max(1, value) }));
  }

  function getRequestPayload() {
    if (activeTab === 'maal') {
      return {
        jenis: 'maal',
        aset: Number(maal.savings) + Number(maal.goldSilver) + Number(maal.investment),
        hutang: Number(maal.debt),
        haulTerpenuhi: maal.haul,
        hargaEmas: Number(reference.hargaEmas),
      };
    }
    if (activeTab === 'fitrah') {
      return {
        jenis: 'fitrah',
        jumlahJiwa: Number(fitrah.count),
        hargaBeras: Number(reference.hargaBeras),
      };
    }
    return {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: Number(income.salary) + Number(income.extra),
      pengeluaran: Number(income.expenses),
      hargaEmas: Number(reference.hargaEmas),
    };
  }

  async function verifyWithServer() {
    const payload = getRequestPayload();
    setVerificationLoading(true);
    try {
      const response = await kalkulatorApi.hitung(payload);
      const data = response?.data?.data;
      if (!response?.data?.success || !data) {
        throw new Error(response?.data?.message || 'Server tidak mengembalikan hasil perhitungan.');
      }
      const serverNominal = Number(valueFromApi(data, 'nominalZakat', 'nominal_zakat'));
      const serverWajib = Boolean(valueFromApi(data, 'wajibZakat', 'wajib_zakat'));
      const validServerResult = Number.isFinite(serverNominal);
      setVerification({
        key: currentVerificationKey,
        data,
        error: validServerResult
          ? ''
          : 'Respons server tidak memuat nominal zakat yang dapat dibandingkan.',
        matches:
          validServerResult &&
          serverNominal === result.nominalZakat &&
          serverWajib === result.wajibZakat,
        serverNominal,
        serverWajib,
      });
    } catch (error) {
      setVerification({
        key: currentVerificationKey,
        error: extractErrorMessage(error, 'Verifikasi server gagal. Silakan coba lagi.'),
      });
    } finally {
      setVerificationLoading(false);
    }
  }

  function downloadSummary() {
    const lines = [
      'RINGKASAN ESTIMASI KALKULATOR ZAKAT — SAKINAH ZAKAT',
      `Jenis zakat: ${result.title}`,
      `Status: ${result.wajibZakat ? 'Wajib Zakat' : 'Belum Wajib Zakat'}`,
      `Estimasi nominal: ${formatIDR(result.nominalZakat)}`,
      `Acuan: ${reference.sumberAcuan}`,
      `Label sumber resmi: ${OFFICIAL_SOURCE}`,
      `Harga emas aktif: ${formatIDR(reference.hargaEmas)} / gram`,
      `Harga beras aktif: ${formatIDR(reference.hargaBeras)} / kg`,
      `Diperbarui: ${formatUpdatedAt(reference.updatedAt)}`,
      '',
      'Rincian:',
      ...result.breakdown.map(
        ([label, value]) => `- ${label}: ${typeof value === 'number' ? formatIDR(value) : value}`
      ),
      '',
      `Disclaimer: ${DISCLAIMER}`,
    ];
    const file = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ringkasan-zakat-${activeTab}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <BaseContainer className="py-8 sm:py-12">
      <div className="space-y-6">
        <section className="rounded-3xl bg-navy p-6 text-white shadow-lg sm:p-8">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-gold-light sm:flex">
              <Scale className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-light">
                Simulasi zakat interaktif
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Kalkulator Zakat</h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/80">
                Hitung estimasi zakat penghasilan, maal, dan fitrah menggunakan acuan harga yang
                transparan. Perhitungan dilakukan di perangkat Anda.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-cream-dark bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-3 border-b border-cream-dark pb-5 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2 text-sapphire">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold text-navy">Acuan Nisab &amp; Harga Aktif</h2>
              </div>
              <p className="mt-1 text-sm text-navy-muted">
                Harga emas dan beras dimuat dari layanan kalkulator; Anda dapat menyesuaikannya untuk
                simulasi.
              </p>
            </div>
            <button
              type="button"
              onClick={loadReference}
              disabled={referenceLoading}
              className="no-print inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-cream-dark px-3.5 py-2 text-sm font-semibold text-navy transition hover:bg-cream-soft disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${referenceLoading ? 'animate-spin' : ''}`} />
              Muat ulang acuan
            </button>
          </div>

          {referenceError && (
            <div className="mt-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{referenceError}</p>
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-cream-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">Emas murni</p>
              <p className="mt-1 text-lg font-bold text-navy">{NISAB_EMAS_GRAM} gram</p>
              <p className="mt-1 text-xs text-navy-muted">Harga aktif: {formatIDR(reference.hargaEmas)} / gram</p>
            </div>
            <div className="rounded-2xl bg-cream-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">Nisab maal tahunan</p>
              <p className="mt-1 text-lg font-bold text-navy">
                {formatIDR(NISAB_EMAS_GRAM * reference.hargaEmas)}
              </p>
              <p className="mt-1 text-xs text-navy-muted">Nisab penghasilan: {formatIDR(Math.round((NISAB_EMAS_GRAM * reference.hargaEmas) / 12))} / bulan</p>
            </div>
            <div className="rounded-2xl bg-cream-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">Beras fitrah</p>
              <p className="mt-1 text-lg font-bold text-navy">{FITRAH_BERAS_KG} kg / {FITRAH_BERAS_LITER} liter</p>
              <p className="mt-1 text-xs text-navy-muted">Harga aktif: {formatIDR(reference.hargaBeras)} / kg</p>
            </div>
            <div className="rounded-2xl bg-cream-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-muted">Sumber &amp; pembaruan</p>
              <p className="mt-1 text-sm font-bold text-navy">{OFFICIAL_SOURCE}</p>
              <p className="mt-1 text-xs text-navy-muted">
                {referenceLoading ? 'Memuat tanggal pembaruan...' : formatUpdatedAt(reference.updatedAt)}
              </p>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-sapphire/15 bg-sapphire-soft px-4 py-3 text-xs leading-relaxed text-navy-muted">
            <span className="font-semibold text-navy">Sumber Acuan:</span>{' '}
            {reference.sumberAcuan || OFFICIAL_SOURCE}
            <span className="mx-2 text-slate-400">&bull;</span>
            <span className="font-semibold text-navy">Diperbarui:</span>{' '}
            {reference.updatedAt ? formatUpdatedAt(reference.updatedAt) : 'Belum tersedia'}
          </div>

          <div className="mt-5 rounded-2xl border border-cream-dark p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="font-bold text-navy">Sesuaikan Harga Acuan</h3>
              <p className="mt-1 text-xs leading-relaxed text-navy-muted">
                Perubahan berlaku untuk simulasi lokal dan ikut diverifikasi ke Server Engine saat
                Anda menekan tombol verifikasi.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex min-h-5 items-center justify-between gap-2">
                  <label htmlFor="reference-gold" className="text-sm font-semibold text-navy">
                    Harga emas per gram
                  </label>
                  {customGold && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                      Harga Kustom Pengguna
                    </span>
                  )}
                </div>
                <CurrencyInput
                  id="reference-gold"
                  value={reference.hargaEmas}
                  onChange={(value) => updateReference('hargaEmas', value)}
                  aria-label="Sesuaikan harga emas per gram"
                />
              </div>
              <div>
                <div className="mb-1 flex min-h-5 items-center justify-between gap-2">
                  <label htmlFor="reference-rice" className="text-sm font-semibold text-navy">
                    Harga beras per kilogram
                  </label>
                  {customRice && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                      Harga Kustom Pengguna
                    </span>
                  )}
                </div>
                <CurrencyInput
                  id="reference-rice"
                  value={reference.hargaBeras}
                  onChange={(value) => updateReference('hargaBeras', value)}
                  aria-label="Sesuaikan harga beras per kilogram"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
          <section className="min-w-0 overflow-hidden rounded-3xl border border-cream-dark bg-white shadow-sm">
            <div className="grid grid-cols-3 border-b border-cream-dark bg-cream-soft p-2" role="tablist" aria-label="Jenis kalkulator zakat">
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={activeTab === id}
                  aria-controls={`panel-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs font-bold transition sm:text-sm ${
                    activeTab === id ? 'bg-white text-sapphire shadow-sm' : 'text-navy-muted hover:text-navy'
                  }`}
                >
                  {id === 'penghasilan' && <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  {id === 'maal' && <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  {id === 'fitrah' && <Users className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-7">
              {activeTab === 'penghasilan' && (
                <div id="panel-penghasilan" role="tabpanel" aria-labelledby="tab-penghasilan">
                  <h2 className="text-lg font-bold text-navy">Zakat Penghasilan</h2>
                  <p className="mt-1 text-sm text-navy-muted">
                    Masukkan penghasilan bulanan. Pengeluaran bersifat opsional dan dikurangkan sebelum
                    dibandingkan dengan nisab.
                  </p>
                  <div className="mt-5 space-y-4">
                    <AmountField
                      id="income-salary"
                      label="Gaji / penghasilan utama"
                      value={income.salary}
                      onChange={(value) => setIncome((current) => ({ ...current, salary: value }))}
                    />
                    <AmountField
                      id="income-extra"
                      label="Penghasilan tambahan"
                      value={income.extra}
                      onChange={(value) => setIncome((current) => ({ ...current, extra: value }))}
                    />
                    <AmountField
                      id="income-expenses"
                      label="Pengeluaran opsional"
                      hint="Masukkan 0 jika tidak ingin mengurangkan pengeluaran."
                      value={income.expenses}
                      onChange={(value) => setIncome((current) => ({ ...current, expenses: value }))}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'maal' && (
                <div id="panel-maal" role="tabpanel" aria-labelledby="tab-maal">
                  <h2 className="text-lg font-bold text-navy">Zakat Maal</h2>
                  <p className="mt-1 text-sm text-navy-muted">
                    Jumlahkan harta simpanan, emas/perak, dan investasi; hutang yang jatuh tempo
                mengurangi harta bersih.
                  </p>
                  <div className="mt-5 space-y-4">
                    <AmountField
                      id="maal-savings"
                      label="Tabungan / deposito"
                      value={maal.savings}
                      onChange={(value) => setMaal((current) => ({ ...current, savings: value }))}
                    />
                    <AmountField
                      id="maal-gold"
                      label="Nilai emas / perak"
                      value={maal.goldSilver}
                      onChange={(value) => setMaal((current) => ({ ...current, goldSilver: value }))}
                    />
                    <AmountField
                      id="maal-investment"
                      label="Investasi"
                      value={maal.investment}
                      onChange={(value) => setMaal((current) => ({ ...current, investment: value }))}
                    />
                    <AmountField
                      id="maal-debt"
                      label="Hutang jatuh tempo"
                      value={maal.debt}
                      onChange={(value) => setMaal((current) => ({ ...current, debt: value }))}
                    />
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-cream-dark bg-cream-soft p-4">
                      <input
                        type="checkbox"
                        checked={maal.haul}
                        onChange={(event) => setMaal((current) => ({ ...current, haul: event.target.checked }))}
                        className="mt-0.5 h-4 w-4 accent-sapphire"
                      />
                      <span>
                        <span className="block text-sm font-bold text-navy">Harta telah mencapai haul</span>
                        <span className="mt-1 block text-xs text-navy-muted">Dimiliki dan tersimpan selama 1 tahun hijriah.</span>
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === 'fitrah' && (
                <div id="panel-fitrah" role="tabpanel" aria-labelledby="tab-fitrah">
                  <h2 className="text-lg font-bold text-navy">Zakat Fitrah</h2>
                  <p className="mt-1 text-sm text-navy-muted">
                    Pilih jumlah jiwa dan takaran beras. Nilai uang dihitung dari 2,5 kg beras per
                    jiwa.
                  </p>
                  <div className="mt-5 space-y-5">
                    <div>
                      <span className="block text-sm font-semibold text-navy">Jumlah jiwa</span>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Kurangi jumlah jiwa"
                          onClick={() => setFitrah((current) => ({ ...current, count: Math.max(0, current.count - 1) }))}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cream-dark text-xl font-bold text-navy transition hover:bg-cream-soft"
                        >
                          −
                        </button>
                        <output className="min-w-20 text-center text-2xl font-bold text-navy" aria-live="polite">
                          {fitrah.count}
                        </output>
                        <button
                          type="button"
                          aria-label="Tambah jumlah jiwa"
                          onClick={() => setFitrah((current) => ({ ...current, count: current.count + 1 }))}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cream-dark text-xl font-bold text-navy transition hover:bg-cream-soft"
                        >
                          +
                        </button>
                        <span className="text-sm text-navy-muted">jiwa</span>
                      </div>
                    </div>
                    <fieldset>
                      <legend className="text-sm font-semibold text-navy">Preset takaran beras per jiwa</legend>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        {[
                          { id: 'kg', label: `${FITRAH_BERAS_KG} kg beras` },
                          { id: 'liter', label: `${FITRAH_BERAS_LITER} liter beras` },
                        ].map((preset) => (
                          <label
                            key={preset.id}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                              fitrah.riceType === preset.id
                                ? 'border-sapphire bg-sapphire-soft text-sapphire'
                                : 'border-cream-dark text-navy-muted hover:bg-cream-soft'
                            }`}
                          >
                            <input
                              type="radio"
                              name="fitrah-rice-preset"
                              value={preset.id}
                              checked={fitrah.riceType === preset.id}
                              onChange={() => setFitrah((current) => ({ ...current, riceType: preset.id }))}
                              className="accent-sapphire"
                            />
                            {preset.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div>
                      <div className="mb-1 flex min-h-5 items-center justify-between gap-2">
                        <label htmlFor="fitrah-rice-price" className="text-sm font-semibold text-navy">
                          Harga custom beras (Rp/kg)
                        </label>
                        {customRice && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                            Harga Kustom Pengguna
                          </span>
                        )}
                      </div>
                      <CurrencyInput
                        id="fitrah-rice-price"
                        value={reference.hargaBeras}
                        onChange={(value) => updateReference('hargaBeras', value)}
                        aria-label="Harga custom beras per kilogram"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <aside className="print-break-inside-avoid lg:sticky lg:top-24">
            <section className="rounded-3xl border border-cream-dark bg-white p-5 shadow-lg sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-sapphire">Ringkasan simulasi</p>
                  <h2 className="mt-1 text-lg font-bold text-navy">{result.title}</h2>
                </div>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    result.wajibZakat
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {result.wajibZakat ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                </span>
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-navy-muted">
                Estimasi zakat
              </p>
              <p className="mt-1 break-words text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                {formatIDR(result.nominalZakat)}
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-navy">{result.progressLabel}</span>
                  <span className="font-bold text-sapphire">{progress}%</span>
                </div>
                <div
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={result.progressLabel}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={progress}
                >
                  <div
                    className="h-full rounded-full bg-sapphire transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-navy-muted">
                  {activeTab === 'fitrah'
                    ? `${fitrah.count} jiwa × ${formatIDR(result.nominalPerJiwa)} per jiwa.`
                    : `Dasar perhitungan ${formatIDR(result.dasarPerhitungan)} dari nisab ${formatIDR(result.nisab)}.`}
                </p>
              </div>

              <div className="mt-5 border-t border-cream-dark pt-4">
                <h3 className="text-sm font-bold text-navy">Rincian perhitungan</h3>
                <dl className="mt-2 space-y-2">
                  {result.breakdown.map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-3 text-xs">
                      <dt className="text-navy-muted">{label}</dt>
                      <dd className="text-right font-semibold text-navy">
                        {typeof value === 'number' ? formatIDR(value) : value}
                      </dd>
                    </div>
                  ))}
                  {activeTab !== 'fitrah' && (
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <dt className="text-navy-muted">Kadar zakat</dt>
                      <dd className="font-semibold text-navy">{KADAR_ZAKAT * 100}%</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                <strong>Disclaimer estimasi edukatif:</strong> {DISCLAIMER}
              </div>

              <div className="no-print mt-5 space-y-2">
                <button
                  type="button"
                  onClick={verifyWithServer}
                  disabled={verificationLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sapphire px-4 py-3 text-sm font-bold text-white transition hover:bg-sapphire-dark disabled:cursor-wait disabled:opacity-60"
                >
                  {verificationLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {verificationLoading ? 'Memverifikasi...' : 'Verifikasi via Server Engine'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-cream-dark px-3 py-2.5 text-xs font-bold text-navy transition hover:bg-cream-soft"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Cetak Ringkasan
                  </button>
                  <button
                    type="button"
                    onClick={downloadSummary}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-cream-dark px-3 py-2.5 text-xs font-bold text-navy transition hover:bg-cream-soft"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Unduh .txt
                  </button>
                </div>
              </div>

              {currentVerification && (
                <div
                  className={`mt-4 rounded-xl border p-3 text-xs leading-relaxed ${
                    currentVerification.error
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : currentVerification.matches
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-950'
                  }`}
                  role="status"
                >
                  {currentVerification.error ? (
                    <p className="flex gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{currentVerification.error}</p>
                  ) : (
                    <>
                      <p className="font-bold">
                        {currentVerification.matches
                          ? 'Hasil lokal identik dengan Server Engine.'
                          : 'Hasil lokal berbeda dari Server Engine.'}
                      </p>
                      <p className="mt-1">
                        Lokal: {formatIDR(result.nominalZakat)} · Server:{' '}
                        {formatIDR(currentVerification.serverNominal)}
                      </p>
                      {(customGold || customRice) && (
                        <p className="mt-1">
                          Diverifikasi menggunakan Harga Kustom Pengguna.
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </BaseContainer>
  );
}
