import { getPayload } from 'payload';
import config from '@payload-config';
import { sendNewsletter } from '../src/lib/newsletter/send';

/**
 * ```
 * pnpm newsletter                                  # what is waiting to go
 * NEWSLETTER_ID=3 NEWSLETTER_DRY_RUN=1 pnpm newsletter
 * NEWSLETTER_ID=3 pnpm newsletter
 * ```
 *
 * Sends one newsletter, one message at a time, remembering where it got to.
 * Run it again after a failure and it carries on from the account it
 * reached, rather than writing to everybody twice.
 *
 * The settings are environment variables rather than arguments because
 * `payload run` rewrites `process.argv`: it drops flags and turns a numeric
 * argument into a number. Try `--dry-run` on the command line and it is
 * silently not there, which is the one mistake this script must not make.
 *
 * With no id it lists what is waiting to go, because sending the wrong
 * newsletter is not something a typo should be able to do.
 */
async function main(): Promise<void> {
  const payload = await getPayload({ config });
  const id = (process.env.NEWSLETTER_ID ?? '').trim();
  const dryRun = process.env.NEWSLETTER_DRY_RUN === '1';
  const limit = process.env.NEWSLETTER_LIMIT ? Number(process.env.NEWSLETTER_LIMIT) : undefined;

  if (!id) {
    const waiting = await payload.find({
      collection: 'newsletters',
      where: { status: { not_equals: 'sent' } },
      sort: '-createdAt',
      limit: 20,
      depth: 0,
      overrideAccess: true,
    });

    console.log('Newsletters that have not gone out:\n');
    for (const row of waiting.docs as unknown as Row[]) {
      console.log(`  ${row.id}  ${row.status}  ${row.site}  ${row.subject ?? ''}`);
    }
    console.log('\nSend one with:  NEWSLETTER_ID=<id> NEWSLETTER_DRY_RUN=1 pnpm newsletter');
    console.log('and then the same without NEWSLETTER_DRY_RUN.\n');
    return;
  }

  const report = await sendNewsletter(payload, id, {
    dryRun,
    ...(Number.isFinite(limit) ? { limit: limit as number } : {}),
  });

  console.log('');
  console.log(`  ${dryRun ? 'would have gone to' : 'went to'}  ${report.recipients}`);
  console.log(`  delivered              ${report.delivered}`);
  console.log(`  failed                 ${report.failed}`);
  console.log(`  stopped at account id  ${report.cursor}`);
  console.log(`  finished               ${report.finished ? 'yes' : 'no, run it again'}`);
  console.log('');
}

interface Row {
  id: number | string;
  status?: string;
  site?: string;
  subject?: string;
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
