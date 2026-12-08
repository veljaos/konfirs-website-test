import { getPayload } from 'payload';
import config from '@payload-config';
import { describeOutcome, refreshExchangeRates } from '../../src/lib/nbs/refresh';

/**
 * `pnpm nbs:fetch` — fetch and store one exchange-rate list now.
 *
 * The same work runs on a schedule as a Payload job (see
 * `src/payload/jobs`). This is the hand crank: it fills the table on a
 * machine that has just been set up, instead of waiting for the next
 * scheduled run.
 *
 * With no credentials in `.env` it says it is waiting and stores nothing,
 * which is exactly what the job does.
 */

const payload = await getPayload({ config });
const outcome = await refreshExchangeRates(payload);
console.log(describeOutcome(outcome));
process.exit(outcome.kind === 'stored' || outcome.kind === 'waiting' ? 0 : 1);
