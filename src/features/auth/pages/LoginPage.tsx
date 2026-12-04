import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, LogIn, TrendingUp, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { getErrorMessage, isApiError } from '@/core/api/types';
import { useAuth } from '@/core/auth/useAuth';

const resolveRedirectTarget = (raw: string | null): string => {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/stocks';
  }
  return raw;
};

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!usernameOrEmail.trim()) {
      nextErrors.usernameOrEmail = 'Username or email is required.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await login({ usernameOrEmail, password });
      showToast({
        variant: 'success',
        title: `Welcome back, ${session.username}`,
        description: 'Your session is active.',
      });
      navigate(resolveRedirectTarget(searchParams.get('redirect')), { replace: true });
    } catch (error) {
      if (isApiError(error) && error.validationErrors.length > 0) {
        const mapped: Record<string, string> = {};
        for (const err of error.validationErrors) {
          mapped[err.field] = err.message;
        }
        setFieldErrors(mapped);
      }
      setFormError(getErrorMessage(error, 'Unable to sign in with these credentials.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__brand">
          <div className="brand-mark">
            <TrendingUp size={20} aria-hidden="true" />
          </div>
          <div>
            <h1 className="auth-card__title">Sign in to EquiPulse</h1>
            <p className="auth-card__subtitle">
              Access watchlists, live stock telemetry, and personalized signals.
            </p>
          </div>
        </div>

        {formError ? (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-identifier" className="field__label">
              Username or Email
            </label>
            <input
              id="login-identifier"
              name="usernameOrEmail"
              type="text"
              autoComplete="username"
              className={`input ${fieldErrors.usernameOrEmail ? 'input--error' : ''}`}
              placeholder="trader@example.com or username"
              value={usernameOrEmail}
              onChange={(e) => {
                setUsernameOrEmail(e.target.value);
                setFieldErrors((prev) => ({ ...prev, usernameOrEmail: '' }));
              }}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.usernameOrEmail ? (
              <span className="field__error">{fieldErrors.usernameOrEmail}</span>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="login-password" className="field__label">
              Password
            </label>
            <div className="input-with-action">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className={`input ${fieldErrors.password ? 'input--error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                }}
                disabled={isSubmitting}
                required
              />
              <button
                type="button"
                className="input-action-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password ? (
              <span className="field__error">{fieldErrors.password}</span>
            ) : null}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={isSubmitting}
          >
            <LogIn size={16} aria-hidden="true" />
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-card__footer">
          <Lock size={14} aria-hidden="true" />
          <span>Protected by JWT Bearer authentication &amp; token rotation</span>
        </div>

        <p className="auth-card__switch">
          Need an account? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
