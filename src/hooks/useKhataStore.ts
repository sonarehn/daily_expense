import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { auth, googleAuthProvider } from '../lib/firebase';
import type {
  AuthUser,
  LoanAccount,
  RenewalItem,
  SipPlan,
  Transaction,
} from '../types/khataflow';

const THEME_KEY = 'khataflow_theme_v1';

function readTheme(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return raw === '"dark"' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function useKhataStore() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sips, setSips] = useState<SipPlan[]>([]);
  const [loans, setLoans] = useState<LoanAccount[]>([]);
  const [renewals, setRenewals] = useState<RenewalItem[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);

  const userRef = useRef<User | null>(null);
  userRef.current = firebaseUser;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
  }, [theme]);

  const authorizedFetch = useCallback(async (url: string, init?: RequestInit) => {
    const current = userRef.current ?? auth.currentUser;
    if (!current) {
      throw new Error('Authentication required');
    }
    const token = await current.getIdToken();
    const res = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers ?? {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : 'Request failed');
    }
    return data;
  }, []);

  const loadLedger = useCallback(async (currentUser: User) => {
    setLoadingLedger(true);
    setLedgerError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/ledger', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to load ledger');
      }
      setTransactions(data.transactions ?? []);
      setSips(data.sips ?? []);
      setLoans(data.loans ?? []);
      setRenewals(data.renewals ?? []);
    } catch (err) {
      setLedgerError(err instanceof Error ? err.message : 'Unable to load ledger data');
    } finally {
      setLoadingLedger(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        setUser({
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'KhataFlow User',
          email: fbUser.email || '',
          provider: 'oauth2',
          sessionDays: 7,
          signedInAt: new Date().toISOString(),
        });
        setAuthReady(true);
        await loadLedger(fbUser);
      } else {
        setUser(null);
        setTransactions([]);
        setSips([]);
        setLoans([]);
        setRenewals([]);
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [loadLedger]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const signInWithOAuth2 = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, 'id'>) => {
      const created = await authorizedFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify(tx),
      });
      setTransactions((prev) => [created, ...prev]);
    },
    [authorizedFetch]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await authorizedFetch(`/api/transactions/${id}`, { method: 'DELETE' });
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    },
    [authorizedFetch]
  );

  const addSip = useCallback(
    async (sip: Omit<SipPlan, 'id'>) => {
      const created = await authorizedFetch('/api/sips', {
        method: 'POST',
        body: JSON.stringify(sip),
      });
      setSips((prev) => [created, ...prev]);
    },
    [authorizedFetch]
  );

  const toggleSipStatus = useCallback(
    async (id: string) => {
      const updated = await authorizedFetch(`/api/sips/${id}/toggle`, {
        method: 'PATCH',
      });
      setSips((prev) => prev.map((s) => (s.id === id ? updated : s)));
    },
    [authorizedFetch]
  );

  const recordSipInstallment = useCallback(
    async (id: string) => {
      const result = await authorizedFetch(`/api/sips/${id}/installment`, {
        method: 'POST',
      });
      if (result.sip) {
        setSips((prev) => prev.map((s) => (s.id === id ? result.sip : s)));
      }
      if (result.transaction) {
        setTransactions((prev) => [result.transaction, ...prev]);
      }
    },
    [authorizedFetch]
  );

  const addLoan = useCallback(
    async (loan: Omit<LoanAccount, 'id'>) => {
      const created = await authorizedFetch('/api/loans', {
        method: 'POST',
        body: JSON.stringify(loan),
      });
      setLoans((prev) => [created, ...prev]);
    },
    [authorizedFetch]
  );

  const payLoanEmi = useCallback(
    async (id: string, extraPrepay = 0) => {
      const result = await authorizedFetch(`/api/loans/${id}/pay`, {
        method: 'POST',
        body: JSON.stringify({ extraPrepay }),
      });
      if (result.loan) {
        setLoans((prev) => prev.map((l) => (l.id === id ? result.loan : l)));
      }
      if (result.transaction) {
        setTransactions((prev) => [result.transaction, ...prev]);
      }
    },
    [authorizedFetch]
  );

  const addRenewal = useCallback(
    async (item: Omit<RenewalItem, 'id'>) => {
      const created = await authorizedFetch('/api/renewals', {
        method: 'POST',
        body: JSON.stringify(item),
      });
      setRenewals((prev) => [created, ...prev]);
    },
    [authorizedFetch]
  );

  const markRenewed = useCallback(
    async (id: string) => {
      const result = await authorizedFetch(`/api/renewals/${id}/renew`, {
        method: 'POST',
      });
      if (result.renewal) {
        setRenewals((prev) => prev.map((r) => (r.id === id ? result.renewal : r)));
      }
      if (result.transaction) {
        setTransactions((prev) => [result.transaction, ...prev]);
      }
    },
    [authorizedFetch]
  );

  const toggleRenewalStatus = useCallback(
    async (id: string) => {
      const updated = await authorizedFetch(`/api/renewals/${id}/toggle`, {
        method: 'PATCH',
      });
      setRenewals((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },
    [authorizedFetch]
  );

  const deleteRenewal = useCallback(
    async (id: string) => {
      await authorizedFetch(`/api/renewals/${id}`, { method: 'DELETE' });
      setRenewals((prev) => prev.filter((r) => r.id !== id));
    },
    [authorizedFetch]
  );

  const resetDemoData = useCallback(async () => {
    const snapshot = await authorizedFetch('/api/ledger/reset', { method: 'POST' });
    setTransactions(snapshot.transactions ?? []);
    setSips(snapshot.sips ?? []);
    setLoans(snapshot.loans ?? []);
    setRenewals(snapshot.renewals ?? []);
  }, [authorizedFetch]);

  const reloadLedger = useCallback(async () => {
    if (firebaseUser) {
      await loadLedger(firebaseUser);
    }
  }, [firebaseUser, loadLedger]);

  return {
    user,
    authReady,
    loadingLedger,
    ledgerError,
    theme,
    toggleTheme,
    transactions,
    sips,
    loans,
    renewals,
    signInWithOAuth2,
    signOut,
    reloadLedger,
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
