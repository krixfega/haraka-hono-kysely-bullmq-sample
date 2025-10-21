import { Kysely, PostgresDialect, Generated, Selectable, Insertable, Updateable } from 'kysely';
import pg from 'pg';

let db: Kysely<DB> | null = null;

export interface PayoutsTable {
  id: Generated<string>;
  amount: string;
  currency: string;
  to_account: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  created_at: Date;
  updated_at: Date;
}

export interface DB {
  payouts: PayoutsTable;
}

export type Payout = Selectable<PayoutsTable>;
export type NewPayout = Insertable<PayoutsTable>;
export type PayoutUpdate = Updateable<PayoutsTable>;

export async function getDb(): Promise<Kysely<DB>> {
  if (db) return db;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const dialect = new PostgresDialect({ pool });
  db = new Kysely<DB>({ dialect });
  return db;
}
