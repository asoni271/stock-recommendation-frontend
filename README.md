# EquiPulse — Stock Recommendation Platform Frontend

React + TypeScript + Vite frontend integrated with `stock-recommendation-backend`.

## Architecture

- `src/core/api/`: Axios instance (`httpClient.ts`) with JWT Bearer request interceptor, single-flight 401 refresh-token rotation response interceptor, and normalized `ApiError` / `ApiResponse<T>` / `PageResponse<T>` types.
- `src/core/auth/`: Persistent `authStorage` with cross-tab synchronization and `AuthProvider` (`login`, `logout`, silent token refresh on startup, role checks).
- `src/app/router/`: `AppRouter`, `ProtectedRoute` (authentication + optional `requiredRoles`), and `GuestRoute`.
- `src/features/auth/`: Login (`/login`) and Signup (`/signup` — client-validated form; notes that backend registration is not yet exposed).
- `src/features/stocks/`: Paginated stock discovery, search, exchange/sector filtering, sorting, stock detail view with quote & metadata, and quick watchlist tracking.
- `src/features/recommendations/`: Protected personalized recommendations (`GET /api/v1/recommendations?topN=5`) enriched with stock master metadata and direct watchlist actions.
- `src/features/watchlists/`: Protected master-detail watchlist manager (`GET/POST /api/v1/watchlists`, `GET /api/v1/watchlists/{id}`, `POST/DELETE /api/v1/watchlists/{id}/stocks/{stockId}`).
- `src/features/activity/`: Automatic telemetry (`STOCK_VIEWED`, `STOCK_SEARCHED`) and protected session telemetry console (`POST /api/v1/activities` with UUID `eventId` idempotency).

## Local Development

1. Start the Spring Boot backend on `http://localhost:8080`.
2. Copy `.env.example` to `.env` if you need to customize `VITE_API_BASE_URL` (defaults to `/api/v1` via Vite's dev proxy in `vite.config.ts`).
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Verify lint, type-check, and production build:
   ```bash
   npm run lint
   npm run build
   ```
