import { and, desc, eq } from 'drizzle-orm';
import {
  addCycleToDate,
  INITIAL_LOANS,
  INITIAL_RENEWALS,
  INITIAL_SIPS,
  INITIAL_TRANSACTIONS,
} from '../data/initialData.ts';
import type { BillingCycle } from '../types/khataflow.ts';
import { db } from './index.ts';
import { loans, renewals, sips, transactions } from './schema.ts';

export async function getLedgerSnapshot(userId: number) {
  try {
    const [txRows, sipRows, loanRows, renewalRows] = await Promise.all([
      db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(desc(transactions.date), desc(transactions.id)),
      db.select().from(sips).where(eq(sips.userId, userId)).orderBy(desc(sips.id)),
      db.select().from(loans).where(eq(loans.userId, userId)).orderBy(desc(loans.id)),
      db.select().from(renewals).where(eq(renewals.userId, userId)).orderBy(desc(renewals.id)),
    ]);

    return {
      transactions: txRows.map((row) => ({
        id: String(row.id),
        date: row.date,
        title: row.title,
        merchant: row.merchant,
        category: row.category,
        type: row.type,
        paymentMode: row.paymentMode,
        amount: row.amount,
        note: row.note ?? undefined,
      })),
      sips: sipRows.map((row) => ({
        id: String(row.id),
        fundName: row.fundName,
        amc: row.amc,
        category: row.category,
        monthlyAmount: row.monthlyAmount,
        investedTotal: row.investedTotal,
        currentValue: row.currentValue,
        xirr: row.xirr,
        debitDay: row.debitDay,
        status: row.status,
        folio: row.folio,
      })),
      loans: loanRows.map((row) => ({
        id: String(row.id),
        lender: row.lender,
        loanType: row.loanType,
        principalTotal: row.principalTotal,
        principalPaid: row.principalPaid,
        interestRate: row.interestRate,
        emiAmount: row.emiAmount,
        dueDay: row.dueDay,
        tenureMonths: row.tenureMonths,
        monthsPaid: row.monthsPaid,
        status: row.status,
      })),
      renewals: renewalRows.map((row) => ({
        id: String(row.id),
        service: row.service,
        provider: row.provider,
        category: row.category,
        amount: row.amount,
        cycle: row.cycle,
        nextDueDate: row.nextDueDate,
        autoPay: row.autoPay,
        status: row.status,
      })),
    };
  } catch (error) {
    console.error('Failed to query ledger snapshot:', error);
    throw new Error('Failed to load ledger data.', { cause: error });
  }
}

export async function createTransaction(
  userId: number,
  input: {
    date: string;
    title: string;
    merchant: string;
    category: string;
    type: string;
    paymentMode: string;
    amount: number;
    note?: string;
  }
) {
  try {
    const [inserted] = await db
      .insert(transactions)
      .values({
        userId,
        date: input.date,
        title: input.title,
        merchant: input.merchant,
        category: input.category,
        type: input.type,
        paymentMode: input.paymentMode,
        amount: input.amount,
        note: input.note ?? null,
      })
      .returning();
    return {
      id: String(inserted.id),
      date: inserted.date,
      title: inserted.title,
      merchant: inserted.merchant,
      category: inserted.category,
      type: inserted.type,
      paymentMode: inserted.paymentMode,
      amount: inserted.amount,
      note: inserted.note ?? undefined,
    };
  } catch (error) {
    console.error('Failed to insert transaction:', error);
    throw new Error('Failed to save transaction.', { cause: error });
  }
}

export async function removeTransaction(userId: number, id: number) {
  try {
    const deleted = await db
      .delete(transactions)
      .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
      .returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete transaction:', error);
    throw new Error('Failed to delete transaction.', { cause: error });
  }
}

export async function createSip(
  userId: number,
  input: {
    fundName: string;
    amc: string;
    category: string;
    monthlyAmount: number;
    investedTotal: number;
    currentValue: number;
    xirr: number;
    debitDay: number;
    status: string;
    folio: string;
  }
) {
  try {
    const [inserted] = await db
      .insert(sips)
      .values({
        userId,
        fundName: input.fundName,
        amc: input.amc,
        category: input.category,
        monthlyAmount: input.monthlyAmount,
        investedTotal: input.investedTotal,
        currentValue: input.currentValue,
        xirr: input.xirr,
        debitDay: input.debitDay,
        status: input.status,
        folio: input.folio,
      })
      .returning();
    return {
      ...inserted,
      id: String(inserted.id),
    };
  } catch (error) {
    console.error('Failed to create SIP:', error);
    throw new Error('Failed to save SIP mandate.', { cause: error });
  }
}

