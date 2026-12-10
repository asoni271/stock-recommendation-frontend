import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { GuestRoute } from '@/app/router/GuestRoute';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { ActivityPage } from '@/features/activity/pages/ActivityPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { SignupPage } from '@/features/auth/pages/SignupPage';
import { ChatPage } from '@/features/chat/pages/ChatPage';
import { RecommendationsPage } from '@/features/recommendations/pages/RecommendationsPage';
import { StockDetailPage } from '@/features/stocks/pages/StockDetailPage';
import { StocksPage } from '@/features/stocks/pages/StocksPage';
import { WatchlistsPage } from '@/features/watchlists/pages/WatchlistsPage';
import { AppShell } from '@/shared/components/AppShell';

function NotFoundPage() {
  return (
    <div className="page-container">
      <div className="state-card">
        <Compass size={32} className="state-card__icon" aria-hidden="true" />
        <h1 className="state-card__title">Page Not Found</h1>
        <p className="state-card__message">
          The page you requested does not exist or has moved.
        </p>
        <Link to="/stocks" className="btn btn--primary">
          Explore Stocks
        </Link>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/stocks" replace />} />
        <Route path="/stocks" element={<StocksPage />} />
        <Route path="/stocks/:id" element={<StockDetailPage />} />

        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <RecommendationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/watchlists"
          element={
            <ProtectedRoute>
              <WatchlistsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activity"
          element={
            <ProtectedRoute>
              <ActivityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestRoute>
              <SignupPage />
            </GuestRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
