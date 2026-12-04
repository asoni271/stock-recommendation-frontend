import type { AuthTokenPayload } from '@/core/auth/authStorage';

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export type AuthResponse = AuthTokenPayload;

export interface SignupFormValues {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  confirmPassword: string;
}
