import Redis from 'ioredis';
import crypto from 'crypto';
import { getRedis } from './queue.js';

const IDEMP_PREFIX = 'idem:';

export function hashRequest(body: unknown) {
  const json = JSON.stringify(body ?? {});
  return crypto.createHash('sha256').update(json).digest('hex');
}

export async function claimIdempotency(key: string, bodyHash: string, ttlSec = 3600) {
  const r: Redis = getRedis();
  const redisKey = IDEMP_PREFIX + key;
  const value = JSON.stringify({ bodyHash, ts: Date.now() });
  const result = await r.set(redisKey, value, 'NX', 'EX', ttlSec);
  return result === 'OK';
}

export async function getIdempotentResult(key: string) {
  const r: Redis = getRedis();
  const raw = await r.get(IDEMP_PREFIX + key + ':res');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function storeIdempotentResult(key: string, res: any, ttlSec = 3600) {
  const r: Redis = getRedis();
  await r.set(IDEMP_PREFIX + key + ':res', JSON.stringify(res), 'EX', ttlSec);
}
