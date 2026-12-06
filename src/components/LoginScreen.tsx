import React, { useState } from 'react';
import type { AuthMode } from '../types/khataflow';

interface LoginScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignIn: (email: string, keep7Days: boolean) => void;
  onCreateAccount: (name: string, email: string) => void;
  onOAuthSignIn: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onSignIn,
  onCreateAccount,
  onOAuthSignIn,
}) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const [loginEmail, setLoginEmail] = useState('rohan.deshmukh@khataflow.in');
  const [loginPassword, setLoginPassword] = useState('••••••••••••');
  const [keepSession, setKeepSession] = useState(true);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('rohan.deshmukh@khataflow.in');
  const [resetPassword, setResetPassword] = useState('');

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStatusMessage(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('Authenticated via JWT session. Opening Overview…');
    setIsPending(true);
    window.setTimeout(() => {
      onSignIn(loginEmail, keepSession);
    }, 450);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('Account created via JWT. Opening Overview…');
    setIsPending(true);
    window.setTimeout(() => {
      onCreateAccount(signupName, signupEmail);
    }, 450);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('Password updated & old JWTs revoked.');
    setResetPassword('');
  };

  const handleOAuthClick = () => {
    setStatusMessage('Starting Google OAuth2 sign-in…');
    setIsPending(true);
    window.setTimeout(() => {
      onOAuthSignIn();
    }, 450);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-center relative px-4 py-8 sm:px-6 lg:px-10">
      {/* Subtle Theme Switch */}
      <div className="fixed top-4 right-4 z-20">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-[6px] bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {theme === 'light' ? 'dark_mode' : 'light_mode'}
          </span>
          <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>

      <main className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Desktop Editorial Context Column */}
        <section
          aria-label="KhataFlow capabilities"
          className="hidden lg:flex lg:col-span-6 flex-col gap-6 pr-4"
        >
          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-wide text-primary">
              Personal Finance &amp; Wealth Ledger
            </span>
            <h2 className="font-headline text-[36px] leading-[44px] tracking-[-0.5px] font-bold text-on-surface text-balance">
              Every rupee accounted for across spend, SIPs, loans, and renewals.
            </h2>
            <p className="text-[15px] leading-[24px] text-on-surface-variant max-w-lg">
              KhataFlow keeps daily UPI expenses, mutual fund mandates, home and vehicle EMIs, and
              annual policy renewals inside one uncluttered ledger.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Daily Spend</span>
              <span className="font-mono text-[20px] font-bold text-on-surface tabular-nums">
                ₹48,320
              </span>
              <span className="text-xs text-on-surface-variant">
                UPI · Card · Bank tracking
              </span>
            </div>

            <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">SIP Portfolio</span>
              <span className="font-mono text-[20px] font-bold text-secondary tabular-nums">
                ₹16.17 L
              </span>
              <span className="text-xs text-on-surface-variant">
                4 folios · 17.6% avg XIRR
              </span>
            </div>

            <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Active Loans</span>
              <span className="font-mono text-[20px] font-bold text-on-surface tabular-nums">
                ₹8.73 L
              </span>
              <span className="text-xs text-on-surface-variant">
                Home &amp; Car EMIs on schedule
              </span>
            </div>

            <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Renewal Radar</span>
              <span className="font-mono text-[20px] font-bold text-tertiary tabular-nums">
                4 Active
              </span>
              <span className="text-xs text-on-surface-variant">
                Insurance, fiber &amp; cloud bills
              </span>
            </div>
          </div>
        </section>

        {/* Stitch Auth Column */}
        <div className="lg:col-span-6 w-full max-w-[420px] mx-auto flex flex-col gap-6">
          {/* Brand Header */}
          <header className="flex flex-col items-center text-center gap-1.5">
            <div className="w-10 h-10 rounded-[6px] bg-primary text-on-primary flex items-center justify-center mb-1">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                account_balance_wallet
              </span>
            </div>
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold text-on-surface text-balance">
              Sign in to KhataFlow
            </h1>
            <p className="font-body text-[12px] leading-[16px] text-on-surface-variant text-pretty">
              Track daily spend, SIPs, loans, and renewals.
            </p>
          </header>

          {/* Auth Card */}
          <section
            aria-label="Authentication form"
            className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-4"
          >
            {/* Auth Mode Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-3 border-b border-outline-variant"
            >
              {(
                [
                  { id: 'signin', label: 'Sign in' },
                  { id: 'signup', label: 'Create' },
                  { id: 'reset', label: 'Reset' },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => switchMode(tab.id)}
                    className={`min-h-[40px] pb-2 border-b-2 font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-primary text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* OAuth2 Provider */}
            <button
              type="button"
              disabled={isPending}
              onClick={handleOAuthClick}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] bg-surface-container-lowest text-on-surface border border-outline-variant px-4 py-2 transition-colors hover:bg-surface-container-low disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                verified_user
              </span>
              <span className="font-label text-[14px] leading-[20px] font-semibold">
                Continue with Google (OAuth2)
              </span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-outline-variant" />
              <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
                or email &amp; JWT
              </span>
              <div className="h-px flex-1 bg-outline-variant" />
            </div>

            {/* Panel: Sign in */}
            {mode === 'signin' && (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Password
                  </span>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant pl-4 pr-11 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-on-surface-variant hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={keepSession}
                    onChange={(e) => setKeepSession(e.target.checked)}
                    className="w-4 h-4 rounded-[4px] border-outline-variant accent-primary text-primary focus:ring-primary"
                  />
                  <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
                    Keep JWT session active (7 days)
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] bg-primary text-on-primary px-4 py-2 transition-colors hover:bg-primary-container disabled:opacity-60 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    lock
                  </span>
                  <span className="font-label text-[14px] leading-[20px] font-semibold">
                    Sign in
                  </span>
                </button>
              </form>
            )}

            {/* Panel: Create account */}
            {mode === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Full name
                  </span>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Rohan Deshmukh"
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] bg-primary text-on-primary px-4 py-2 transition-colors hover:bg-primary-container disabled:opacity-60 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-[14px] leading-[20px] font-semibold">
                    Create account
                  </span>
                </button>
              </form>
            )}

            {/* Panel: Reset */}
            {mode === 'reset' && (
              <form onSubmit={handleResetSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    Registered email
                  </span>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface">
                    New password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-4 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] bg-primary text-on-primary px-4 py-2 transition-colors hover:bg-primary-container whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    lock_reset
                  </span>
                  <span className="font-label text-[14px] leading-[20px] font-semibold">
                    Reset password
                  </span>
                </button>
              </form>
            )}

            {statusMessage && (
              <p
                role="status"
                className="rounded-[6px] bg-secondary-container text-on-secondary-container px-3 py-2 font-body text-[12px] leading-[16px]"
              >
                {statusMessage}
              </p>
            )}

            <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true">
                  shield_lock
                </span>
                <span className="font-body text-[12px] leading-[16px]">JWT &amp; OAuth2</span>
              </div>
              <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
                Spring Boot + MySQL
              </span>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
};
