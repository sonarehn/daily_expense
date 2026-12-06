import React, { useMemo, useState } from 'react';
import { daysUntil, formatINR } from '../data/initialData';
import type { BillingCycle, RenewalCategory, RenewalItem } from '../types/khataflow';

interface RenewalsViewProps {
  renewals: RenewalItem[];
  onAddRenewal: (item: Omit<RenewalItem, 'id'>) => void;
  onMarkRenewed: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDeleteRenewal: (id: string) => void;
}

export const RenewalsView: React.FC<RenewalsViewProps> = ({
  renewals,
  onAddRenewal,
  onMarkRenewed,
  onToggleStatus,
  onDeleteRenewal,
}) => {
  const [filter, setFilter] = useState<'all' | 'due_soon' | 'active' | 'paused'>('all');
  const [showForm, setShowForm] = useState(false);
  const [service, setService] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState<RenewalCategory>('Cloud & Dev');
  const [amount, setAmount] = useState('999');
  const [cycle, setCycle] = useState<BillingCycle>('Monthly');
  const [nextDueDate, setNextDueDate] = useState('2026-12-20');
  const [autoPay, setAutoPay] = useState(true);

  const summary = useMemo(() => {
    const active = renewals.filter((r) => r.status === 'Active');
    const annualized = active.reduce((acc, r) => {
      if (r.cycle === 'Monthly') return acc + r.amount * 12;
      if (r.cycle === 'Quarterly') return acc + r.amount * 4;
      return acc + r.amount;
    }, 0);
    const dueSoon = active.filter((r) => daysUntil(r.nextDueDate) <= 14);
    return {
      annualized,
      monthlyAvg: Math.round(annualized / 12),
      dueSoonCount: dueSoon.length,
      activeCount: active.length,
    };
  }, [renewals]);

  const filtered = useMemo(() => {
    return renewals
      .filter((r) => {
        if (filter === 'active') return r.status === 'Active';
        if (filter === 'paused') return r.status === 'Paused';
        if (filter === 'due_soon') return r.status === 'Active' && daysUntil(r.nextDueDate) <= 14;
        return true;
      })
      .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
  }, [renewals, filter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!service.trim() || !numeric || numeric <= 0) return;
    onAddRenewal({
      service: service.trim(),
      provider: provider.trim() || 'Direct Provider',
      category,
      amount: numeric,
      cycle,
      nextDueDate,
      autoPay,
      status: 'Active',
    });
    setService('');
    setProvider('');
    setShowForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.2px] font-semibold text-on-surface">
            Renewals &amp; Subscriptions
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Stay ahead of insurance premiums, broadband bills, cloud infrastructure, and memberships.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[6px] bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {showForm ? 'close' : 'add'}
          </span>
          <span>{showForm ? 'Close form' : 'Add renewal'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[12px] font-semibold text-on-surface">Service Name</span>
            <input
              type="text"
              required
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. Cloudflare Pro & Domains"
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Provider</span>
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="e.g. Cloudflare"
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Amount (₹)</span>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Cycle</span>
            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value as BillingCycle)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
            >
              {(['Monthly', 'Quarterly', 'Annual'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Next Due Date</span>
            <input
              type="date"
              required
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-[13px] text-on-surface">
                <span>Category:</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RenewalCategory)}
                  className="min-h-[36px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-1 text-[13px]"
                >
                  {(
                    ['Insurance', 'Internet & Mobile', 'Cloud & Dev', 'Media', 'Fitness'] as const
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-[13px] text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoPay}
                  onChange={(e) => setAutoPay(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span>Auto-pay mandate enabled</span>
              </label>
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-[6px] bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors"
            >
              Save renewal
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Annualized Spend</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {formatINR(summary.annualized)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Monthly Equivalent</span>
          <p className="font-mono text-[20px] font-bold text-tertiary tabular-nums mt-1">
            {formatINR(summary.monthlyAvg)}/mo
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Due Within 14 Days</span>
          <p className="font-mono text-[20px] font-bold text-primary tabular-nums mt-1">
            {summary.dueSoonCount}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Active Renewals</span>
          <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
            {summary.activeCount}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {(
          [
            { id: 'all', label: 'All renewals' },
            { id: 'due_soon', label: 'Due within 14 days' },
            { id: 'active', label: 'Active' },
            { id: 'paused', label: 'Paused' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-[6px] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Renewal List */}
      <section className="rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-on-surface-variant">
            No renewals match this filter.
          </div>
        ) : (
          <ul className="divide-y divide-outline-variant">
            {filtered.map((item) => {
              const days = daysUntil(item.nextDueDate);
              const dueText =
                days < 0
                  ? `Overdue by ${Math.abs(days)}d`
                  : days === 0
                  ? 'Due today'
                  : `Due in ${days}d (${item.nextDueDate})`;
              return (
                <li
                  key={item.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-container-low/50 transition-colors"
                >
                  <div className="min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-on-surface truncate">
                        {item.service}
                      </h3>
                    </div>
                    <p className="text-[12px] text-on-surface-variant">
                      {item.provider} · {item.category} · {item.cycle} ·{' '}
                      {item.autoPay ? 'Auto-pay' : 'Manual payment'} ·{' '}
                      <span
                        className={
                          item.status === 'Paused'
                            ? 'text-warning font-semibold'
                            : days <= 10
                            ? 'text-primary font-semibold'
                            : 'text-secondary font-semibold'
                        }
                      >
                        {item.status === 'Paused' ? 'Paused' : dueText}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                    <span className="font-mono text-[16px] font-bold text-on-surface tabular-nums mr-2">
                      {formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onMarkRenewed(item.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-[6px] bg-secondary text-on-secondary text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      Mark renewed
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(item.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-[6px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors whitespace-nowrap"
                    >
                      {item.status === 'Active' ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRenewal(item.id)}
                      aria-label={`Remove ${item.service}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
