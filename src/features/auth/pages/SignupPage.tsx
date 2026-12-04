import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Info, TrendingUp, UserPlus } from 'lucide-react';
import type { SignupFormValues } from '@/features/auth/types/auth.types';

const INITIAL_FORM: SignupFormValues = {
  username: '',
  email: '',
  firstName: '',
  lastName: '',
  password: '',
  confirmPassword: '',
};

export function SignupPage() {
  const [form, setForm] = useState<SignupFormValues>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof SignupFormValues, string>>>({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const updateField = (key: keyof SignupFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setSubmittedNotice(false);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof SignupFormValues, string>> = {};
    const username = form.username.trim();
    const email = form.email.trim();

    if (!username) {
      errors.username = 'Username is required.';
    } else if (username.length < 3 || username.length > 50) {
      errors.username = 'Username must be between 3 and 50 characters.';
    }

    if (!email) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (form.firstName.trim().length > 100) {
      errors.firstName = 'First name must not exceed 100 characters.';
    }
    if (form.lastName.trim().length > 100) {
      errors.lastName = 'Last name must not exceed 100 characters.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    setSubmittedNotice(true);
  };

  return (
    <div className="auth-layout">
      <div className="auth-card auth-card--wide">
        <div className="auth-card__brand">
          <div className="brand-mark">
            <TrendingUp size={20} aria-hidden="true" />
          </div>
          <div>
            <h1 className="auth-card__title">Create an EquiPulse account</h1>
            <p className="auth-card__subtitle">
              Set up your investor profile to track stocks and manage watchlists.
            </p>
          </div>
        </div>

        <div className="alert alert--info" role="note">
          <Info size={16} aria-hidden="true" />
          <div>
            <strong>Backend registration pending:</strong> Currently{' '}
            <code>AuthController</code> exposes <code>POST /api/v1/auth/login</code>,{' '}
            <code>/refresh</code>, and <code>/logout</code>. Self-service{' '}
            <code>POST /api/v1/auth/signup</code> is not yet implemented on the backend.
          </div>
        </div>

        {submittedNotice ? (
          <div className="alert alert--warning" role="status">
            <Info size={16} aria-hidden="true" />
            <span>
              Form validation passed, but account creation cannot be completed until the
              backend registration endpoint is added. Please sign in with an existing account.
            </span>
          </div>
        ) : null}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="signup-first-name" className="field__label">
                First Name
              </label>
              <input
                id="signup-first-name"
                type="text"
                autoComplete="given-name"
                className={`input ${fieldErrors.firstName ? 'input--error' : ''}`}
                placeholder="Jane"
                value={form.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
              />
              {fieldErrors.firstName ? (
                <span className="field__error">{fieldErrors.firstName}</span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="signup-last-name" className="field__label">
                Last Name
              </label>
              <input
                id="signup-last-name"
                type="text"
                autoComplete="family-name"
                className={`input ${fieldErrors.lastName ? 'input--error' : ''}`}
                placeholder="Doe"
                value={form.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
              />
              {fieldErrors.lastName ? (
                <span className="field__error">{fieldErrors.lastName}</span>
              ) : null}
            </div>
          </div>

          <div className="field">
            <label htmlFor="signup-username" className="field__label">
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              className={`input ${fieldErrors.username ? 'input--error' : ''}`}
              placeholder="janedoe"
              value={form.username}
              onChange={(e) => updateField('username', e.target.value)}
              required
            />
            {fieldErrors.username ? (
              <span className="field__error">{fieldErrors.username}</span>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="signup-email" className="field__label">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              className={`input ${fieldErrors.email ? 'input--error' : ''}`}
              placeholder="jane.doe@example.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              required
            />
            {fieldErrors.email ? (
              <span className="field__error">{fieldErrors.email}</span>
            ) : null}
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="signup-password" className="field__label">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                className={`input ${fieldErrors.password ? 'input--error' : ''}`}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                required
              />
              {fieldErrors.password ? (
                <span className="field__error">{fieldErrors.password}</span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="signup-confirm-password" className="field__label">
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type="password"
                autoComplete="new-password"
                className={`input ${fieldErrors.confirmPassword ? 'input--error' : ''}`}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                required
              />
              {fieldErrors.confirmPassword ? (
                <span className="field__error">{fieldErrors.confirmPassword}</span>
              ) : null}
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--full">
            <UserPlus size={16} aria-hidden="true" />
            Validate Registration Form
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
