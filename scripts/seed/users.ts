import { randomBytes } from 'node:crypto';
import type { Payload } from 'payload';
import { generateSecret, otpauthUri, secretAsText, totp } from '../../src/lib/auth/totp';

/**
 * Two accounts: one administrator and one editor, each with the second
 * factor, because the brief allows no account without it.
 *
 * An account that exists is never touched. Not its password, not its secret,
 * not its roles. A seed run after launch must not hand back an account whose
 * password was changed, and a password that lives in a public repository is
 * not a password at all: `SEED_ADMIN_PASSWORD` and `SEED_EDITOR_PASSWORD` say
 * what to use, and without them the seed makes one up per account and prints
 * it once. They are two accounts and they get two passwords; the editor used
 * to be given the administrator's, which made the second account pointless.
 */
export async function seedUsers(payload: Payload): Promise<{ adminId: string | number }> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'office@konfirs.com';
  const editorEmail = process.env.SEED_EDITOR_EMAIL ?? 'urednik@konfirs.com';

  const admin = await account(payload, {
    email: adminEmail,
    label: 'Administrator',
    data: {
      name: 'Veljko Stanojević',
      customerType: 'company',
      company: 'Konfirs d.o.o. Beograd',
      locale: 'sr',
      roles: ['admin'],
      eventTrackingConsent: false,
      newsletter: false,
    },
    withCode: true,
    passwordFrom: 'SEED_ADMIN_PASSWORD',
  });

  await account(payload, {
    email: editorEmail,
    label: 'Editor',
    data: {
      name: 'Urednik sadržaja',
      customerType: 'company',
      locale: 'sr',
      roles: ['editor'],
      sites: ['www', 'liro', 'intelligence', 'insights', 'akademija'],
    },
    withCode: false,
    passwordFrom: 'SEED_EDITOR_PASSWORD',
  });

  return { adminId: admin };
}

/** A password nobody has seen before, for a run that was given none. */
function madeUpPassword(): string {
  return `konfirs-${randomBytes(12).toString('base64url')}`;
}

async function account(
  payload: Payload,
  options: {
    email: string;
    label: string;
    data: Record<string, unknown>;
    withCode: boolean;
    /**
     * Which variable names this account's password, if any. Two accounts with
     * one password is one account: the editor used to be handed the
     * administrator's, which is the opposite of what two accounts are for.
     */
    passwordFrom?: string;
  },
): Promise<string | number> {
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: options.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const existing = found.docs[0] as { id: string | number } | undefined;
  if (existing) {
    console.log('');
    console.log(`  ${options.label} ${options.email} already exists and was left alone.`);
    console.log('  Its password and its second factor are unchanged.');
    console.log('');
    return existing.id;
  }

  const chosen = options.passwordFrom ? process.env[options.passwordFrom] : undefined;
  const password = chosen ?? madeUpPassword();
  const invented = !chosen;
  const secret = generateSecret();

  const created = await payload.create({
    collection: 'users',
    data: {
      ...options.data,
      email: options.email,
      password,
      _verified: true,
      totpSecret: secret,
      totpEnrolledAt: new Date().toISOString(),
    } as never,
    overrideAccess: true,
    context: { skipRevalidate: true },
  });

  console.log('');
  console.log(`  ${options.label}`);
  console.log(`    imejl           ${options.email}`);
  console.log(
    `    password        ${password}${
      invented && options.passwordFrom
        ? `   (made up for this run; set ${options.passwordFrom} to choose one)`
        : ''
    }`,
  );
  console.log(`    TOTP secret     ${secretAsText(secret)}`);
  if (options.withCode) {
    console.log(`    otpauth URI     ${otpauthUri({ secret, account: options.email })}`);
    console.log(`    code right now  ${totp(secret)}`);
  }
  console.log('');
  console.log('  Written down here once, and not recoverable from the database.');
  console.log('  Change the password at the first sign-in.');
  console.log('');

  return (created as { id: string | number }).id;
}
