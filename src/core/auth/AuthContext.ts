import { createContext } from 'react';
import type { AuthSession } from '@/core/auth/authStorage';
import type { LoginRequest } from '@/features/auth/types/auth.types';

export interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  username: string | null;
  roles: string[];
  hasRole: (role: string) => boolean;
  hasAnyRole: (requiredRoles: readonly string[]) => boolean;
  login: (credentials: LoginRequest) => Promise<AuthSession>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
