import { eq } from 'drizzle-orm';
import {
  INITIAL_LOANS,
  INITIAL_RENEWALS,
  INITIAL_SIPS,
  INITIAL_TRANSACTIONS,
} from '../data/initialData.ts';
import { db } from './index.ts';
import { loans, renewals, sips, transactions, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, name: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        name: name || email.split('@')[0] || 'KhataFlow User',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          name: name || email.split('@')[0] || 'KhataFlow User',
        },
      })
      .returning();

    const user = result[0];

    if (user && !user.seeded) {
      await db.transaction(async (tx) => {
        await tx.insert(transactions).values(
          INITIAL_TRANSACTIONS.map((item) => ({
            userId: user.id,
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
            userId: user.id,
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
            userId: user.id,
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
            userId: user.id,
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

        await tx
          .update(users)
          .set({ seeded: true })
          .where(eq(users.id, user.id));
      });
    }

    return user;
  } catch (error) {
    console.error('Database user synchronization failed:', error);
    throw new Error('Failed to synchronize user account with database.', { cause: error });
  }
}
