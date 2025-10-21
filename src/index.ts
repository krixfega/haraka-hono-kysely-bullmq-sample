import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { getDb } from './lib/db.js';
import { getRedis, getQueue, initWorkers } from './lib/queue.js';
import { payoutsRoute } from './routes/payouts.js';

const app = new Hono();

app.get('/healthz', (c) => c.json({ ok: true }));

app.route('/v1/payouts', payoutsRoute());

const port = Number(process.env.PORT || 3000);

async function main() {
  await getDb();
  await getRedis();
  await getQueue();
  initWorkers();

  console.log(`[boot] listening on :${port}`);
  serve({ fetch: app.fetch, port });
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
