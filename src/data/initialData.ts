import type { LoanAccount, RenewalItem, SipPlan, Transaction } from '../types/khataflow';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    date: '2026-12-05',
    title: 'Organic Harvest Basket & Dairy',
    merchant: 'Nature’s Basket',
    category: 'Groceries',
    type: 'expense',
    paymentMode: 'UPI',
    amount: 1480,
    note: 'Weekly fresh produce & staples',
  },
  {
    id: 'tx-102',
    date: '2026-12-05',
    title: 'Metro Express & Cab Commute',
    merchant: 'Uber India',
    category: 'Transport',
    type: 'expense',
    paymentMode: 'UPI',
    amount: 420,
  },
  {
    id: 'tx-103',
    date: '2026-12-04',
    title: 'BESCOM Electricity Bill',
    merchant: 'Bengaluru Electricity',
    category: 'Utilities',
    type: 'expense',
    paymentMode: 'Bank',
    amount: 2640,
    note: 'November billing cycle',
  },
  {
    id: 'tx-104',
    date: '2026-12-03',
    title: 'Filter Coffee & South Indian Lunch',
    merchant: 'MTR 1924',
    category: 'Dining',
    type: 'expense',
    paymentMode: 'Card',
    amount: 890,
  },
  {
    id: 'tx-105',
    date: '2026-12-02',
    title: 'Parag Parikh Flexi Cap SIP',
    merchant: 'PPFAS Mutual Fund',
    category: 'EMI & SIP',
    type: 'expense',
    paymentMode: 'Bank',
    amount: 12000,
    note: 'Auto-mandate December installment',
  },
  {
    id: 'tx-106',
    date: '2026-12-01',
    title: 'Monthly Salary Credit',
    merchant: 'Acme Cloud Systems Pvt Ltd',
    category: 'Income',
    type: 'income',
    paymentMode: 'Bank',
    amount: 148000,
    note: 'Net salary after TDS & PF',
  },
  {
    id: 'tx-107',
    date: '2026-11-29',
    title: 'Running Shoes & Compression Socks',
    merchant: 'Decathlon Indiranagar',
    category: 'Shopping',
    type: 'expense',
    paymentMode: 'Card',
    amount: 3450,
  },
  {
    id: 'tx-108',
    date: '2026-11-27',
    title: 'Fresh Vegetables & Grains',
    merchant: 'BigBasket Daily',
    category: 'Groceries',
    type: 'expense',
    paymentMode: 'UPI',
    amount: 2180,
  },
  {
    id: 'tx-109',
    date: '2026-11-24',
    title: 'Team Dinner & Woodfired Pizza',
    merchant: 'Brik Oven',
    category: 'Dining',
    type: 'expense',
    paymentMode: 'Card',
    amount: 2150,
  },
  {
    id: 'tx-110',
    date: '2026-11-20',
    title: 'Freelance Architecture Review',
    merchant: 'FinStack Advisory',
    category: 'Income',
    type: 'income',
    paymentMode: 'Bank',
    amount: 24500,
  },
];

export const INITIAL_SIPS: SipPlan[] = [
  {
    id: 'sip-01',
    fundName: 'Parag Parikh Flexi Cap Direct Growth',
    amc: 'PPFAS Mutual Fund',
    category: 'Flexi Cap',
    monthlyAmount: 12000,
    investedTotal: 456000,
    currentValue: 618400,
    xirr: 18.6,
    debitDay: 2,
    status: 'Active',
    folio: '10482910/84',
  },
  {
    id: 'sip-02',
    fundName: 'UTI Nifty 50 Index Direct Growth',
    amc: 'UTI Mutual Fund',
    category: 'Index',
    monthlyAmount: 10000,
    investedTotal: 390000,
    currentValue: 484200,
    xirr: 14.8,
    debitDay: 7,
    status: 'Active',
    folio: '50912844/19',
  },
  {
    id: 'sip-03',
    fundName: 'HDFC Mid-Cap Opportunities Direct',
    amc: 'HDFC Mutual Fund',
    category: 'Mid Cap',
    monthlyAmount: 7500,
    investedTotal: 247500,
    currentValue: 329600,
    xirr: 21.2,
    debitDay: 12,
    status: 'Active',
    folio: '88321045/62',
  },
  {
    id: 'sip-04',
    fundName: 'Mirae Asset ELSS Tax Saver Direct',
    amc: 'Mirae Asset',
    category: 'ELSS',
    monthlyAmount: 5000,
    investedTotal: 150000,
    currentValue: 184500,
    xirr: 15.9,
    debitDay: 18,
    status: 'Paused',
    folio: '77410922/31',
  },
];

