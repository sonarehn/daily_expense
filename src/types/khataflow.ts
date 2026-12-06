export type AppTab = 'overview' | 'spend' | 'sips' | 'loans' | 'renewals';

export type AuthMode = 'signin' | 'signup' | 'reset';

export interface AuthUser {
  name: string;
  email: string;
  provider: 'jwt' | 'oauth2';
  sessionDays: number;
  signedInAt: string;
}

export type SpendCategory =
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Utilities'
  | 'Shopping'
  | 'EMI & SIP'
  | 'Income';

export type PaymentMode = 'UPI' | 'Card' | 'Bank' | 'Cash';

export interface Transaction {
  id: string;
  date: string;
  title: string;
  merchant: string;
  category: SpendCategory;
  type: 'expense' | 'income';
  paymentMode: PaymentMode;
  amount: number;
  note?: string;
}

export type SipCategory = 'Flexi Cap' | 'Index' | 'Mid Cap' | 'Small Cap' | 'ELSS';

export interface SipPlan {
  id: string;
  fundName: string;
  amc: string;
  category: SipCategory;
  monthlyAmount: number;
  investedTotal: number;
  currentValue: number;
  xirr: number;
  debitDay: number;
  status: 'Active' | 'Paused';
  folio: string;
}

export type LoanType = 'Home Loan' | 'Car Loan' | 'Personal Line' | 'Education';

export interface LoanAccount {
  id: string;
  lender: string;
  loanType: LoanType;
  principalTotal: number;
  principalPaid: number;
  interestRate: number;
  emiAmount: number;
  dueDay: number;
  tenureMonths: number;
  monthsPaid: number;
  status: 'Active' | 'Closed';
}

export type RenewalCategory =
  | 'Insurance'
  | 'Internet & Mobile'
  | 'Cloud & Dev'
  | 'Media'
  | 'Fitness';

export type BillingCycle = 'Monthly' | 'Quarterly' | 'Annual';

export interface RenewalItem {
  id: string;
  service: string;
  provider: string;
  category: RenewalCategory;
  amount: number;
  cycle: BillingCycle;
  nextDueDate: string;
  autoPay: boolean;
  status: 'Active' | 'Paused';
}