export async function toggleSipStatus(userId: number, id: number) {
  try {
    const [existing] = await db
      .select()
      .from(sips)
      .where(and(eq(sips.id, id), eq(sips.userId, userId)));
    if (!existing) return null;

    const nextStatus = existing.status === 'Active' ? 'Paused' : 'Active';
    const [updated] = await db
      .update(sips)
      .set({ status: nextStatus })
      .where(and(eq(sips.id, id), eq(sips.userId, userId)))
      .returning();
    return { ...updated, id: String(updated.id) };
  } catch (error) {
    console.error('Failed to toggle SIP status:', error);
    throw new Error('Failed to update SIP status.', { cause: error });
  }
}

export async function recordSipInstallment(userId: number, id: number) {
  try {
    return await db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(sips)
        .where(and(eq(sips.id, id), eq(sips.userId, userId)));
      if (!target) return null;

      const [updatedSip] = await tx
        .update(sips)
        .set({
          investedTotal: target.investedTotal + target.monthlyAmount,
          currentValue: Math.round(target.currentValue + target.monthlyAmount * 1.012),
        })
        .where(and(eq(sips.id, id), eq(sips.userId, userId)))
        .returning();

      const [newTx] = await tx
        .insert(transactions)
        .values({
          userId,
          date: new Date().toISOString().slice(0, 10),
          title: `${target.fundName} SIP`,
          merchant: target.amc,
          category: 'EMI & SIP',
          type: 'expense',
          paymentMode: 'Bank',
          amount: target.monthlyAmount,
          note: `Folio ${target.folio}`,
        })
        .returning();

      return {
        sip: { ...updatedSip, id: String(updatedSip.id) },
        transaction: {
          ...newTx,
          id: String(newTx.id),
          note: newTx.note ?? undefined,
        },
      };
    });
  } catch (error) {
    console.error('Failed to record SIP installment:', error);
    throw new Error('Failed to record SIP installment.', { cause: error });
  }
}

export async function createLoan(
  userId: number,
  input: {
    lender: string;
    loanType: string;
    principalTotal: number;
    principalPaid: number;
    interestRate: number;
    emiAmount: number;
    dueDay: number;
    tenureMonths: number;
    monthsPaid: number;
    status: string;
  }
) {
  try {
    const [inserted] = await db
      .insert(loans)
      .values({
        userId,
        lender: input.lender,
        loanType: input.loanType,
        principalTotal: input.principalTotal,
        principalPaid: input.principalPaid,
        interestRate: input.interestRate,
        emiAmount: input.emiAmount,
        dueDay: input.dueDay,
        tenureMonths: input.tenureMonths,
        monthsPaid: input.monthsPaid,
        status: input.status,
      })
      .returning();
    return { ...inserted, id: String(inserted.id) };
  } catch (error) {
    console.error('Failed to create loan:', error);
    throw new Error('Failed to create loan account.', { cause: error });
  }
}

export async function payLoanEmi(userId: number, id: number, extraPrepay = 0) {
  try {
    return await db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(loans)
        .where(and(eq(loans.id, id), eq(loans.userId, userId)));
      if (!target || target.status === 'Closed') return null;

      const remaining = Math.max(0, target.principalTotal - target.principalPaid);
      const monthlyInterest = (remaining * (target.interestRate / 100)) / 12;
      const principalComponent =
        Math.max(0, target.emiAmount - monthlyInterest) + extraPrepay;
      const nextPaid = Math.min(
        target.principalTotal,
        Math.round(target.principalPaid + principalComponent)
      );
      const closed = nextPaid >= target.principalTotal;

      const [updatedLoan] = await tx
        .update(loans)
        .set({
          principalPaid: nextPaid,
          monthsPaid: Math.min(target.tenureMonths, target.monthsPaid + 1),
          status: closed ? 'Closed' : 'Active',
        })
        .where(and(eq(loans.id, id), eq(loans.userId, userId)))
        .returning();

      const totalOutflow = target.emiAmount + extraPrepay;
      const [newTx] = await tx
        .insert(transactions)
        .values({
          userId,
          date: new Date().toISOString().slice(0, 10),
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
        })
        .returning();

      return {
        loan: { ...updatedLoan, id: String(updatedLoan.id) },
        transaction: {
          ...newTx,
          id: String(newTx.id),
          note: newTx.note ?? undefined,
        },
      };
    });
  } catch (error) {
    console.error('Failed to pay loan EMI:', error);
    throw new Error('Failed to record loan EMI payment.', { cause: error });
  }
}

export async function createRenewal(
  userId: number,
  input: {
    service: string;
    provider: string;
    category: string;
    amount: number;
    cycle: string;
    nextDueDate: string;
    autoPay: boolean;
    status: string;
  }
) {
  try {
    const [inserted] = await db
      .insert(renewals)
      .values({
        userId,
        service: input.service,
        provider: input.provider,
        category: input.category,
        amount: input.amount,
        cycle: input.cycle,
        nextDueDate: input.nextDueDate,
        autoPay: input.autoPay,
        status: input.status,
      })
      .returning();
    return { ...inserted, id: String(inserted.id) };
  } catch (error) {
    console.error('Failed to create renewal:', error);
    throw new Error('Failed to create renewal item.', { cause: error });
  }
}

