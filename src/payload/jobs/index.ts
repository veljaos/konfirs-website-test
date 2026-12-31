import { sendFollowUps, tellCorrections } from '@/lib/academy/follow-up';
import type { JobsConfig, TaskConfig } from 'payload';

import { importRegister } from '@/lib/apr/import';
import { closeAbandonedAttempts } from '@/lib/academy/exam/sweep';
import { issueDueFinals } from '@/lib/academy/invoices/finals';
import { deliverPending } from '@/lib/academy/invoices/deliver';
import { deleteExpiredRecordings } from '@/lib/academy/proctor/retention';
import { encodeWaiting } from '@/lib/academy/video/encode';
import { deleteOldInquiries } from '@/lib/leads/retention';
import { tidyWaitlist } from '@/lib/programs-waitlist';
import { openPurchases } from '@/lib/commerce/withdrawal/open';
import { indexNowKey, sendIndexNow } from '@/lib/seo/index-now';
import { sendReminders } from '@/lib/todo/mail';
import { adminOnly } from '../access';
import { shouldRun } from './should-run';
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
 *   proctor-cleanup   once a day. Deletes the camera and screen recordings
 *                     of watched tests whose retention period has run out.
 *                     It is the promise in the consent text, kept by a
 *                     machine rather than by somebody remembering.
 *   exam-sweep        every hour. Closes the watched and unwatched attempts
 *                     whose time ran out and that nobody came back to, and
 *                     grades what the server already held.
 *
 * Both are written to survive a missing credential, a refusal and an
 * unreachable server without taking a page down: the job records what
 * happened and the site goes on showing the last thing it knows, with the
 * date it was true.
 *
 * `schedule` only puts a job in the queue. What runs the queue is `autoRun`
 * below, which ticks once a minute in the long-lived server process.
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

