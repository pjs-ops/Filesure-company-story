export type DisplayUnit = 'lakhs' | 'crores';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatIsoDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Unknown date';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11) return isoDate;
  return `${String(day).padStart(2, '0')} ${MONTHS[monthIdx]} ${year}`;
}

export function inrToDisplayValue(amountInr: number, unit: DisplayUnit): number {
  return unit === 'crores' ? amountInr / 10_000_000 : amountInr / 100_000;
}

export function formatInrAmount(
  amountInr: number | null | undefined,
  unit: DisplayUnit,
  options?: { showUnit?: boolean; decimals?: number }
): string {
  if (amountInr === null || amountInr === undefined || !Number.isFinite(amountInr)) {
    return '—';
  }
  const showUnit = options?.showUnit ?? true;
  const decimals = options?.decimals ?? 2;
  const value = inrToDisplayValue(amountInr, unit);
  const absFormatted = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = value < 0 ? '−' : '';
  const suffix = showUnit ? (unit === 'crores' ? ' Cr' : ' L') : '';
  return `${sign}₹${absFormatted}${suffix}`;
}

export function formatExactInr(amountInr: number | null | undefined): string {
  if (amountInr === null || amountInr === undefined || !Number.isFinite(amountInr)) {
    return '—';
  }
  const sign = amountInr < 0 ? '−' : '';
  const formatted = Math.abs(amountInr).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  });
  return `${sign}₹${formatted}`;
}

export function formatPercent(
  value: number | null | undefined,
  options?: { signed?: boolean; decimals?: number }
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }
  const decimals = options?.decimals ?? 1;
  const signed = options?.signed ?? false;
  const prefix = signed && value > 0 ? '+' : value < 0 ? '−' : '';
  return `${prefix}${Math.abs(value).toFixed(decimals)}%`;
}
