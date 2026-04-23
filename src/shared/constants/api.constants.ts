export const API_BASE_URL = 'https://api.revolutiva.com/v1';
export const API_TIMEOUT_MS = 10_000;

export const ENDPOINTS = {
  PAYINS: '/payins',
  PAYIN_BY_ID: (id: string) => `/payins/${id}`,
} as const;
