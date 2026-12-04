import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { refreshAccessTokenSingleFlight } from '@/core/api/httpClient';
import { AuthContext, type AuthContextValue } from '@/core/auth/AuthContext';
import { authStorage, type AuthSession } from '@/core/auth/authStorage';
import { authApi } from '@/features/auth/api/authApi';
import type { LoginRequest } from '@/features/auth/types/auth.types';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AuthSession | null>(() =>
    authStorage.getSession(),
  );
  const [isInitializing, setIsInitializing] = useState<boolean>(() => {
    const existing = authStorage.getSession();
    return Boolean(existing && authStorage.isAccessTokenExpired());
  });

  useEffect(() => {
    const unsubscribe = authStorage.subscribe((nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        queryClient.clear();
      }
    });
    return unsubscribe;
  }, [queryClient]);

  useEffect(() => {
    let active = true;
    const bootstrapSession = async () => {
      const current = authStorage.getSession();
      if (!current) {
        if (active) setIsInitializing(false);
        return;
      }

      if (authStorage.isAccessTokenExpired()) {
        try {
          await refreshAccessTokenSingleFlight();
        } catch {
          authStorage.clearSession();
        }
      }

      if (active) {
        setSession(authStorage.getSession());
        setIsInitializing(false);
      }
    };

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginRequest): Promise<AuthSession> => {
    const response = await authApi.login({
      usernameOrEmail: credentials.usernameOrEmail.trim(),
      password: credentials.password,
    });
    const nextSession = authStorage.setSession(response);
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = authStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout({ refreshToken });
      }
    } catch {
      // Clear local session even if backend token revocation fails (e.g. already expired)
    } finally {
      authStorage.clearSession();
      queryClient.clear();
      setSession(null);
    }
  }, [queryClient]);

  const roles = useMemo(() => session?.roles ?? [], [session]);

  const hasRole = useCallback(
    (role: string): boolean => roles.includes(role),
    [roles],
  );

  const hasAnyRole = useCallback(
    (requiredRoles: readonly string[]): boolean =>
      requiredRoles.some((role) => roles.includes(role)),
    [roles],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session?.accessToken),
      isInitializing,
      username: session?.username ?? null,
      roles,
      hasRole,
      hasAnyRole,
      login,
      logout,
    }),
    [session, isInitializing, roles, hasRole, hasAnyRole, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
