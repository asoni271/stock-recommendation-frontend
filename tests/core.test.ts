import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, getErrorMessage, isApiError } from '../src/core/api/types.ts';
import { authStorage } from '../src/core/auth/authStorage.ts';
import {
  formatMarketCap,
  formatPrice,
  formatSignedPercent,
  formatVolume,
} from '../src/shared/utils/formatters.ts';
import { generateUuid, isValidUuid } from '../src/shared/utils/uuid.ts';
import {
  clampTopN,
  computeScoreBarPercent,
} from '../src/features/recommendations/utils/recommendationHelpers.ts';

const createMockWindow = () => {
  const store = new Map<string, string>();
  const target = new EventTarget();
  return {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
  };
};

describe('authStorage', () => {
  beforeEach(() => {
    Object.assign(globalThis, { window: createMockWindow() });
  });

  it('persists, reads, checks expiry, and clears session', () => {
    assert.equal(authStorage.getSession(), null);
    assert.equal(authStorage.isAccessTokenExpired(), true);

    const saved = authStorage.setSession({
      accessToken: 'jwt-access',
      refreshToken: 'opaque-refresh',
      tokenType: 'Bearer',
      expiresInSeconds: 900,
      username: 'investor1',
      roles: ['ROLE_USER'],
    });

    assert.equal(saved.username, 'investor1');
    assert.equal(authStorage.getAccessToken(), 'jwt-access');
    assert.equal(authStorage.getRefreshToken(), 'opaque-refresh');
    assert.equal(authStorage.isAccessTokenExpired(), false);

    authStorage.clearSession();
    assert.equal(authStorage.getSession(), null);
    assert.equal(authStorage.getAccessToken(), null);
  });

  it('notifies subscribers on session updates', () => {
    const events: Array<string | null> = [];
    const unsubscribe = authStorage.subscribe((session) => {
      events.push(session?.username ?? null);
    });

    authStorage.setSession({
      accessToken: 'a1',
      refreshToken: 'r1',
      tokenType: 'Bearer',
      expiresInSeconds: 60,
      username: 'alice',
      roles: ['ROLE_USER'],
    });
    authStorage.clearSession();
    unsubscribe();

    assert.deepEqual(events, ['alice', null]);
  });
});

describe('ApiError helpers', () => {
  it('identifies ApiError and extracts message', () => {
    const err = new ApiError({
      status: 409,
      code: 'SRP_409_WATCHLIST_EXISTS',
      message: 'Watchlist already exists',
    });
    assert.equal(isApiError(err), true);
    assert.equal(getErrorMessage(err), 'Watchlist already exists');
    assert.equal(getErrorMessage('unknown', 'Fallback'), 'Fallback');
  });
});

describe('formatters and uuid', () => {
  it('formats prices and market caps by exchange', () => {
    assert.equal(formatPrice(1425.5, 'NSE'), '₹1,425.50');
    assert.equal(formatPrice(215.25, 'NASDAQ'), '$215.25');
    assert.equal(formatPrice(null, 'NSE'), '—');
    assert.equal(formatMarketCap(2_500_000_000_000, 'NASDAQ'), '$2.50T');
    assert.equal(formatSignedPercent(1.234), '+1.23%');
    assert.equal(formatVolume(1_500_000), '1.5M');
  });

  it('generates valid v4 UUIDs', () => {
    const id = generateUuid();
    assert.equal(isValidUuid(id), true);
    assert.equal(isValidUuid('not-a-uuid'), false);
  });
});

describe('recommendationHelpers', () => {
  it('clamps topN within backend bounds (1..50)', () => {
    assert.equal(clampTopN(0), 1);
    assert.equal(clampTopN(-5), 1);
    assert.equal(clampTopN(12.8), 12);
    assert.equal(clampTopN(99), 50);
    assert.equal(clampTopN(Number.NaN), 5);
  });

  it('computes score bar percentages for normalized and unnormalized scores', () => {
    assert.equal(computeScoreBarPercent(0, 1), 0);
    assert.equal(computeScoreBarPercent(0.82, 0.82), 82);
    assert.equal(computeScoreBarPercent(0.01, 0.9), 6);
    assert.equal(computeScoreBarPercent(2.5, 5), 50);
  });
});
