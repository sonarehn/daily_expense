import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createLoan,
  createRenewal,
  createSip,
  createTransaction,
  getLedgerSnapshot,
  markRenewed,
  payLoanEmi,
  recordSipInstallment,
  removeRenewal,
  removeTransaction,
  resetUserLedger,
  toggleRenewalStatus,
  toggleSipStatus,
} from './src/db/ledger.ts';
import { type AuthRequest, requireAuth } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Authenticated Ledger API
  app.get('/api/ledger', requireAuth, async (req: AuthRequest, res) => {
    try {
      const snapshot = await getLedgerSnapshot(req.dbUser!.id);
      res.json({
        user: {
          name: req.dbUser!.name,
          email: req.dbUser!.email,
          uid: req.dbUser!.uid,
        },
        ...snapshot,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load ledger';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/ledger/reset', requireAuth, async (req: AuthRequest, res) => {
    try {
      const snapshot = await resetUserLedger(req.dbUser!.id);
      res.json(snapshot);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to reset ledger';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/transactions', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const amount = Number(body.amount);
      if (
        typeof body.title !== 'string' ||
        !body.title.trim() ||
        typeof body.date !== 'string' ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        res.status(400).json({ error: 'Invalid transaction payload' });
        return;
      }
      const created = await createTransaction(req.dbUser!.id, {
        date: body.date.slice(0, 10),
        title: body.title.trim().slice(0, 140),
        merchant:
          typeof body.merchant === 'string' && body.merchant.trim()
            ? body.merchant.trim().slice(0, 100)
            : 'Direct Entry',
        category: typeof body.category === 'string' ? body.category : 'Groceries',
        type: body.type === 'income' ? 'income' : 'expense',
        paymentMode: typeof body.paymentMode === 'string' ? body.paymentMode : 'UPI',
        amount,
        note: typeof body.note === 'string' ? body.note.trim().slice(0, 240) : undefined,
      });
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to save transaction';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/transactions/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid transaction id' });
        return;
      }
      const deleted = await removeTransaction(req.dbUser!.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Transaction not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete transaction';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/sips', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const monthlyAmount = Number(body.monthlyAmount);
      if (
        typeof body.fundName !== 'string' ||
        !body.fundName.trim() ||
        !Number.isFinite(monthlyAmount) ||
        monthlyAmount <= 0
      ) {
        res.status(400).json({ error: 'Invalid SIP payload' });
        return;
      }
      const created = await createSip(req.dbUser!.id, {
        fundName: body.fundName.trim().slice(0, 140),
        amc:
          typeof body.amc === 'string' && body.amc.trim()
            ? body.amc.trim().slice(0, 80)
            : 'Direct AMC',
        category: typeof body.category === 'string' ? body.category : 'Flexi Cap',
        monthlyAmount,
        investedTotal: Number(body.investedTotal) || monthlyAmount,
        currentValue: Number(body.currentValue) || monthlyAmount,
        xirr: Number(body.xirr) || 12.0,
        debitDay: Math.min(28, Math.max(1, Number(body.debitDay) || 10)),
        status: body.status === 'Paused' ? 'Paused' : 'Active',
        folio:
          typeof body.folio === 'string' && body.folio.trim()
            ? body.folio.trim().slice(0, 30)
            : `${Math.floor(10000000 + Math.random() * 89999999)}/01`,
      });
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create SIP';
      res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/sips/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid SIP id' });
        return;
      }
      const updated = await toggleSipStatus(req.dbUser!.id, id);
      if (!updated) {
        res.status(404).json({ error: 'SIP not found' });
        return;
      }
      res.json(updated);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update SIP';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/sips/:id/installment', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid SIP id' });
        return;
      }
      const result = await recordSipInstallment(req.dbUser!.id, id);
      if (!result) {
        res.status(404).json({ error: 'SIP not found' });
        return;
      }
      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to record SIP installment';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/loans', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const principalTotal = Number(body.principalTotal);
      const emiAmount = Number(body.emiAmount);
      if (
        typeof body.lender !== 'string' ||
        !body.lender.trim() ||
        !Number.isFinite(principalTotal) ||
        principalTotal <= 0 ||
        !Number.isFinite(emiAmount) ||
        emiAmount <= 0
      ) {
        res.status(400).json({ error: 'Invalid loan payload' });
        return;
      }
      const created = await createLoan(req.dbUser!.id, {
        lender: body.lender.trim().slice(0, 100),
        loanType: typeof body.loanType === 'string' ? body.loanType : 'Personal Line',
        principalTotal,
        principalPaid: Number(body.principalPaid) || 0,
        interestRate: Number(body.interestRate) || 9.5,
        emiAmount,
        dueDay: Math.min(28, Math.max(1, Number(body.dueDay) || 5)),
        tenureMonths: Math.max(1, Number(body.tenureMonths) || 36),
        monthsPaid: Number(body.monthsPaid) || 0,
        status: 'Active',
      });
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create loan';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/loans/:id/pay', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid loan id' });
        return;
      }
      const extraPrepay = Math.max(0, Number(req.body?.extraPrepay) || 0);
      const result = await payLoanEmi(req.dbUser!.id, id, extraPrepay);
      if (!result) {
        res.status(404).json({ error: 'Active loan not found' });
        return;
      }
      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to pay EMI';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/renewals', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const amount = Number(body.amount);
      if (
        typeof body.service !== 'string' ||
        !body.service.trim() ||
        typeof body.nextDueDate !== 'string' ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        res.status(400).json({ error: 'Invalid renewal payload' });
        return;
      }
      const created = await createRenewal(req.dbUser!.id, {
        service: body.service.trim().slice(0, 120),
        provider:
          typeof body.provider === 'string' && body.provider.trim()
            ? body.provider.trim().slice(0, 80)
            : 'Direct Provider',
        category: typeof body.category === 'string' ? body.category : 'Cloud & Dev',
        amount,
        cycle: typeof body.cycle === 'string' ? body.cycle : 'Monthly',
        nextDueDate: body.nextDueDate.slice(0, 10),
        autoPay: Boolean(body.autoPay),
        status: body.status === 'Paused' ? 'Paused' : 'Active',
      });
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create renewal';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/renewals/:id/renew', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid renewal id' });
        return;
      }
      const result = await markRenewed(req.dbUser!.id, id);
      if (!result) {
        res.status(404).json({ error: 'Renewal not found' });
        return;
      }
      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to mark renewal';
      res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/renewals/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid renewal id' });
        return;
      }
      const updated = await toggleRenewalStatus(req.dbUser!.id, id);
      if (!updated) {
        res.status(404).json({ error: 'Renewal not found' });
        return;
      }
      res.json(updated);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to toggle renewal';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/renewals/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid renewal id' });
        return;
      }
      const deleted = await removeRenewal(req.dbUser!.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Renewal not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete renewal';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`KhataFlow server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
