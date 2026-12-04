export interface AuthTokenPayload {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInSeconds: number;
  username: string;
  roles: string[];
}

export interface AuthSession extends AuthTokenPayload {
  expiresAt: number;
}

const STORAGE_KEY = 'equipulse.auth.session';

type SessionListener = (session: AuthSession | null) => void;
const listeners = new Set<SessionListener>();

const notifyListeners = (session: AuthSession | null): void => {
  listeners.forEach((listener) => listener(session));
};

const isValidSession = (candidate: unknown): candidate is AuthSession => {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const obj = candidate as Partial<AuthSession>;
  return (
    typeof obj.accessToken === 'string' &&
    obj.accessToken.length > 0 &&
    typeof obj.refreshToken === 'string' &&
    obj.refreshToken.length > 0 &&
    typeof obj.username === 'string' &&
    Array.isArray(obj.roles) &&
    typeof obj.expiresAt === 'number'
  );
};

export const authStorage = {
  getSession(): AuthSession | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (!isValidSession(parsed)) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  getAccessToken(): string | null {
    return this.getSession()?.accessToken ?? null;
  },

  getRefreshToken(): string | null {
    return this.getSession()?.refreshToken ?? null;
  },

  isAccessTokenExpired(skewMs = 15_000): boolean {
    const session = this.getSession();
    if (!session) {
      return true;
    }
    return Date.now() + skewMs >= session.expiresAt;
  },

  setSession(payload: AuthTokenPayload): AuthSession {
    const session: AuthSession = {
      ...payload,
      expiresAt: Date.now() + payload.expiresInSeconds * 1000,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    notifyListeners(session);
    return session;
  },

  clearSession(): void {
    window.localStorage.removeItem(STORAGE_KEY);
    notifyListeners(null);
  },

  subscribe(listener: SessionListener): () => void {
    listeners.add(listener);

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        listener(this.getSession());
      }
    };
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', handleStorageEvent);
    };
  },
};
