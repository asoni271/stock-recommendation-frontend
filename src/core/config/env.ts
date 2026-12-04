const normalizeBaseUrl = (url: string): string => url.replace(/\/+$/, '');

export const env = {
  apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  appName: import.meta.env.VITE_APP_NAME || 'EquiPulse',
} as const;
