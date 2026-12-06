import { useCallback, useEffect, useState } from 'react';
import {
  addCycleToDate,
  INITIAL_LOANS,
  INITIAL_RENEWALS,
  INITIAL_SIPS,
  INITIAL_TRANSACTIONS,
} from '../data/initialData';
import type {
  AuthUser,
  LoanAccount,
  RenewalItem,
  SipPlan,
  Transaction,
} from '../types/khataflow';

const STORAGE_KEYS = {
  user: 'khataflow_user_v1',
  transactions: 'khataflow_transactions_v1',
  sips: 'khataflow_sips_v1',
  loans: 'khataflow_loans_v1',
  renewals: 'khataflow_renewals_v1',
  theme: 'khataflow_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useKhataStore() {
  const [user, setUser] = useState<AuthUser | null>(() =>
    readStorage<AuthUser | null>(STORAGE_KEYS.user, null)
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStorage<Transaction[]>(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [sips, setSips] = useState<SipPlan[]>(() =>
    readStorage<SipPlan[]>(STORAGE_KEYS.sips, INITIAL_SIPS)
  );
  const [loans, setLoans] = useState<LoanAccount[]>(() =>
    readStorage<LoanAccount[]>(STORAGE_KEYS.loans, INITIAL_LOANS)
  );
  const [renewals, setRenewals] = useState<RenewalItem[]>(() =>
    readStorage<RenewalItem[]>(STORAGE_KEYS.renewals, INITIAL_RENEWALS)
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    readStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.user);
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sips, JSON.stringify(sips));
  }, [sips]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.loans, JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.renewals, JSON.stringify(renewals));
  }, [renewals]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const signInWithEmail = useCallback((email: string, keep7Days: boolean) => {
    const cleanEmail = email.trim();
    const localName = cleanEmail.split('@')[0] || 'Rohan Deshmukh';
    const formattedName = localName
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    setUser({
      name: formattedName || 'Rohan Deshmukh',
      email: cleanEmail,
      provider: 'jwt',
      sessionDays: keep7Days ? 7 : 1,
      signedInAt: new Date().toISOString(),
    });
  }, []);

  const createAccount = useCallback((name: string, email: string) => {
    setUser({
      name: name.trim() || 'Rohan Deshmukh',
      email: email.trim(),
      provider: 'jwt',
      sessionDays: 7,
      signedInAt: new Date().toISOString(),
    });
  }, []);

  const signInWithOAuth2 = useCallback(() => {
    setUser({
      name: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@khataflow.in',
      provider: 'oauth2',
      sessionDays: 7,
      signedInAt: new Date().toISOString(),
    });
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const addSip = useCallback((sip: Omit<SipPlan, 'id'>) => {
    setSips((prev) => [{ ...sip, id: `sip-${Date.now()}` }, ...prev]);
  }, []);

  const toggleSipStatus = useCallback((id: string) => {
    setSips((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    );
  }, []);

  const recordSipInstallment = useCallback(
    (id: string) => {
      const target = sips.find((s) => s.id === id);
      if (!target) return;
      setSips((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                investedTotal: s.investedTotal + s.monthlyAmount,
                currentValue: Math.round(s.currentValue + s.monthlyAmount * 1.012),
              }
            : s
        )
      );
      setTransactions((prevTx) => [
        {
          id: `tx-sip-${Date.now()}`,
          date: '2026-12-05',
          title: `${target.fundName} SIP`,
          merchant: target.amc,
          category: 'EMI & SIP',
          type: 'expense',
          paymentMode: 'Bank',
          amount: target.monthlyAmount,
          note: `Folio ${target.folio}`,
        },
        ...prevTx,
      ]);
    },
    [sips]
  );

  const addLoan = useCallback((loan: Omit<LoanAccount, 'id'>) => {
    setLoans((prev) => [{ ...loan, id: `loan-${Date.now()}` }, ...prev]);
  }, []);

  const payLoanEmi = useCallback(
    (id: string, extraPrepay = 0) => {
      const target = loans.find((l) => l.id === id);
      if (!target || target.status === 'Closed') return;

      const remaining = Math.max(0, target.principalTotal - target.principalPaid);
      const monthlyInterest = (remaining * (target.interestRate / 100)) / 12;
      const principalComponent =
        Math.max(0, target.emiAmount - monthlyInterest) + extraPrepay;
      const nextPaid = Math.min(
        target.principalTotal,
        Math.round(target.principalPaid + principalComponent)
      );
      const closed = nextPaid >= target.principalTotal;

      setLoans((prev) =>
        prev.map((loan) =>
          loan.id === id
            ? {
                ...loan,
                principalPaid: nextPaid,
                monthsPaid: Math.min(loan.tenureMonths, loan.monthsPaid + 1),
                status: closed ? 'Closed' : 'Active',
              }
            : loan
        )
      );

      const totalOutflow = target.emiAmount + extraPrepay;
      setTransactions((prevTx) => [
        {
          id: `tx-emi-${Date.now()}`,
          date: '2026-12-05',
          title: `${target.lender} ${target.loanType} EMI`,
          merchant: target.lender,
          category: 'EMI & SIP',
          type: 'expense',
          paymentMode: 'Bank',
          amount: totalOutflow,
          note:
            extraPrepay > 0
              ? `Includes ₹${extraPrepay.toLocaleString('en-IN')} prepayment`
              : 'Monthly EMI',
        },
        ...prevTx,
      ]);
    },
    [loans]
  );

  const addRenewal = useCallback((item: Omit<RenewalItem, 'id'>) => {
    setRenewals((prev) => [{ ...item, id: `ren-${Date.now()}` }, ...prev]);
  }, []);

  const markRenewed = useCallback(
    (id: string) => {
      const target = renewals.find((r) => r.id === id);
      if (!target) return;

      setRenewals((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                nextDueDate: addCycleToDate(item.nextDueDate, item.cycle),
                status: 'Active',
              }
            : item
        )
      );

      setTransactions((prevTx) => [
        {
          id: `tx-ren-${Date.now()}`,
          date: '2026-12-05',
          title: `${target.service} Renewal`,
          merchant: target.provider,
          category: 'Utilities',
          type: 'expense',
          paymentMode: target.autoPay ? 'Card' : 'UPI',
          amount: target.amount,
          note: `${target.cycle} renewal`,
        },
        ...prevTx,
      ]);
    },
    [renewals]
  );

  const toggleRenewalStatus = useCallback((id: string) => {
    setRenewals((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Active' ? 'Paused' : 'Active' }
          : item
      )
    );
  }, []);

  const deleteRenewal = useCallback((id: string) => {
    setRenewals((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const resetDemoData = useCallback(() => {
    setTransactions(INITIAL_TRANSACTIONS);
    setSips(INITIAL_SIPS);
    setLoans(INITIAL_LOANS);
    setRenewals(INITIAL_RENEWALS);
  }, []);

  return {
    user,
    theme,
    toggleTheme,
    transactions,
    sips,
    loans,
    renewals,
    signInWithEmail,
    createAccount,
    signInWithOAuth2,
    signOut,
    addTransaction,
    deleteTransaction,
    addSip,
    toggleSipStatus,
    recordSipInstallment,
    addLoan,
    payLoanEmi,
    addRenewal,
    markRenewed,
    toggleRenewalStatus,
    deleteRenewal,
    resetDemoData,
  };
}
