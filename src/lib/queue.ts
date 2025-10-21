import { Queue, Worker, QueueEvents, JobsOptions } from 'bullmq';
import Redis from 'ioredis';
import { getDb } from './db.js';

let redis: Redis | null = null;
let q: Queue | null = null;

export function getRedis(): Redis {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }
  return redis;
}

export function getQueue(): Queue {
  if (!q) {
    q = new Queue('payouts', { connection: getRedis() as any });
  }
  return q;
}

export function initWorkers() {
  const worker = new Worker('payouts', async (job) => {
    const db = await getDb();
    const { payoutId } = job.data as { payoutId: string };
    await db.updateTable('payouts').set({ status: 'processing', updated_at: new Date() }).where('id', '=', payoutId).execute();
    await new Promise(r => setTimeout(r, 500));
    await db.updateTable('payouts').set({ status: 'succeeded', updated_at: new Date() }).where('id', '=', payoutId).execute();
    return { ok: true };
  }, { connection: getRedis() as any });

  const events = new QueueEvents('payouts', { connection: getRedis() as any });
  events.on('completed', ({ jobId }) => console.log('[worker] completed', jobId));
  events.on('failed', ({ jobId, failedReason }) => console.warn('[worker] failed', jobId, failedReason));
  return { worker, events };
}

export async function enqueue(name: string, data: any, opts?: JobsOptions) {
  return getQueue().add(name, data, opts);
}
