import React, { useMemo, useState } from 'react';
import { formatCompactINR, formatINR } from '../data/initialData';
import type { SipCategory, SipPlan } from '../types/khataflow';

interface SipsViewProps {
  sips: SipPlan[];
  onAddSip: (sip: Omit<SipPlan, 'id'>) => void;
  onToggleStatus: (id: string) => void;
  onRecordInstallment: (id: string) => void;
}

export const SipsView: React.FC<SipsViewProps> = ({
  sips,
  onAddSip,
  onToggleStatus,
  onRecordInstallment,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [fundName, setFundName] = useState('');
  const [amc, setAmc] = useState('');
  const [category, setCategory] = useState<SipCategory>('Flexi Cap');
  const [monthlyAmount, setMonthlyAmount] = useState('5000');
  const [debitDay, setDebitDay] = useState('10');

  const [horizonYears, setHorizonYears] = useState(10);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [expectedRate, setExpectedRate] = useState(13);

  const totals = useMemo(() => {
    const activeMonthly = sips
      .filter((s) => s.status === 'Active')
      .reduce((acc, s) => acc + s.monthlyAmount, 0);
    const invested = sips.reduce((acc, s) => acc + s.investedTotal, 0);
    const current = sips.reduce((acc, s) => acc + s.currentValue, 0);
    const gain = current - invested;
    const gainPct = invested > 0 ? (gain / invested) * 100 : 0;
    return { activeMonthly, invested, current, gain, gainPct };
  }, [sips]);

  const projection = useMemo(() => {
    const baseMonthly = Math.max(1000, totals.activeMonthly);
    const monthlyRate = expectedRate / 100 / 12;
    let corpus = totals.current;
    let totalPutIn = totals.invested;
    const yearlyPoints: Array<{ year: number; corpus: number; invested: number }> = [];

    for (let yr = 1; yr <= horizonYears; yr++) {
      const yearMonthly = baseMonthly * Math.pow(1 + stepUpPct / 100, yr - 1);
      for (let m = 0; m < 12; m++) {
        corpus = (corpus + yearMonthly) * (1 + monthlyRate);
        totalPutIn += yearMonthly;
      }
      yearlyPoints.push({
        year: yr,
        corpus: Math.round(corpus),
        invested: Math.round(totalPutIn),
      });
    }

    const finalPoint = yearlyPoints[yearlyPoints.length - 1] ?? {
      corpus: totals.current,
      invested: totals.invested,
    };

    return {
      yearlyPoints,
      projectedCorpus: finalPoint.corpus,
      projectedInvested: finalPoint.invested,
      projectedGain: finalPoint.corpus - finalPoint.invested,
    };
  }, [totals, horizonYears, stepUpPct, expectedRate]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(monthlyAmount);
    if (!fundName.trim() || !amount || amount <= 0) return;
    onAddSip({
      fundName: fundName.trim(),
      amc: amc.trim() || 'Direct AMC',
      category,
      monthlyAmount: amount,
      investedTotal: amount,
      currentValue: amount,
      xirr: 12.0,
      debitDay: Math.min(28, Math.max(1, Number(debitDay) || 10)),
      status: 'Active',
      folio: `${Math.floor(10000000 + Math.random() * 89999999)}/01`,
    });
    setFundName('');
    setAmc('');
    setShowForm(false);
  };

  const maxChartVal = Math.max(1, ...projection.yearlyPoints.map((p) => p.corpus));

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.2px] font-semibold text-on-surface">
            SIP Portfolio &amp; Mandates
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Track systematic mutual fund investments, log installments, and model annual step-up growth.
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
          <span>{showForm ? 'Close form' : 'Add SIP mandate'}</span>
        </button>
      </div>

      {/* Add SIP Form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[12px] font-semibold text-on-surface">Fund Name</span>
            <input
              type="text"
              required
              value={fundName}
              onChange={(e) => setFundName(e.target.value)}
              placeholder="e.g. Quant Small Cap Direct"
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">AMC</span>
            <input
              type="text"
              value={amc}
              onChange={(e) => setAmc(e.target.value)}
              placeholder="e.g. Quant MF"
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-on-surface">Monthly (₹)</span>
            <input
              type="number"
              required
              min="500"
              step="500"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(e.target.value)}
              className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-3 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex gap-2">
            <label className="flex flex-col gap-1 flex-1">
              <span className="text-[12px] font-semibold text-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SipCategory)}
                className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                {(['Flexi Cap', 'Index', 'Mid Cap', 'Small Cap', 'ELSS'] as const).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 w-16">
              <span className="text-[12px] font-semibold text-on-surface">Day</span>
              <input
                type="number"
                min="1"
                max="28"
                value={debitDay}
                onChange={(e) => setDebitDay(e.target.value)}
                className="min-h-[42px] rounded-[6px] bg-surface-container-lowest border border-outline-variant px-2 py-2 font-mono text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-[6px] bg-secondary text-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              Create SIP mandate
            </button>
          </div>
        </form>
      )}

      {/* Portfolio KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Active Monthly SIP</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {formatINR(totals.activeMonthly)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Total Invested</span>
          <p className="font-mono text-[20px] font-bold text-on-surface tabular-nums mt-1">
            {formatCompactINR(totals.invested)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Current Valuation</span>
          <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
            {formatCompactINR(totals.current)}
          </p>
        </div>
        <div className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-4">
          <span className="text-[12px] text-on-surface-variant">Unrealized Gain</span>
          <p className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
            +{formatCompactINR(totals.gain)} ({totals.gainPct.toFixed(1)}%)
          </p>
        </div>
      </div>

      {/* Main Grid: Active SIPs + Step-Up Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-[8px] bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Registered Folios ({sips.length})
            </h2>
          </div>

          <ul className="divide-y divide-outline-variant">
            {sips.map((sip) => {
              const gain = sip.currentValue - sip.investedTotal;
              const gainPct = sip.investedTotal > 0 ? (gain / sip.investedTotal) * 100 : 0;
              return (
                <li key={sip.id} className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[15px] font-semibold text-on-surface">
                          {sip.fundName}
                        </h3>
                      </div>
                      <p className="text-[12px] text-on-surface-variant mt-0.5">
                        {sip.amc} · {sip.category} · Folio {sip.folio} · Debit {sip.debitDay}th ·{' '}
                        <span
                          className={
                            sip.status === 'Active'
                              ? 'text-secondary font-semibold'
                              : 'text-warning font-semibold'
                          }
                        >
                          {sip.status}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-[15px] font-bold text-on-surface tabular-nums">
                        {formatINR(sip.monthlyAmount)}/mo
                      </p>
                      <p className="font-mono text-[12px] text-secondary tabular-nums">
                        XIRR {sip.xirr.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/60 text-[12px]">
                    <div className="flex items-center gap-4 text-on-surface-variant tabular-nums">
                      <span>
                        Invested:{' '}
                        <strong className="font-mono text-on-surface">
                          {formatINR(sip.investedTotal)}
                        </strong>
                      </span>
                      <span>
                        Value:{' '}
                        <strong className="font-mono text-secondary">
                          {formatINR(sip.currentValue)}
                        </strong>{' '}
                        (+{gainPct.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(sip.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-[6px] border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        {sip.status === 'Active' ? 'Pause' : 'Resume'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRecordInstallment(sip.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-[6px] bg-secondary text-on-secondary text-[12px] font-semibold hover:opacity-90 transition-opacity"
                      >
                        Log installment
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Step-up Calculator */}
        <section className="lg:col-span-5 rounded-[8px] bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Step-Up Wealth Simulator
            </h2>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              Projects your existing portfolio plus {formatINR(totals.activeMonthly)}/mo SIPs
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="font-semibold text-on-surface">Investment Horizon</span>
                <span className="font-mono font-bold text-primary tabular-nums">
                  {horizonYears} years
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                value={horizonYears}
                onChange={(e) => setHorizonYears(Number(e.target.value))}
                className="accent-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="font-semibold text-on-surface">Annual Step-Up</span>
                <span className="font-mono font-bold text-primary tabular-nums">
                  {stepUpPct}% / yr
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={2}
                value={stepUpPct}
                onChange={(e) => setStepUpPct(Number(e.target.value))}
                className="accent-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="font-semibold text-on-surface">Expected Return (CAGR)</span>
                <span className="font-mono font-bold text-secondary tabular-nums">
                  {expectedRate}% p.a.
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={16}
                step={0.5}
                value={expectedRate}
                onChange={(e) => setExpectedRate(Number(e.target.value))}
                className="accent-secondary"
              />
            </label>
          </div>

          {/* Projection Bar Chart */}
          <div className="flex items-end gap-1.5 h-32 pt-4 border-t border-outline-variant">
            {projection.yearlyPoints.map((pt) => {
              const totalH = Math.max(8, Math.round((pt.corpus / maxChartVal) * 100));
              const investedH = Math.max(4, Math.round((pt.invested / maxChartVal) * 100));
              return (
                <div
                  key={pt.year}
                  title={`Year ${pt.year}: Corpus ${formatCompactINR(pt.corpus)} · Invested ${formatCompactINR(pt.invested)}`}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-1"
                >
                  <div className="w-full h-full flex items-end justify-center relative">
                    <div
                      className="w-full rounded-t-[2px] bg-secondary/35 transition-all duration-200"
                      style={{ height: `${totalH}%` }}
                    />
                    <div
                      className="w-full rounded-t-[2px] bg-secondary absolute bottom-0 left-0 transition-all duration-200"
                      style={{ height: `${investedH}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-outline-variant grid grid-cols-2 gap-3 text-[12px]">
            <div>
              <span className="text-on-surface-variant">Projected Corpus</span>
              <p className="font-mono text-[18px] font-bold text-secondary tabular-nums mt-0.5">
                {formatCompactINR(projection.projectedCorpus)}
              </p>
            </div>
            <div>
              <span className="text-on-surface-variant">Estimated Wealth Gain</span>
              <p className="font-mono text-[18px] font-bold text-on-surface tabular-nums mt-0.5">
                {formatCompactINR(projection.projectedGain)}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
