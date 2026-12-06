import { useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { LoansView } from './components/LoansView';
import { OverviewView } from './components/OverviewView';
import { QuickLogModal } from './components/QuickLogModal';
import { RenewalsView } from './components/RenewalsView';
import { SipsView } from './components/SipsView';
import { SpendView } from './components/SpendView';
import { useKhataStore } from './hooks/useKhataStore';
import type { AppTab, SpendCategory } from './types/khataflow';

const NAV_ITEMS: Array<{ id: AppTab; label: string; shortLabel: string; icon: string }> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: 'dashboard' },
  { id: 'spend', label: 'Daily Spend', shortLabel: 'Spend', icon: 'receipt_long' },
  { id: 'sips', label: 'SIPs', shortLabel: 'SIPs', icon: 'trending_up' },
  { id: 'loans', label: 'Loans & EMIs', shortLabel: 'Loans', icon: 'account_balance' },
  { id: 'renewals', label: 'Renewals', shortLabel: 'Renewals', icon: 'event_repeat' },
];

export default function App() {
  const store = useKhataStore();
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [spendCategoryFilter, setSpendCategoryFilter] = useState<SpendCategory | 'All'>('All');
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const runAction = async (fn: () => Promise<void>, successMsg?: string) => {
    try {
      await fn();
      if (successMsg) notify(successMsg);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save changes.');
    }
  };

  if (!store.authReady) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-3">
          <div className="h-5 w-32 rounded bg-surface-container-high animate-pulse" />
          <div className="h-4 w-56 rounded bg-surface-container-low animate-pulse" />
        </div>
      </div>
    );
  }

  if (!store.user) {
    return (
      <LoginScreen
        theme={store.theme}
        onToggleTheme={store.toggleTheme}
        onOAuthSignIn={store.signInWithOAuth2}
      />
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleNavigate = (tab: AppTab, categoryFilter?: SpendCategory) => {
    setSpendCategoryFilter(categoryFilter ?? 'All');
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-outline-variant bg-surface-container-lowest z-30">
        <div className="h-16 px-5 border-b border-outline-variant flex items-center gap-3">
          <div className="w-8 h-8 rounded-[6px] bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              account_balance_wallet
            </span>
          </div>
          <span className="font-headline text-[18px] font-bold tracking-tight text-on-surface whitespace-nowrap">
            KhataFlow
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 p-3 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] flex items-center gap-3 text-[14px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-surface-container text-primary border border-outline-variant'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${active ? 'filled' : ''}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-on-surface truncate">
              {store.user.name}
            </span>
            <span className="text-[12px] text-on-surface-variant truncate">
              {store.user.email}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={store.toggleTheme}
              className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-[6px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {store.theme === 'light' ? 'dark_mode' : 'light_mode'}
              </span>
              <span>{store.theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              onClick={() => void store.signOut()}
              className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-[6px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                logout
              </span>
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-12 lg:h-16 bg-surface-container-lowest/95 backdrop-blur-sm border-b border-outline-variant px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-7 h-7 rounded-[6px] bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                account_balance_wallet
              </span>
            </div>
            <span className="lg:hidden font-headline text-[16px] font-bold text-on-surface truncate">
              KhataFlow
            </span>
            <span className="hidden lg:inline text-[14px] text-on-surface-variant whitespace-nowrap">
              KhataFlow <span aria-hidden="true">/</span>{' '}
              <strong className="font-semibold text-on-surface">{activeNav.label}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label={store.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[6px] text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {store.theme === 'light' ? 'dark_mode' : 'light_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void store.signOut()}
              aria-label="Sign out"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[6px] text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                logout
              </span>
            </button>
            <button
              type="button"
              onClick={() => setQuickLogOpen(true)}
              className="min-h-[36px] lg:min-h-[40px] px-3.5 py-1.5 rounded-[6px] bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Log entry</span>
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {store.ledgerError && (
            <div
              role="alert"
              className="mb-6 rounded-[8px] bg-error-container text-on-error-container border border-outline-variant p-4 flex items-center justify-between gap-4"
            >
              <span className="text-[13px] font-medium">{store.ledgerError}</span>
              <button
                type="button"
                onClick={() => void store.reloadLedger()}
                className="min-h-[36px] px-3 py-1.5 rounded-[6px] bg-surface-container-lowest text-on-surface text-[12px] font-semibold whitespace-nowrap shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {store.loadingLedger ? (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col justify-between"
                  >
                    <div className="h-3 w-24 rounded bg-surface-container-high animate-pulse" />
                    <div className="h-6 w-32 rounded bg-surface-container-low animate-pulse" />
                    <div className="h-3 w-40 rounded bg-surface-container-low animate-pulse" />
                  </div>
                ))}
              </div>
              <div className="h-64 rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 animate-pulse" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  transactions={store.transactions}
                  sips={store.sips}
                  loans={store.loans}
                  renewals={store.renewals}
                  onNavigate={handleNavigate}
                  onOpenQuickLog={() => setQuickLogOpen(true)}
                  onPayLoanEmi={(id) =>
                    void runAction(
                      () => store.payLoanEmi(id, 0),
                      'EMI recorded and logged to Daily Spend.'
                    )
                  }
                  onMarkRenewed={(id) =>
                    void runAction(
                      () => store.markRenewed(id),
                      'Renewal updated and logged to Daily Spend.'
                    )
                  }
                  onRecordSip={(id) =>
                    void runAction(
                      () => store.recordSipInstallment(id),
                      'SIP installment recorded in folio and Daily Spend.'
                    )
                  }
                />
              )}

              {activeTab === 'spend' && (
                <SpendView
                  transactions={store.transactions}
                  initialCategory={spendCategoryFilter}
                  onDeleteTransaction={(id) =>
                    void runAction(
                      () => store.deleteTransaction(id),
                      'Ledger entry deleted.'
                    )
                  }
                  onOpenQuickLog={() => setQuickLogOpen(true)}
                />
              )}

              {activeTab === 'sips' && (
                <SipsView
                  sips={store.sips}
                  onAddSip={(sip) =>
                    void runAction(() => store.addSip(sip), 'New SIP mandate added.')
                  }
                  onToggleStatus={(id) =>
                    void runAction(() => store.toggleSipStatus(id))
                  }
                  onRecordInstallment={(id) =>
                    void runAction(
                      () => store.recordSipInstallment(id),
                      'SIP installment recorded in folio and Daily Spend.'
                    )
                  }
                />
              )}

              {activeTab === 'loans' && (
                <LoansView
                  loans={store.loans}
                  onAddLoan={(loan) =>
                    void runAction(
                      () => store.addLoan(loan),
                      'Loan account added to ledger.'
                    )
                  }
                  onPayEmi={(id, extra) =>
                    void runAction(
                      () => store.payLoanEmi(id, extra),
                      extra && extra > 0
                        ? 'EMI + prepayment recorded and logged to Daily Spend.'
                        : 'Monthly EMI recorded and logged to Daily Spend.'
                    )
                  }
                />
              )}

              {activeTab === 'renewals' && (
                <RenewalsView
                  renewals={store.renewals}
                  onAddRenewal={(item) =>
                    void runAction(
                      () => store.addRenewal(item),
                      'Renewal schedule added.'
                    )
                  }
                  onMarkRenewed={(id) =>
                    void runAction(
                      () => store.markRenewed(id),
                      'Renewal date advanced and expense logged.'
                    )
                  }
                  onToggleStatus={(id) =>
                    void runAction(() => store.toggleRenewalStatus(id))
                  }
                  onDeleteRenewal={(id) =>
                    void runAction(
                      () => store.deleteRenewal(id),
                      'Renewal removed.'
                    )
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                active ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${active ? 'filled' : ''}`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Log Modal */}
      <QuickLogModal
        open={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
        onSubmit={(tx) =>
          void runAction(
            () => store.addTransaction(tx),
            'Transaction saved to Daily Spend.'
          )
        }
      />

      {/* Action Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 rounded-[6px] bg-inverse-surface text-inverse-on-surface px-4 py-2.5 text-[13px] font-medium shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
