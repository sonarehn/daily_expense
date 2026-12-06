import React, { useMemo, useState } from 'react';
import { formatINR } from '../data/initialData';
import type { PaymentMode, SpendCategory, Transaction } from '../types/khataflow';

interface SpendViewProps {
  transactions: Transaction[];
  initialCategory?: SpendCategory | 'All';
  onDeleteTransaction: (id: string) => void;
  onOpenQuickLog: () => void;
}

const CATEGORIES: Array<SpendCategory | 'All'> = [
  'All',
  'Groceries',
  'Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'EMI & SIP',
  'Income',
];

const MODES: Array<PaymentMode | 'All'> = ['All', 'UPI', 'Card', 'Bank', 'Cash'];

export const SpendView: React.FC<SpendViewProps> = ({
  transactions,
  initialCategory = 'All',
  onDeleteTransaction,
  onOpenQuickLog,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SpendCategory | 'All'>(initialCategory);
  const [selectedMode, setSelectedMode] = useState<PaymentMode | 'All'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (selectedCategory !== 'All' && tx.category !== selectedCategory) return false;
      if (selectedMode !== 'All' && tx.paymentMode !== selectedMode) return false;
      if (q) {
        const hay = `${tx.title} ${tx.merchant} ${tx.category} ${tx.note ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, selectedCategory, selectedMode]);

  const totals = useMemo(() => {
    const inflow = filtered
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const outflow = filtered
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return { inflow, outflow, net: inflow - outflow };
  }, [filtered]);

  const handleExportCsv = () => {
    const headers = ['Date', 'Title', 'Merchant', 'Category', 'Type', 'Mode', 'Amount (INR)', 'Note'];
    const rows = filtered.map((t) => [
      t.date,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.merchant.replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.paymentMode,
      t.amount.toString(),
      `"${(t.note ?? '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'khataflow-daily-spend.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.2px] font-semibold text-on-surface">
            Daily Spend &amp; Cashflow Ledger
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Search, filter, and export every expense and credit across UPI, cards, and bank accounts.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[6px] border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-on-surface text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenQuickLog}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[6px] bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add entry</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <section
        aria-label="Ledger filters"
        className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-7 relative">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search merchant, item, or note…"
              className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant pl-10 pr-4 py-2 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-5 flex items-center gap-2 overflow-x-auto pb-0.5">
            {MODES.map((mode) => {
              const active = selectedMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSelectedMode(mode)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-[6px] text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {mode === 'All' ? 'All modes' : mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-outline-variant">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] px-3 py-1.5 rounded-[6px] text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-surface-container-high text-primary border border-primary/40'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Filtered Entries</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {filtered.length}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Total Outflow</span>
          <p className="font-mono text-[20px] font-bold text-primary tabular-nums mt-1">
            {formatINR(totals.outflow)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Total Inflow</span>
          <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
            {formatINR(totals.inflow)}
          </p>
        </div>
      </div>

      {/* Ledger Table / Mobile List */}
      <section className="rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[32px] text-outline" aria-hidden="true">
              receipt_long
            </span>
            <p className="text-[14px] font-semibold text-on-surface">
              No transactions match your current filters
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Adjust your search query, payment mode, or category selection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedMode('All');
              }}
              className="min-h-[40px] px-4 py-2 rounded-[6px] border border-outline-variant text-[13px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                    <th className="py-3 px-5">Date</th>
                    <th className="py-3 px-5">Entry &amp; Merchant</th>
                    <th className="py-3 px-5">Category</th>
                    <th className="py-3 px-5">Mode</th>
                    <th className="py-3 px-5 text-right">Amount</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-[14px]">
                  {filtered.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-surface-container-low/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums">
                        {tx.date}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-on-surface">{tx.title}</div>
                        <div className="text-[12px] text-on-surface-variant">
                          {tx.merchant}
                          {tx.note ? ` · ${tx.note}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {tx.category}
                      </td>
                      <td className="py-3.5 px-5 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {tx.paymentMode}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-mono font-bold whitespace-nowrap tabular-nums ${
                          tx.type === 'income' ? 'text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Delete ${tx.title}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <ul className="md:hidden divide-y divide-outline-variant">
              {filtered.map((tx) => (
                <li key={tx.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-on-surface truncate">
                      {tx.title}
                    </span>
                    <span className="text-[12px] text-on-surface-variant truncate">
                      {tx.merchant} · {tx.category} · {tx.paymentMode} · {tx.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono text-[14px] font-bold tabular-nums ${
                        tx.type === 'income' ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label={`Delete ${tx.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] text-on-surface-variant hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
};
