import type { JobsConfig, TaskConfig } from 'payload';

import { importRegister } from '@/lib/apr/import';
import { describeOutcome, refreshExchangeRates } from '@/lib/nbs/refresh';

/**
 * The two jobs the platform runs on its own.
 *
 * Payload's own queue carries them, so there is no second container, no
 * system crontab and no state outside Postgres. A job's record of every run
 * is in the admin under Jobs, which is where to look when a figure on a
 * page is older than it should be.
 *
 *   exchange-rates    a few times each working day. Fetches the National
 *                     Bank's list and stores it. Pages never call the bank.
 *   company-register  once a month. Re-imports the APR register, which is
 *                     published as one bulk file and nothing else.
 *
 * Both are written to survive a missing credential, a refusal and an
 * unreachable server without taking a page down: the job records what
 * happened and the site goes on showing the last thing it knows, with the
 * date it was true.
 *
 * `schedule` only puts a job in the queue. What runs the queue is `autoRun`
 * below, which ticks every five minutes in the long-lived server process.
 */

const exchangeRates: TaskConfig<'exchange-rates'> = {
  slug: 'exchange-rates',
  label: 'Exchange rates from the National Bank',
  inputSchema: [],
  outputSchema: [
    { name: 'outcome', type: 'text' },
    { name: 'date', type: 'text' },
    { name: 'rates', type: 'number' },
  ],
  retries: { attempts: 2, backoff: { type: 'exponential', delay: 60_000 } },
  // 07:30, 10:30 and 13:30 UTC on working days. The official list is out by
  // 08:00 in Belgrade, so the first run is after it in winter and in summer
  // alike, and the later two pick up a correction the bank publishes during
  // the day.
  schedule: [{ cron: '* 30 7,10,13 * * 1-5', queue: 'rates' }],
  handler: async ({ req }) => {
    const outcome = await refreshExchangeRates(req.payload);
    req.payload.logger.info(describeOutcome(outcome));
    return {
      output: {
        outcome: outcome.kind,
        date: outcome.kind === 'stored' ? outcome.date : '',
        rates: outcome.kind === 'stored' ? outcome.rates : 0,
      },
    };
  },
};

const companyRegister: TaskConfig<'company-register'> = {
  slug: 'company-register',
  label: 'APR company register',
  inputSchema: [],
  outputSchema: [
    { name: 'snapshot', type: 'text' },
    { name: 'written', type: 'number' },
    { name: 'removed', type: 'number' },
  ],
  retries: { attempts: 2, backoff: { type: 'exponential', delay: 30 * 60_000 } },
  // The 3rd of each month at 02:00. The file's cut-off is the end of the
  // previous month and APR takes a day or two to publish it.
  schedule: [{ cron: '* 0 2 3 * *', queue: 'register' }],
  handler: async ({ req }) => {
    const result = await importRegister(req.payload, {
      log: (line) => {
        req.payload.logger.info(`APR: ${line}`);
      },
    });
    req.payload.logger.info(
      `APR: ${String(result.written)} companies written, ${String(result.removed)} removed, cut-off ${result.snapshot}`,
    );
    return { output: result };
  },
};

/**
 * Off during a build and in tests: both start Payload, and neither should
 * open a connection to the bank or download sixty megabytes from APR.
 * `RUN_JOBS=false` also turns them off on a machine that is only a copy.
 */
function shouldRun(): boolean {
  if (process.env.RUN_JOBS === 'false') return false;
  if (process.env.NEXT_PHASE === 'phase-production-build') return false;
  if (process.env.NODE_ENV === 'test') return false;
  return true;
}

export const jobs: JobsConfig = {
  tasks: [exchangeRates, companyRegister],
  autoRun: shouldRun() ? [{ cron: '* 0/5 * * * *', allQueues: true }] : [],
  shouldAutoRun: () => shouldRun(),
  deleteJobOnComplete: false,
};
