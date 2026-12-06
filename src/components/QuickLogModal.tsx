import React, { useState } from 'react';
import type { PaymentMode, SpendCategory, Transaction } from '../types/khataflow';

interface QuickLogModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (tx: Omit<Transaction, 'id'>) => void;
}

const EXPENSE_CATEGORIES: SpendCategory[] = [
  'Groceries',
  'Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'EMI & SIP',
];

export const QuickLogModal: React.FC<QuickLogModalProps> = ({ open, onClose, onSubmit }) => {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [title, setTitle] = useState('');
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<SpendCategory>('Groceries');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [date, setDate] = useState('2026-12-05');
  const [note, setNote] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;
    onSubmit({
      title: title.trim(),
      merchant: merchant.trim() || (type === 'income' ? 'Direct Credit' : 'Local Merchant'),
      amount: numericAmount,
      type,
      category: type === 'income' ? 'Income' : category,
      paymentMode,
      date,
      note: note.trim() || undefined,
    });
    setTitle('');
    setMerchant('');
    setAmount('');
    setNote('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
    >
      <div className="w-full sm:max-w-md rounded-t-[16px] sm:rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 id="quick-log-title" className="font-headline text-[20px] font-semibold text-on-surface">
            Log Ledger Entry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 inline-flex items-center justify-center rounded-[6px] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`min-h-[40px] pb-2 border-b-2 text-[13px] font-semibold transition-colors ${
              type === 'expense'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`min-h-[40px] pb-2 border-b-2 text-[13px] font-semibold transition-colors ${
              type === 'income'
                ? 'border-secondary text-secondary'
                : 'border-transparent text-on-surface-variant'
            }`}
          >
            Income / Credit
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Description</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'expense' ? 'e.g. Fresh Groceries' : 'e.g. Consulting Payout'}
              className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-on-surface">Amount (₹)</span>
              <input
                type="number"
                required
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1250"
                className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3.5 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-on-surface">Date</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Merchant / Counterparty</span>
            <input
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g. Swiggy Instamart"
              className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            {type === 'expense' ? (
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SpendCategory)}
                  className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">Category</span>
                <div className="min-h-[42px] rounded-[6px] bg-surface-container-low border border-outline-variant px-3 py-2 text-[14px] text-on-surface flex items-center">
                  Income
                </div>
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-on-surface">Payment Mode</span>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {(['UPI', 'Card', 'Bank', 'Cash'] as const).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Note (optional)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional reference or tag"
              className="w-full min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-[6px] border border-outline-variant text-[13px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-[6px] bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold transition-colors"
            >
              Save entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
