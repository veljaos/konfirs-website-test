import type { Payload } from 'payload';
import { oneNumberPerProforma } from './one-number-per-proforma';

/**
 * One-time data migrations.
 *
 * The seed only ever creates, which is right: it must not rewrite what Veljko
 * has edited. But a decision that changes text or numbers already in the
 * database needs something that does rewrite, once, deliberately, and says
 * what it changed. That is this.
 *
 * Each migration is named, is safe to run twice, and prints what it did.
 * `pnpm migrate:data` runs them all; `pnpm migrate:data <name>` runs one.
 */
export interface DataMigration {
  name: string;
  what: string;
  run: (payload: Payload) => Promise<void>;
}

export const MIGRATIONS: DataMigration[] = [
  {
    name: 'one-number-per-proforma',
    what: 'Porudžbine sa starim PF brojem dobijaju broj svog predračuna.',
    run: oneNumberPerProforma,
  },
];
