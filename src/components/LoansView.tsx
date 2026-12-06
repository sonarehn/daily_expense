import React, { useMemo, useState } from 'react';
import { formatCompactINR, formatINR } from '../data/initialData';
import type { LoanAccount, LoanType } from '../types/khataflow';

interface LoansViewProps {
  loans: LoanAccount[];
  onAddLoan: (loan: Omit<LoanAccount, 'id'>) => void;
  onPayEmi: (id: string, extraPrepay?: number) => void;
}

export const LoansView: React.FC<LoansViewProps> = ({ loans, onAddLoan, onPayEmi }) => {
  const [showForm, setShowForm] = useState(false);
  const [lender, setLender] = useState('');
  const [loanType, setLoanType] = useState<LoanType>('Personal Line');
  const [principalTotal, setPrincipalTotal] = useState('500000');
  const [interestRate, setInterestRate] = useState('10.25');
  const [emiAmount, setEmiAmount] = useState('16200');
  const [tenureMonths, setTenureMonths] = useState('36');
  const [dueDay, setDueDay] = useState('5');

  const [selectedLoanId, setSelectedLoanId] = useState<string>(loans[0]?.id ?? '');
  const [extraMonthly, setExtraMonthly] = useState(5000);

  const summary = useMemo(() => {
    const remaining = loans.reduce(
      (acc, l) => acc + Math.max(0, l.principalTotal - l.principalPaid),
      0
    );
    const paid = loans.reduce((acc, l) => acc + l.principalPaid, 0);
    const active = loans.filter((l) => l.status === 'Active');
    const monthlyEmi = active.reduce((acc, l) => acc + l.emiAmount, 0);
    return { remaining, paid, monthlyEmi, activeCount: active.length };
  }, [loans]);

  const simulation = useMemo(() => {
    const loan = loans.find((l) => l.id === selectedLoanId) ?? loans[0];
    if (!loan) return null;
    const balance = Math.max(0, loan.principalTotal - loan.principalPaid);
    if (balance === 0) return { loan, monthsSaved: 0, interestSaved: 0, newMonths: 0 };

    const r = loan.interestRate / 100 / 12;

    const simulate = (payment: number) => {
      let b = balance;
      let months = 0;
      let interest = 0;
      while (b > 1 && months < 600) {
        const mInt = b * r;
        const principalPart = payment - mInt;
        if (principalPart <= 0) break;
        interest += mInt;
        b = Math.max(0, b - principalPart);
        months++;
      }
      return { months, interest };
    };

    const base = simulate(loan.emiAmount);
    const accel = simulate(loan.emiAmount + extraMonthly);

    return {
      loan,
      baseMonths: base.months,
      newMonths: accel.months,
      monthsSaved: Math.max(0, base.months - accel.months),
      interestSaved: Math.max(0, Math.round(base.interest - accel.interest)),
    };
  }, [loans, selectedLoanId, extraMonthly]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(principalTotal);
    const emi = Number(emiAmount);
    if (!lender.trim() || !total || !emi) return;
    onAddLoan({
      lender: lender.trim(),
      loanType,
      principalTotal: total,
      principalPaid: 0,
      interestRate: Number(interestRate) || 9.5,
      emiAmount: emi,
      dueDay: Math.min(28, Math.max(1, Number(dueDay) || 5)),
      tenureMonths: Math.max(6, Number(tenureMonths) || 36),
      monthsPaid: 0,
      status: 'Active',
    });
    setLender('');
    setShowForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.2px] font-semibold text-on-surface">
            Loans &amp; EMI Ledger
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Monitor principal paydown, record monthly EMIs, and quantify prepayment interest savings.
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
          <span>{showForm ? 'Close form' : 'Add loan account'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[12px] font-semibold text-on-surface">Lender / Bank</span>
            <input
              type="text"
              required
              value={lender}
              onChange={(e) => setLender(e.target.value)}
              placeholder="e.g. Axis Bank"
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Type</span>
            <select
              value={loanType}
              onChange={(e) => setLoanType(e.target.value as LoanType)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
            >
              {(['Home Loan', 'Car Loan', 'Personal Line', 'Education'] as const).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Principal (₹)</span>
            <input
              type="number"
              required
              min="10000"
              value={principalTotal}
              onChange={(e) => setPrincipalTotal(e.target.value)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">EMI (₹)</span>
            <input
              type="number"
              required
              min="500"
              value={emiAmount}
              onChange={(e) => setEmiAmount(e.target.value)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex gap-2">
            <label className="flex flex-col gap-1 flex-1">
              <span className="text-[12px] font-semibold text-on-surface">Rate %</span>
              <input
                type="number"
                step="0.05"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 flex-1">
              <span className="text-[12px] font-semibold text-on-surface">Months</span>
              <input
                type="number"
                min="6"
                value={tenureMonths}
                onChange={(e) => setTenureMonths(e.target.value)}
                className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 w-14">
              <span className="text-[12px] font-semibold text-on-surface">Day</span>
              <input
                type="number"
                min="1"
                max="28"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-6 flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-[6px] bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors"
            >
              Save loan account
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Principal Remaining</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {formatCompactINR(summary.remaining)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Principal Repaid</span>
          <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
            {formatCompactINR(summary.paid)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Monthly EMI Outflow</span>
          <p className="font-mono text-[20px] font-bold text-primary tabular-nums mt-1">
            {formatINR(summary.monthlyEmi)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Active Accounts</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {summary.activeCount}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Loan Accounts
            </h2>
          </div>

          <ul className="divide-y divide-outline-variant">
            {loans.map((loan) => {
              const remaining = Math.max(0, loan.principalTotal - loan.principalPaid);
              const pctPaid =
                loan.principalTotal > 0
                  ? Math.min(100, Math.round((loan.principalPaid / loan.principalTotal) * 100))
                  : 100;
              return (
                <li key={loan.id} className="p-6 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[16px] font-semibold text-on-surface">
                        {loan.lender} · {loan.loanType}
                      </h3>
                      <p className="text-[12px] text-on-surface-variant mt-0.5 tabular-nums">
                        {loan.interestRate}% p.a. · EMI due {loan.dueDay}th · {loan.monthsPaid}/
                        {loan.tenureMonths} EMIs paid ·{' '}
                        <span
                          className={
                            loan.status === 'Active'
                              ? 'text-primary font-semibold'
                              : 'text-secondary font-semibold'
                          }
                        >
                          {loan.status}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-[16px] font-bold text-on-surface tabular-nums">
                        {formatINR(loan.emiAmount)}/mo
                      </p>
                      <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                        {formatCompactINR(remaining)} left
                      </p>
                    </div>
                  </div>

                  {/* Repayment Progress */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[12px] text-on-surface-variant tabular-nums">
                      <span>Repaid {formatCompactINR(loan.principalPaid)}</span>
                      <span className="font-mono font-semibold text-on-surface">{pctPaid}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-[2px] bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-secondary transition-all duration-200"
                        style={{ width: `${pctPaid}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={loan.status === 'Closed'}
                      onClick={() => onPayEmi(loan.id, 0)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-[6px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low disabled:opacity-50 transition-colors"
                    >
                      Record monthly EMI
                    </button>
                    <button
                      type="button"
                      disabled={loan.status === 'Closed'}
                      onClick={() => onPayEmi(loan.id, 10000)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-[6px] bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container disabled:opacity-50 transition-colors"
                    >
                      Pay EMI + ₹10,000 prepay
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Prepayment Impact Calculator */}
        <section className="lg:col-span-5 rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Prepayment Impact Simulator
            </h2>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              See how extra monthly principal payments shorten your tenure
            </p>
          </div>

          {simulation && (
            <>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">Select Loan</span>
                <select
                  value={simulation.loan.id}
                  onChange={(e) => setSelectedLoanId(e.target.value)}
                  className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                >
                  {loans.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.lender} — {l.loanType}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[12px]">
                  <span className="font-semibold text-on-surface">Extra Monthly Prepayment</span>
                  <span className="font-mono font-bold text-primary tabular-nums">
                    {formatINR(extraMonthly)}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25000}
                  step={1000}
                  value={extraMonthly}
                  onChange={(e) => setExtraMonthly(Number(e.target.value))}
                  className="accent-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline-variant">
                <div>
                  <span className="text-[12px] text-on-surface-variant">Tenure Reduced</span>
                  <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-0.5">
                    {simulation.monthsSaved} months
                  </p>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    New payoff in {simulation.newMonths} mos
                  </span>
                </div>
                <div>
                  <span className="text-[12px] text-on-surface-variant">Interest Saved</span>
                  <p className="font-mono text-[20px] font-bold text-primary tabular-nums mt-0.5">
                    {formatCompactINR(simulation.interestSaved)}
                  </p>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    At {simulation.loan.interestRate}% p.a.
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
