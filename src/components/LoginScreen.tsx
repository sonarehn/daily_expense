import React, { useState } from 'react';

interface LoginScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOAuthSignIn: () => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onOAuthSignIn,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const handleOAuthClick = async () => {
    setErrorMessage(null);
    setStatusMessage('Opening Google Sign-In…');
    setIsPending(true);
    try {
      await onOAuthSignIn();
      setStatusMessage('Authenticated. Opening Overview…');
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.'
      );
      setIsPending(false);
    }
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
            <p className="text-[13px] leading-[20px] text-on-surface-variant text-center">
              Sign in with your Google account to access your personal KhataFlow ledger.
            </p>

            {/* Primary OAuth2 Provider */}
            <button
              type="button"
              disabled={isPending}
              onClick={handleOAuthClick}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[6px] bg-primary text-on-primary px-4 py-2.5 transition-colors hover:bg-primary-container disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                verified_user
              </span>
              <span className="font-label text-[14px] leading-[20px] font-semibold">
                {isPending ? 'Signing in…' : 'Continue with Google'}
              </span>
            </button>

            {statusMessage && (
              <p
                role="status"
                className="rounded-[6px] bg-secondary-container text-on-secondary-container px-3 py-2 font-body text-[12px] leading-[16px]"
              >
                {statusMessage}
              </p>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="rounded-[6px] bg-error-container text-on-error-container px-3 py-2 font-body text-[12px] leading-[16px]"
              >
                {errorMessage}
              </p>
            )}

            <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true">
                  shield_lock
                </span>
                <span className="font-body text-[12px] leading-[16px]">OAuth2 &amp; Bearer Token</span>
              </div>
              <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
                KhataFlow Ledger
              </span>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
};
