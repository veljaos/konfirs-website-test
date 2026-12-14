import { getPayload } from 'payload';
import config from '@payload-config';

/**
 * Proof that a second seed keeps what somebody changed.
 *
 * Run it between two seeds: `--mark` changes a password, a page and a
 * holiday, `--check` says whether all three survived. It is a script rather
 * than a unit test because the thing under test is a whole seed run against a
 * real database, which is exactly what a unit test cannot see.
 */
const MARK = 'seed-keeps-this-page-title';
const PASSWORD = 'seed-keeps-this-password-9271';

async function main(): Promise<void> {
  const mode = process.argv.includes('--check') ? 'check' : 'mark';
  const payload = await getPayload({ config });
  const email = process.env.SEED_ADMIN_EMAIL ?? 'office@konfirs.com';

  const users = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });
  const user = users.docs[0] as { id: string | number } | undefined;
  if (!user) throw new Error(`no ${email}: seed first`);

  const pages = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: 'www' } }, { slug: { equals: 'kontakt' } }] },
    limit: 1,
    overrideAccess: true,
  });
  const page = pages.docs[0] as { id: string | number; title?: string } | undefined;
  if (!page) throw new Error('no www/kontakt page: seed first');

  const holidays = await payload.find({
    collection: 'holidays',
    limit: 1,
    sort: 'date',
    overrideAccess: true,
  });
  const holiday = holidays.docs[0] as { id: string | number; name?: string } | undefined;
  if (!holiday) throw new Error('no holidays: seed first');

  if (mode === 'mark') {
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { password: PASSWORD } as never,
      overrideAccess: true,
    });
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: MARK } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    await payload.update({
      collection: 'holidays',
      id: holiday.id,
      data: { name: MARK } as never,
      overrideAccess: true,
    });
    console.log('Marked: the password, the www/kontakt title and the first holiday.');
    return;
  }

  const problems: string[] = [];
  if (page.title !== MARK) problems.push(`the page title is "${String(page.title)}" again`);
  if (holiday.name !== MARK) problems.push(`the holiday is called "${String(holiday.name)}" again`);

  // The password is checked the only way a password can be: by signing in.
  // Through the site's own flow, because staff may not sign in any other way.
  const signedIn = await payload
    .login({
      collection: 'users',
      data: { email, password: PASSWORD },
      context: { konfirsAuthFlow: true },
    })
    .then(() => true)
    .catch((error: unknown) => {
      console.error(`  login said: ${String((error as Error).message)}`);
      return false;
    });
  if (!signedIn) problems.push('the changed password no longer signs in');

  if (problems.length) {
    console.error('The seed overwrote something:');
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log('Kept: the changed password, the edited page and the corrected holiday.');
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
