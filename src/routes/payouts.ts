import { Hono } from 'hono';
import { z } from 'zod';
import { getDb } from '../lib/db.js';
import { enqueue } from '../lib/queue.js';
import { claimIdempotency, hashRequest, getIdempotentResult, storeIdempotentResult } from '../lib/idempotency.js';

const createSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d+)?$/, 'amount as string, e.g., "100.50"'),
  currency: z.string().min(3).max(6),
  to_account: z.string().min(3)
});

export function payoutsRoute() {
  const r = new Hono();

  r.post('/', async (c) => {
    const idem = c.req.header('Idempotency-Key') || '';
    const body = await c.req.json().catch(() => ({}));
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'invalid_body', details: parsed.error.format() }, 400);
    }
    const bodyHash = hashRequest(parsed.data);

    if (idem) {
      const dup = await getIdempotentResult(idem);
      if (dup) return c.json(dup, 200);
      const claimed = await claimIdempotency(idem, bodyHash);
      if (!claimed) {
        const existing = await getIdempotentResult(idem);
        if (existing) return c.json(existing, 200);
        return c.json({ error: 'duplicate_in_progress' }, 409);
      }
    }

    const db = await getDb();
    const [row] = await db.insertInto('payouts')
      .values({
        amount: parsed.data.amount,
        currency: parsed.data.currency,
        to_account: parsed.data.to_account,
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date()
      })
      .returningAll()
      .execute();

    await enqueue('payout.process', { payoutId: row.id });

    const res = { id: row.id, status: row.status };
    if (idem) await storeIdempotentResult(idem, res);
    return c.json(res, 202);
  });

  r.get('/:id', async (c) => {
    const id = c.req.param('id');
    const db = await getDb();
    const row = await db.selectFrom('payouts').selectAll().where('id', '=', id).executeTakeFirst();
    if (!row) return c.json({ error: 'not_found' }, 404);
    return c.json(row);
  });

  return r;
}