export const INITIAL_LOANS: LoanAccount[] = [
  {
    id: 'loan-01',
    lender: 'HDFC Bank',
    loanType: 'Home Loan',
    principalTotal: 2800000,
    principalPaid: 2085000,
    interestRate: 8.45,
    emiAmount: 24850,
    dueDay: 10,
    tenureMonths: 180,
    monthsPaid: 118,
    status: 'Active',
  },
  {
    id: 'loan-02',
    lender: 'ICICI Bank',
    loanType: 'Car Loan',
    principalTotal: 650000,
    principalPaid: 492000,
    interestRate: 9.1,
    emiAmount: 13620,
    dueDay: 15,
    tenureMonths: 60,
    monthsPaid: 44,
    status: 'Active',
  },
];

export const INITIAL_RENEWALS: RenewalItem[] = [
  {
    id: 'ren-01',
    service: 'JioFiber Gigabit 300 Mbps',
    provider: 'Reliance Jio',
    category: 'Internet & Mobile',
    amount: 1178,
    cycle: 'Monthly',
    nextDueDate: '2026-12-09',
    autoPay: true,
    status: 'Active',
  },
  {
    id: 'ren-02',
    service: 'HDFC Life Click 2 Protect Term Plan',
    provider: 'HDFC Life',
    category: 'Insurance',
    amount: 18400,
    cycle: 'Annual',
    nextDueDate: '2026-12-14',
    autoPay: false,
    status: 'Active',
  },
  {
    id: 'ren-03',
    service: 'Apple One Family + 200GB iCloud',
    provider: 'Apple Services',
    category: 'Media',
    amount: 365,
    cycle: 'Monthly',
    nextDueDate: '2026-12-19',
    autoPay: true,
    status: 'Active',
  },
  {
    id: 'ren-04',
    service: 'AWS Personal Sandbox & Route53',
    provider: 'Amazon Web Services',
    category: 'Cloud & Dev',
    amount: 1450,
    cycle: 'Monthly',
    nextDueDate: '2026-12-28',
    autoPay: true,
    status: 'Active',
  },
  {
    id: 'ren-05',
    service: 'Niva Bupa ReAssure Health Floater',
    provider: 'Niva Bupa',
    category: 'Insurance',
    amount: 21600,
    cycle: 'Annual',
    nextDueDate: '2027-02-18',
    autoPay: false,
    status: 'Active',
  },
  {
    id: 'ren-06',
    service: 'Cult.fit Elite Annual Pass',
    provider: 'Cure.fit',
    category: 'Fitness',
    amount: 14990,
    cycle: 'Annual',
    nextDueDate: '2027-03-04',
    autoPay: false,
    status: 'Paused',
  },
];

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

export function formatCompactINR(amount: number): string {
  if (Math.abs(amount) >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}

export function daysUntil(dateStr: string, referenceDate = '2026-12-05'): number {
  const ref = new Date(`${referenceDate}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
}

export function addCycleToDate(dateStr: string, cycle: RenewalItem['cycle']): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (cycle === 'Monthly') date.setMonth(date.getMonth() + 1);
  else if (cycle === 'Quarterly') date.setMonth(date.getMonth() + 3);
  else date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}
