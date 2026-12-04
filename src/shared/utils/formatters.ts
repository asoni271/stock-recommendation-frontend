const INDIAN_EXCHANGES = new Set(['NSE', 'BSE']);
const US_EXCHANGES = new Set(['NASDAQ', 'NYSE', 'AMEX']);

export const getCurrencySymbol = (exchangeCode?: string | null): string => {
  if (!exchangeCode) return '';
  const upper = exchangeCode.toUpperCase();
  if (INDIAN_EXCHANGES.has(upper)) return '₹';
  if (US_EXCHANGES.has(upper)) return '$';
  return '';
};

export const formatPrice = (
  value?: number | null,
  exchangeCode?: string | null,
): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  const symbol = getCurrencySymbol(exchangeCode);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return symbol ? `${symbol}${formatted}` : formatted;
};

export const formatSignedPercent = (value?: number | null): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

export const formatMarketCap = (
  value?: number | null,
  exchangeCode?: string | null,
): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  const symbol = getCurrencySymbol(exchangeCode);
  const abs = Math.abs(value);
  let scaled: string;
  if (abs >= 1e12) {
    scaled = `${(value / 1e12).toFixed(2)}T`;
  } else if (abs >= 1e9) {
    scaled = `${(value / 1e9).toFixed(2)}B`;
  } else if (abs >= 1e6) {
    scaled = `${(value / 1e6).toFixed(2)}M`;
  } else {
    scaled = new Intl.NumberFormat('en-US').format(value);
  }
  return symbol ? `${symbol}${scaled}` : scaled;
};

export const formatVolume = (value?: number | null): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat('en-US', {
    notation: value >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatDateTime = (iso?: string | null): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};
