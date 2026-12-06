import React, { useMemo } from 'react';
import { daysUntil, formatCompactINR, formatINR } from '../data/initialData';
import type {
  AppTab,
  LoanAccount,
  RenewalItem,
  SipPlan,
  SpendCategory,
  Transaction,
} from '../types/khataflow';

interface OverviewViewProps {
  transactions: Transaction[];
  sips: SipPlan[];
  loans: LoanAccount[];
  renewals: RenewalItem[];
  onNavigate: (tab: AppTab, categoryFilter?: SpendCategory) => void;
  onOpenQuickLog: () => void;
  onPayLoanEmi: (id: string) => void;
  onMarkRenewed: (id: string) => void;
  onRecordSip: (id: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  transactions,
  sips,
  loans,
  renewals,
  onNavigate,
  onOpenQuickLog,
  onPayLoanEmi,
  onMarkRenewed,
  onRecordSip,
}) => {
  const summary = useMemo(() => {
    const decTx = transactions.filter((t) => t.date.startsWith('2026-12'));
    const decIncome = decTx
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const decExpense = decTx
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    const activeSips = sips.filter((s) => s.status === 'Active');
    const monthlySip = activeSips.reduce((acc, s) => acc + s.monthlyAmount, 0);
    const totalInvested = sips.reduce((acc, s) => acc + s.investedTotal, 0);
    const totalCurrent = sips.reduce((acc, s) => acc + s.currentValue, 0);
    const gainPct =
      totalInvested > 0 ? ((totalCurrent - totalInvested) / totalInvested) * 100 : 0;

    const activeLoans = loans.filter((l) => l.status === 'Active');
    const loanRemaining = activeLoans.reduce(
      (acc, l) => acc + Math.max(0, l.principalTotal - l.principalPaid),
      0
    );
    const monthlyEmi = activeLoans.reduce((acc, l) => acc + l.emiAmount, 0);

    const dueRenewals30d = renewals.filter(
      (r) => r.status === 'Active' && daysUntil(r.nextDueDate) <= 30
    );
    const renewal30dTotal = dueRenewals30d.reduce((acc, r) => acc + r.amount, 0);

    return {
      decIncome,
      decExpense,
      netCashflow: decIncome - decExpense,
      monthlySip,
      totalCurrent,
      gainPct,
      loanRemaining,
      monthlyEmi,
      activeLoansCount: activeLoans.length,
      dueRenewals30d,
      renewal30dTotal,
    };
  }, [transactions, sips, loans, renewals]);

  const categoryBreakdown = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense');
    const totals = new Map<SpendCategory, number>();
    for (const tx of expenses) {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    }
    const maxVal = Math.max(1, ...Array.from(totals.values()));
    return Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        pct: Math.round((amount / maxVal) * 100),
      }));
  }, [transactions]);

  const upcomingObligations = useMemo(() => {
    const items: Array<{
      id: string;
      kind: 'renewal' | 'loan' | 'sip';
      title: string;
      subtitle: string;
      dueLabel: string;
      sortDays: number;
      amount: number;
      actionLabel: string;
      onAction: () => void;
    }> = [];

    renewals
      .filter((r) => r.status === 'Active')
      .forEach((r) => {
        const diff = daysUntil(r.nextDueDate);
        if (diff <= 30) {
          items.push({
            id: `ob-${r.id}`,
            kind: 'renewal',
            title: r.service,
            subtitle: `${r.provider} · ${r.autoPay ? 'Auto-pay' : 'Manual'}`,
            dueLabel: diff <= 0 ? 'Due today' : `In ${diff}d`,
            sortDays: diff,
            amount: r.amount,
            actionLabel: 'Mark renewed',
            onAction: () => onMarkRenewed(r.id),
          });
        }
      });

    loans
      .filter((l) => l.status === 'Active')
      .forEach((l) => {
        const diff = Math.max(0, l.dueDay - 5);
        items.push({
          id: `ob-${l.id}`,
          kind: 'loan',
          title: `${l.lender} ${l.loanType}`,
          subtitle: `EMI due ${l.dueDay} Dec · ${l.interestRate}% p.a.`,
          dueLabel: diff === 0 ? 'Due today' : `In ${diff}d`,
          sortDays: diff,
          amount: l.emiAmount,
          actionLabel: 'Pay EMI',
          onAction: () => onPayLoanEmi(l.id),
        });
      });

    sips
      .filter((s) => s.status === 'Active')
      .forEach((s) => {
        const diff = s.debitDay >= 5 ? s.debitDay - 5 : s.debitDay + 26;
        items.push({
          id: `ob-${s.id}`,
          kind: 'sip',
          title: s.fundName,
          subtitle: `${s.amc} · Debit ${s.debitDay}th`,
          dueLabel: diff === 0 ? 'Debits today' : `In ${diff}d`,
          sortDays: diff,
          amount: s.monthlyAmount,
          actionLabel: 'Log SIP',
          onAction: () => onRecordSip(s.id),
        });
      });

    return items.sort((a, b) => a.sortDays - b.sortDays).slice(0, 6);
  }, [renewals, loans, sips, onMarkRenewed, onPayLoanEmi, onRecordSip]);

  const recentTransactions = transactions.slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.2px] font-semibold text-on-surface">
            December 2026 Overview
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Consolidated snapshot across daily cashflow, SIP mandates, EMIs, and upcoming renewals.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenQuickLog}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[6px] bg-primary text-on-primary hover:bg-primary-container transition-colors font-label text-[14px] font-semibold whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Log transaction</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('spend')}
          className="text-left rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 hover:bg-surface-container-low transition-colors flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Dec Net Cashflow
            </span>
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              payments
            </span>
          </div>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-on-surface tabular-nums">
            {formatINR(summary.netCashflow)}
          </span>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            +{formatCompactINR(summary.decIncome)} in · -{formatCompactINR(summary.decExpense)} out
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('sips')}
          className="text-left rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 hover:bg-surface-container-low transition-colors flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              SIP Portfolio Value
            </span>
            <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
              trending_up
            </span>
          </div>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-secondary tabular-nums">
            {formatCompactINR(summary.totalCurrent)}
          </span>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            +{summary.gainPct.toFixed(1)}% return · {formatINR(summary.monthlySip)}/mo
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('loans')}
          className="text-left rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 hover:bg-surface-container-low transition-colors flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Loan Principal Left
            </span>
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              account_balance
            </span>
          </div>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-on-surface tabular-nums">
            {formatCompactINR(summary.loanRemaining)}
          </span>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {summary.activeLoansCount} active · {formatINR(summary.monthlyEmi)}/mo EMI
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('renewals')}
          className="text-left rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 hover:bg-surface-container-low transition-colors flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Renewals Due (30d)
            </span>
            <span className="material-symbols-outlined text-[18px] text-tertiary" aria-hidden="true">
              event_repeat
            </span>
          </div>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-tertiary tabular-nums">
            {formatINR(summary.renewal30dTotal)}
          </span>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {summary.dueRenewals30d.length} bills due within 30 days
          </span>
        </button>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Spend Breakdown & Recent Ledger */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Spend Breakdown */}
          <section className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                  Outflow by Category
                </h2>
                <p className="text-[12px] text-on-surface-variant">
                  Select a category to filter the Daily Spend ledger
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('spend')}
                className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Open ledger
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {categoryBreakdown.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onNavigate('spend', item.category)}
                  className="w-full text-left group flex flex-col gap-1.5 py-1 rounded-[4px] focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-on-surface group-hover:text-primary transition-colors">
                      {item.category}
                    </span>
                    <span className="font-mono font-bold text-on-surface tabular-nums">
                      {formatINR(item.amount)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-[2px] bg-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-[2px] transition-all duration-200 ${
                        item.category === 'EMI & SIP'
                          ? 'bg-secondary'
                          : item.category === 'Utilities'
                          ? 'bg-tertiary'
                          : 'bg-primary'
                      }`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Transactions */}
          <section className="rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                  Recent Ledger Entries
                </h2>
                <p className="text-[12px] text-on-surface-variant">
                  Latest recorded expenses and credits
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('spend')}
                className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                View all ({transactions.length})
              </button>
            </div>

            <ul className="divide-y divide-outline-variant">
              {recentTransactions.map((tx) => (
                <li
                  key={tx.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-container-low transition-colors"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-on-surface truncate">
                      {tx.title}
                    </span>
                    <span className="text-[12px] text-on-surface-variant truncate">
                      {tx.merchant} · {tx.category} · {tx.paymentMode} · {tx.date}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[14px] font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      tx.type === 'income' ? 'text-secondary' : 'text-on-surface'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Upcoming Obligations */}
        <section className="lg:col-span-5 rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                Upcoming Obligations
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                One-tap actions update balances and log to Daily Spend
              </p>
            </div>
          </div>

          {upcomingObligations.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-on-surface-variant">
              No pending obligations due in the next 30 days.
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {upcomingObligations.map((ob) => (
                <li key={ob.id} className="px-6 py-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-on-surface truncate">
                        {ob.title}
                      </p>
                      <p className="text-[12px] text-on-surface-variant mt-0.5">
                        {ob.subtitle} ·{' '}
                        <span
                          className={
                            ob.sortDays <= 5
                              ? 'text-primary font-semibold'
                              : 'text-on-surface-variant'
                          }
                        >
                          {ob.dueLabel}
                        </span>
                      </p>
                    </div>
                    <span className="font-mono text-[14px] font-bold text-on-surface tabular-nums whitespace-nowrap shrink-0">
                      {formatINR(ob.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={ob.onAction}
                      className="min-h-[36px] px-3 py-1.5 rounded-[6px] border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-[12px] font-semibold text-on-surface transition-colors whitespace-nowrap shrink-0"
                    >
                      {ob.actionLabel}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
