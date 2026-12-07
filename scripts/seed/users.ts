import type { Payload } from 'payload';
import { generateSecret, otpauthUri, secretAsText, totp } from '../../src/lib/auth/totp';
import { upsert } from './helpers';

/**
 * Two accounts: one administrator and one editor. Both are enrolled in the
 * second factor at once, because the brief allows no account without it, and
 * the administrator's secret is printed so Veljko can put it into an
 * authenticator app before the first login.
 */
export async function seedUsers(payload: Payload): Promise<{ adminId: string | number }> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'office@konfirs.com';
  const editorEmail = process.env.SEED_EDITOR_EMAIL ?? 'urednik@konfirs.com';
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'konfirs-prvi-ulaz-2027';

  const adminSecret = generateSecret();
  const editorSecret = generateSecret();

  const admin = await upsert(
    payload,
    'users',
    { email: { equals: adminEmail } },
    {
      email: adminEmail,
      password,
      name: 'Veljko Stanojević',
      customerType: 'company',
      company: 'Konfirs d.o.o. Beograd',
      locale: 'sr',
      roles: ['admin'],
      _verified: true,
      totpSecret: adminSecret,
      totpEnrolledAt: new Date().toISOString(),
      eventTrackingConsent: false,
      newsletter: false,
    },
  );

  await upsert(
    payload,
    'users',
    { email: { equals: editorEmail } },
    {
      email: editorEmail,
      password,
      name: 'Urednik sadržaja',
      customerType: 'company',
      locale: 'sr',
      roles: ['editor'],
      sites: ['www', 'liro', 'intelligence', 'insights', 'akademija'],
      _verified: true,
      totpSecret: editorSecret,
      totpEnrolledAt: new Date().toISOString(),
    },
  );

  console.log('');
  console.log('  Administrator');
  console.log(`    e-mail          ${adminEmail}`);
  console.log(`    password        ${password}`);
  console.log(`    TOTP secret     ${secretAsText(adminSecret)}`);
  console.log(`    otpauth URI     ${otpauthUri({ secret: adminSecret, account: adminEmail })}`);
  console.log(`    code right now  ${totp(adminSecret)}`);
  console.log('');
  console.log('  Editor');
  console.log(`    e-mail          ${editorEmail}`);
  console.log(`    TOTP secret     ${secretAsText(editorSecret)}`);
  console.log('');
  console.log('  Change the password at the first login. The secrets above are');
  console.log('  printed once, here, and are not recoverable from the database.');
  console.log('');

  return { adminId: admin.id };
}
