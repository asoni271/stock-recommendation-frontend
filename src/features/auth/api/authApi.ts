import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient, unwrapResponse } from '@/core/api/httpClient';
import type { ApiResponse } from '@/core/api/types';
import type {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
} from '@/features/auth/types/auth.types';

export const authApi = {
  login(payload: LoginRequest): Promise<AuthResponse> {
    return unwrapResponse(
      httpClient.post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.LOGIN, payload, {
        skipAuth: true,
      }),
    );
  },

  refresh(payload: RefreshTokenRequest): Promise<AuthResponse> {
    return unwrapResponse(
      httpClient.post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.REFRESH, payload, {
        skipAuth: true,
      }),
    );
  },

  logout(payload: RefreshTokenRequest): Promise<void> {
    return unwrapResponse(
      httpClient.post<ApiResponse<void>>(API_ENDPOINTS.AUTH.LOGOUT, payload, {
        skipAuth: true,
      }),
    );
  },
};