export async function markRenewed(userId: number, id: number) {
  try {
    return await db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(renewals)
        .where(and(eq(renewals.id, id), eq(renewals.userId, userId)));
      if (!target) return null;

      const nextDate = addCycleToDate(target.nextDueDate, target.cycle as BillingCycle);
      const [updatedRenewal] = await tx
        .update(renewals)
        .set({
          nextDueDate: nextDate,
          status: 'Active',
        })
        .where(and(eq(renewals.id, id), eq(renewals.userId, userId)))
        .returning();

      const [newTx] = await tx
        .insert(transactions)
        .values({
          userId,
          date: new Date().toISOString().slice(0, 10),
          title: `${target.service} Renewal`,
          merchant: target.provider,
          category: 'Utilities',
          type: 'expense',
          paymentMode: target.autoPay ? 'Card' : 'UPI',
          amount: target.amount,
          note: `${target.cycle} renewal`,
        })
        .returning();

      return {
        renewal: { ...updatedRenewal, id: String(updatedRenewal.id) },
        transaction: {
          ...newTx,
          id: String(newTx.id),
          note: newTx.note ?? undefined,
        },
      };
    });
  } catch (error) {
    console.error('Failed to mark renewal completed:', error);
    throw new Error('Failed to mark renewal completed.', { cause: error });
  }
}

export async function toggleRenewalStatus(userId: number, id: number) {
  try {
    const [existing] = await db
      .select()
      .from(renewals)
      .where(and(eq(renewals.id, id), eq(renewals.userId, userId)));
    if (!existing) return null;

    const nextStatus = existing.status === 'Active' ? 'Paused' : 'Active';
    const [updated] = await db
      .update(renewals)
      .set({ status: nextStatus })
      .where(and(eq(renewals.id, id), eq(renewals.userId, userId)))
      .returning();
    return { ...updated, id: String(updated.id) };
  } catch (error) {
    console.error('Failed to toggle renewal status:', error);
    throw new Error('Failed to update renewal status.', { cause: error });
  }
}

export async function removeRenewal(userId: number, id: number) {
  try {
    const deleted = await db
      .delete(renewals)
      .where(and(eq(renewals.id, id), eq(renewals.userId, userId)))
      .returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete renewal:', error);
    throw new Error('Failed to delete renewal.', { cause: error });
  }
}

export async function resetUserLedger(userId: number) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(transactions).where(eq(transactions.userId, userId));
      await tx.delete(sips).where(eq(sips.userId, userId));
      await tx.delete(loans).where(eq(loans.userId, userId));
      await tx.delete(renewals).where(eq(renewals.userId, userId));

      await tx.insert(transactions).values(
        INITIAL_TRANSACTIONS.map((item) => ({
          userId,
          date: item.date,
          title: item.title,
          merchant: item.merchant,
          category: item.category,
          type: item.type,
          paymentMode: item.paymentMode,
          amount: item.amount,
          note: item.note ?? null,
        }))
      );
      await tx.insert(sips).values(
        INITIAL_SIPS.map((item) => ({
          userId,
          fundName: item.fundName,
          amc: item.amc,
          category: item.category,
          monthlyAmount: item.monthlyAmount,
          investedTotal: item.investedTotal,
          currentValue: item.currentValue,
          xirr: item.xirr,
          debitDay: item.debitDay,
          status: item.status,
          folio: item.folio,
        }))
      );
      await tx.insert(loans).values(
        INITIAL_LOANS.map((item) => ({
          userId,
          lender: item.lender,
          loanType: item.loanType,
          principalTotal: item.principalTotal,
          principalPaid: item.principalPaid,
          interestRate: item.interestRate,
          emiAmount: item.emiAmount,
          dueDay: item.dueDay,
          tenureMonths: item.tenureMonths,
          monthsPaid: item.monthsPaid,
          status: item.status,
        }))
      );
      await tx.insert(renewals).values(
        INITIAL_RENEWALS.map((item) => ({
          userId,
          service: item.service,
          provider: item.provider,
          category: item.category,
          amount: item.amount,
          cycle: item.cycle,
          nextDueDate: item.nextDueDate,
          autoPay: item.autoPay,
          status: item.status,
        }))
      );
    });
    return await getLedgerSnapshot(userId);
  } catch (error) {
    console.error('Failed to reset user ledger:', error);
    throw new Error('Failed to reset ledger data.', { cause: error });
  }
}
