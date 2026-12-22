const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatIDR(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return idrFormatter.format(0);
  return idrFormatter.format(Math.round(numeric));
}
