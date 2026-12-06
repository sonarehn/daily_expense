import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  seeded: boolean('seeded').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  date: text('date').notNull(),
  title: text('title').notNull(),
  merchant: text('merchant').notNull(),
  category: text('category').notNull(),
  type: text('type').notNull(),
  paymentMode: text('payment_mode').notNull(),
  amount: doublePrecision('amount').notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sips = pgTable('sips', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  fundName: text('fund_name').notNull(),
  amc: text('amc').notNull(),
  category: text('category').notNull(),
  monthlyAmount: doublePrecision('monthly_amount').notNull(),
  investedTotal: doublePrecision('invested_total').notNull(),
  currentValue: doublePrecision('current_value').notNull(),
  xirr: doublePrecision('xirr').notNull(),
  debitDay: integer('debit_day').notNull(),
  status: text('status').notNull(),
  folio: text('folio').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const loans = pgTable('loans', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lender: text('lender').notNull(),
  loanType: text('loan_type').notNull(),
  principalTotal: doublePrecision('principal_total').notNull(),
  principalPaid: doublePrecision('principal_paid').notNull(),
  interestRate: doublePrecision('interest_rate').notNull(),
  emiAmount: doublePrecision('emi_amount').notNull(),
  dueDay: integer('due_day').notNull(),
  tenureMonths: integer('tenure_months').notNull(),
  monthsPaid: integer('months_paid').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const renewals = pgTable('renewals', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  service: text('service').notNull(),
  provider: text('provider').notNull(),
  category: text('category').notNull(),
  amount: doublePrecision('amount').notNull(),
  cycle: text('cycle').notNull(),
  nextDueDate: text('next_due_date').notNull(),
  autoPay: boolean('auto_pay').notNull().default(false),
  status: text('status').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  transactions: many(transactions),
  sips: many(sips),
  loans: many(loans),
  renewals: many(renewals),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  owner: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const sipsRelations = relations(sips, ({ one }) => ({
  owner: one(users, {
    fields: [sips.userId],
    references: [users.id],
  }),
}));

export const loansRelations = relations(loans, ({ one }) => ({
  owner: one(users, {
    fields: [loans.userId],
    references: [users.id],
  }),
}));

export const renewalsRelations = relations(renewals, ({ one }) => ({
  owner: one(users, {
    fields: [renewals.userId],
    references: [users.id],
  }),
}));
