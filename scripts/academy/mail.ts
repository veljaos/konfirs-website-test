import { getPayload } from 'payload';
import config from '@payload-config';
import { sendFollowUps, tellCorrections } from '../../src/lib/academy/follow-up';

/**
 * `pnpm academy:mail` — the Akademija's own messages, by hand.
 *
 * The same work the hourly job does: the three questions on days 2, 7 and
 * 30, and word of a correction because the law changed. On a test machine
 * `ACADEMY_NOW=2027-03-03T10:00:00+01:00` moves the clock forward, so a
 * month does not have to be waited out. It is an environment variable and
 * not an argument because `payload run` rewrites the arguments.
 */
async function main(): Promise<void> {
  const payload = await getPayload({ config });
  const moved = process.env.ACADEMY_NOW ? new Date(process.env.ACADEMY_NOW) : new Date();
  if (Number.isNaN(moved.getTime())) throw new Error('ACADEMY_NOW is not a date.');
  const { sent, skipped } = await sendFollowUps(payload, moved);
  const told = await tellCorrections(payload);
  console.log(`\n  ${String(sent)} sent, ${String(skipped)} skipped, ${String(told)} told.\n`);
}

await main();
process.exit(0);
