import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import { ApiError, type ApiResponse } from '@/core/api/types';
import { authStorage, type AuthTokenPayload } from '@/core/auth/authStorage';
import { env } from '@/core/config/env';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuth?: boolean;
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
  }
}

const AUTH_BYPASS_PATHS: readonly string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
];

const isAuthBypassRequest = (url?: string): boolean => {
  if (!url) {
    return false;
  }
  return AUTH_BYPASS_PATHS.some((path) => url.includes(path));
};

export const normalizeAxiosError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiResponse<unknown>>;
    const responseData = axiosErr.response?.data;
    const status = axiosErr.response?.status ?? 0;

    if (!axiosErr.response) {
      return new ApiError({
        status: 0,
        code: 'NETWORK_ERROR',
        message:
          axiosErr.code === 'ECONNABORTED'
            ? 'Request timed out. Please verify the backend server is running.'
            : 'Unable to reach the server. Please check your connection or backend status.',
        isNetworkError: true,
      });
    }

    if (responseData && typeof responseData === 'object') {
      return new ApiError({
        status: responseData.status ?? status,
        code: responseData.error?.code ?? `HTTP_${status}`,
        message: responseData.message || axiosErr.message || 'Request failed',
        path: responseData.error?.path,
        validationErrors: responseData.error?.validationErrors,
        metadata: responseData.error?.metadata,
      });
    }

    return new ApiError({
      status,
      code: `HTTP_${status}`,
      message: axiosErr.message || `Request failed with status ${status}`,
    });
  }

  return new ApiError({
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred',
  });
};

// Dedicated client without auth refresh interceptors to avoid recursive 401 loops
const refreshHttpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let activeRefreshPromise: Promise<string> | null = null;

export const refreshAccessTokenSingleFlight = async (): Promise<string> => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  const currentRefreshToken = authStorage.getRefreshToken();
  if (!currentRefreshToken) {
    authStorage.clearSession();
    throw new ApiError({
      status: 401,
      code: 'SRP_401_UNAUTHORIZED',
      message: 'Session expired. Please sign in again.',
    });
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await refreshHttpClient.post<ApiResponse<AuthTokenPayload>>(
        API_ENDPOINTS.AUTH.REFRESH,
        { refreshToken: currentRefreshToken },
      );
      const nextSession = authStorage.setSession(response.data.data);
      return nextSession.accessToken;
    } catch (error) {
      authStorage.clearSession();
      throw normalizeAxiosError(error);
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
};

export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const requestConfig = config as RetryableRequestConfig;
    if (requestConfig.skipAuth || isAuthBypassRequest(requestConfig.url)) {
      return requestConfig;
    }

    const session = authStorage.getSession();
    if (!session) {
      return requestConfig;
    }

    // Proactively refresh slightly before JWT expiry when a refresh token is available
    let accessToken = session.accessToken;
    if (authStorage.isAccessTokenExpired()) {
      try {
        accessToken = await refreshAccessTokenSingleFlight();
      } catch {
        return requestConfig;
      }
    }

    requestConfig.headers.set('Authorization', `Bearer ${accessToken}`);
    return requestConfig;
  },
  (error) => Promise.reject(normalizeAxiosError(error)),
);

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(normalizeAxiosError(error));
    }

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.skipAuth &&
      !isAuthBypassRequest(originalRequest.url) &&
      authStorage.getRefreshToken()
    ) {
      originalRequest._retry = true;
      try {
        const refreshedAccessToken = await refreshAccessTokenSingleFlight();
        originalRequest.headers.set('Authorization', `Bearer ${refreshedAccessToken}`);
        return httpClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(normalizeAxiosError(refreshError));
      }
    }

    return Promise.reject(normalizeAxiosError(error));
  },
);

export const unwrapResponse = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
): Promise<T> => {
  const response = await request;
  return response.data.data;
};
