import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bookmark,
  Bot,
  LineChart,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { useAuth } from '@/core/auth/useAuth';
import { activitySessionLedger } from '@/features/activity/hooks/useActivityTracker';
import { FloatingChatWidget } from '@/features/chat/components/FloatingChatWidget';
import { Badge } from '@/shared/components/Badge';

export function AppShell() {
  const { isAuthenticated, username, roles, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    activitySessionLedger.clear();
    setIsLoggingOut(false);
    setMobileOpen(false);
    showToast({
      variant: 'info',
      title: 'Signed out',
      description: 'Your refresh token has been revoked.',
    });
    navigate('/login');
  };

  const navItems = [
    { to: '/stocks', label: 'Stocks', icon: LineChart, protected: false },
    {
      to: '/recommendations',
      label: 'Recommendations',
      icon: Sparkles,
      protected: true,
    },
    { to: '/watchlists', label: 'Watchlists', icon: Bookmark, protected: true },
    { to: '/activity', label: 'Activity', icon: Activity, protected: true },
    { to: '/chat', label: 'AI Assistant', icon: Bot, protected: true },
  ];

  const isAdmin = roles.includes('ROLE_ADMIN');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="topbar__left">
            <Link to="/stocks" className="brand-link">
              <span className="brand-mark brand-mark--sm">
                <TrendingUp size={16} aria-hidden="true" />
              </span>
              <span className="brand-name">EquiPulse</span>
            </Link>

            <nav className="nav-links" aria-label="Primary navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="topbar__right">
            {isAuthenticated ? (
              <div className="user-menu">
                <div className="user-pill">
                  <span className="user-pill__name">{username}</span>
                  {isAdmin ? (
                    <Badge tone="warning">
                      <ShieldCheck size={11} aria-hidden="true" />
                      Admin
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Member</Badge>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void handleLogout()}
                  disabled={isLoggingOut}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </div>
            ) : (
              <div className="auth-nav-actions">
                <Link to="/login" className="btn btn--ghost btn--sm">
                  <LogIn size={15} aria-hidden="true" />
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn--primary btn--sm">
                  <UserPlus size={15} aria-hidden="true" />
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              className="btn btn--ghost btn--icon mobile-menu-btn"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="mobile-drawer">
            <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="mobile-drawer__footer">
              {isAuthenticated ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--full"
                  onClick={() => void handleLogout()}
                  disabled={isLoggingOut}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign out ({username})
                </button>
              ) : (
                <div className="mobile-drawer__auth">
                  <Link
                    to="/login"
                    className="btn btn--secondary"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="btn btn--primary"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main className="app-main">
        <Outlet />
      </main>
      <FloatingChatWidget />
    </div>
  );
}