const proctorCleanup: TaskConfig<'proctor-cleanup'> = {
  slug: 'proctor-cleanup',
  label: 'Delete expired proctoring recordings',
  inputSchema: [],
  outputSchema: [
    { name: 'deleted', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 2, backoff: { type: 'exponential', delay: 10 * 60_000 } },
  // 03:15 UTC daily: after the day has turned in Belgrade in both winter and
  // summer, and well away from the other two jobs.
  schedule: [{ cron: '* 15 3 * * *', queue: 'cleanup' }],
  handler: async ({ req }) => {
    const result = await deleteExpiredRecordings(req.payload);
    req.payload.logger.info(
      `Proctoring: ${String(result.deleted)} recordings deleted, ${String(result.failed)} would not delete`,
    );
    return { output: result };
  },
};

const examSweep: TaskConfig<'exam-sweep'> = {
  slug: 'exam-sweep',
  label: 'Close abandoned test attempts',
  inputSchema: [],
  outputSchema: [
    { name: 'closed', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 2, backoff: { type: 'exponential', delay: 5 * 60_000 } },
  // Ten past every hour: an abandoned attempt is graded within the hour, and
  // the learner's next attempt is not held up by a browser that closed.
  schedule: [{ cron: '* 10 * * * *', queue: 'exams' }],
  handler: async ({ req }) => {
    const result = await closeAbandonedAttempts(req.payload);
    if (result.closed || result.failed) {
      req.payload.logger.info(
        `Exams: ${String(result.closed)} abandoned attempts closed, ${String(result.failed)} would not close`,
      );
    }
    return { output: result };
  },
};

const finalInvoices: TaskConfig<'final-invoices'> = {
  slug: 'final-invoices',
  label: 'Issue the final invoices that are due',
  inputSchema: [],
  outputSchema: [
    { name: 'issued', type: 'number' },
    { name: 'skipped', type: 'number' },
    { name: 'failed', type: 'number' },
    { name: 'notSent', type: 'number' },
  ],
  retries: { attempts: 2, backoff: { type: 'exponential', delay: 10 * 60_000 } },
  // Early every morning: a training held yesterday has its final invoice
  // before anybody opens the admin, and one held today gets it today.
  schedule: [{ cron: '* 20 4 * * *', queue: 'invoices' }],
  handler: async ({ req }) => {
    const result = await issueDueFinals(req.payload);
    if (result.issued || result.failed) {
      req.payload.logger.info(
        `Invoices: ${String(result.issued)} final invoices issued, ${String(result.failed)} would not issue`,
      );
    }
    return { output: result };
  },
};

/**
 * Every invoice that has not reached its buyer yet.
 *
 * Issuing and sending are separate, so something has to carry what was
 * issued. Mostly that is the same run that issued it; this is the net under
 * it, for an e-mail that bounced, a SEF that was down, and above all for the
 * invoices that waited while there was no SEF key at all. It sends nothing
 * twice: an invoice with `sentAt` is not in the list.
 */
const pendingInvoices: TaskConfig<'pending-invoices'> = {
  slug: 'pending-invoices',
  label: 'Send the invoices that have not gone out yet',
  inputSchema: [],
  outputSchema: [
    { name: 'sent', type: 'number' },
    { name: 'waiting', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 1 },
  schedule: [{ cron: '* 40 * * * *', queue: 'invoices' }],
  handler: async ({ req }) => {
    const result = await deliverPending(req.payload);
    if (result.sent || result.failed) {
      req.payload.logger.info(
        `Invoices: ${String(result.sent)} sent, ${String(result.waiting)} waiting for a SEF key, ${String(result.failed)} would not send`,
      );
    }
    return { output: result };
  },
};

/**
 * Search queries are kept for a while and then deleted.
 *
 * They carry no address, no account and no browser, so there is nothing in
 * them to identify anybody; what makes deleting them right anyway is that a
 * question somebody typed is still their question, and a record with no
 * purpose left is a record that should not exist. Twelve months is what the
 * settings say, and the job reads it rather than deciding.
 */
const searchRetention: TaskConfig<'search-retention'> = {
  slug: 'search-retention',
  label: 'Delete search queries past their retention',
  inputSchema: [],
  outputSchema: [{ name: 'deleted', type: 'number' }],
  retries: { attempts: 1 },
  schedule: [{ cron: '* 50 3 * * *', queue: 'cleanup' }],
  handler: async ({ req }) => {
    const months = 12;
    const before = new Date();
    before.setMonth(before.getMonth() - months);
    const result = await req.payload.delete({
      collection: 'searchQueries',
      where: { createdAt: { less_than: before.toISOString() } },
      overrideAccess: true,
    });
    const deleted = result.docs.length;
    if (deleted) req.payload.logger.info(`Search: ${String(deleted)} old queries deleted`);
    return { output: { deleted } };
  },
};

/** The promise on the privacy page: an inquiry that did not become work goes. */
const inquiryRetention: TaskConfig<'inquiry-retention'> = {
  slug: 'inquiry-retention',
  label: 'Delete the inquiries that did not become work',
  inputSchema: [],
  outputSchema: [
    { name: 'deleted', type: 'number' },
    { name: 'files', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 1 },
  schedule: [{ cron: '* 30 3 * * *', queue: 'cleanup' }],
  handler: async ({ req }) => {
    const result = await deleteOldInquiries(req.payload);
    if (result.deleted || result.files || result.failed) {
      req.payload.logger.info(
        `Inquiries: ${String(result.deleted)} deleted with ${String(result.files)} files, ${String(result.failed)} would not delete`,
      );
    }
    return { output: result };
  },
};

/**
 * Those who wait for a program: the messages that did not leave the first
 * time, and the addresses nobody confirmed in thirty days, deleted.
 */
const programWaitlist: TaskConfig<'program-waitlist'> = {
  slug: 'program-waitlist',
  label: 'Tell those waiting for a program, and delete old requests',
  inputSchema: [],
  outputSchema: [
    { name: 'told', type: 'number' },
    { name: 'deleted', type: 'number' },
  ],
  retries: { attempts: 1 },
  schedule: [{ cron: '* 40 3 * * *', queue: 'cleanup' }],
  handler: async ({ req }) => ({ output: await tidyWaitlist(req.payload) }),
};

/**
 * A lesson's recording, made into the one file a learner plays.
 *
 * Queued by the upload and started at once; it has no schedule of its own.
 */
const videoEncode: TaskConfig<'video-encode'> = {
  slug: 'video-encode',
  label: 'Prepare the recordings of the lessons',
  inputSchema: [],
  outputSchema: [
    { name: 'done', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 0 },
  handler: async ({ req }) => ({ output: await encodeWaiting(req.payload) }),
};

/** One page that was published, changed or taken away, told to Bing and others. */
const indexNow: TaskConfig<'index-now'> = {
  slug: 'index-now',
  label: 'Tell the search engines that take part about a page',
  inputSchema: [
    { name: 'site', type: 'text', required: true },
    { name: 'paths', type: 'json', required: true },
  ],
  outputSchema: [{ name: 'status', type: 'number' }],
  retries: { attempts: 3, backoff: { type: 'exponential', delay: 60_000 } },
  handler: async ({ input, req }) => {
    // Asked again: the setting may have been turned off while it waited.
    const key = await indexNowKey(req.payload);
    const paths = Array.isArray(input.paths) ? input.paths.map(String) : [];
    if (!key) return { output: { status: 0 } };
    const status = await sendIndexNow(input.site, key, paths);
    // 429 and 5xx are worth another try, a refusal of the address is not.
    if (status === 429 || status >= 500) throw new Error(`IndexNow answered ${String(status)}`);
    req.payload.logger.info(`IndexNow: ${input.site} ${paths.join(', ')} (${String(status)})`);
    return { output: { status } };
  },
};

/**
 * A private buyer's contract that has not gone, and whatever was waiting
 * for it or for the end of the term.
 */
const purchases: TaskConfig<'purchases'> = {
  slug: 'purchases',
  label: 'Send the contracts and open what private buyers bought',
  inputSchema: [],
  outputSchema: [
    { name: 'sent', type: 'number' },
    { name: 'opened', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 0 },
  schedule: [{ cron: '* */5 * * * *', queue: 'purchases' }],
  handler: async ({ req }) => ({ output: await openPurchases(req.payload) }),
};

/** The morning mail and what does not wait for it, and the old rows of both. */
const reminders: TaskConfig<'reminders'> = {
  slug: 'reminders',
  label: 'Send the reminders of "Za uraditi"',
  inputSchema: [],
  outputSchema: [
    { name: 'morning', type: 'number' },
    { name: 'atOnce', type: 'number' },
    { name: 'failed', type: 'number' },
  ],
  retries: { attempts: 0 },
  schedule: [{ cron: '* */5 * * * *', queue: 'reminders' }],
  handler: async ({ req }) => ({ output: await sendReminders(req.payload) }),
};

/** Three questions after a training, and word of a correction in one. */
const academyMail: TaskConfig<'academy-mail'> = {
  slug: 'academy-mail',
  label: 'Send the follow-up questions and corrections of the Akademija',
  inputSchema: [],
  outputSchema: [
    { name: 'sent', type: 'number' },
    { name: 'skipped', type: 'number' },
    { name: 'told', type: 'number' },
  ],
  retries: { attempts: 0 },
  schedule: [{ cron: '* 25 * * * *', queue: 'academy' }],
  handler: async ({ req }) => ({
    output: {
      ...(await sendFollowUps(req.payload)),
      told: await tellCorrections(req.payload),
    },
  }),
};

export { shouldRun };

export const jobs: JobsConfig = {
  tasks: [
    exchangeRates,
    companyRegister,
    proctorCleanup,
    examSweep,
    finalInvoices,
    pendingInvoices,
    searchRetention,
    inquiryRetention,
    programWaitlist,
    purchases,
    reminders,
    academyMail,
    videoEncode,
    indexNow,
  ],
  autoRun: shouldRun() ? [{ cron: '0 * * * * *', allQueues: true }] : [],
  shouldAutoRun: () => shouldRun(),
  deleteJobOnComplete: false,
  // Where a failed job is read, from its row in "Za uraditi".
  jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
    ...defaultJobsCollection,
    labels: { singular: 'Posao na serveru', plural: 'Poslovi na serveru' },
    access: { read: adminOnly, create: () => false, update: adminOnly, delete: adminOnly },
    admin: {
      ...defaultJobsCollection.admin,
      hidden: false,
      group: 'Za uraditi',
      defaultColumns: ['taskSlug', 'completedAt', 'hasError', 'createdAt'],
      description: 'Šta server radi sam i kako se završilo. Uspešni se brišu posle 30 dana.',
    },
  }),
};
